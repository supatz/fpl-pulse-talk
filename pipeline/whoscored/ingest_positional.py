"""Ingest WhoScored positional feeds (types 2/6/7) into raw JSON.

WhoScored Cloudflare blocks plain urllib. Use a browser session (Cursor IDE
browser on whoscored.com) to warm cookies, then either:

1. Paste/run the JS helper in DevTools (see `browser_scrape_helper.js` logic
   embedded in comments below), download rows, and merge with this script; or
2. Call `merge_rows(rows)` after a CDP scrape.

Fixture listing must walk the Fixtures month picker (Aug → current). The
default Fixtures HTML only exposes a rolling ~60-match window — that caused
serving to start at GW7.

Usage:
  .venv/bin/python pipeline/whoscored/ingest_positional.py --merge path/to/rows.json
  .venv/bin/python pipeline/whoscored/chances_sides.py
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "whoscored" / "raw" / "positional_2026-2027.json"
STAGE_ID = 25544
SEASON = "2026-2027"


def now_utc() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def load_raw() -> dict:
    if RAW.exists():
        return json.loads(RAW.read_text(encoding="utf-8"))
    return {
        "schema_version": 1,
        "source": "whoscored.com",
        "stageId": STAGE_ID,
        "season": SEASON,
        "scraped_at": now_utc(),
        "matches": [],
    }


def merge_rows(rows: list[dict], *, raw_path: Path | None = None) -> dict:
    """Merge scraped match rows (overwrite by matchId)."""
    path = raw_path or RAW
    raw = load_raw() if path == RAW else (
        json.loads(path.read_text(encoding="utf-8")) if path.exists() else load_raw()
    )
    by_id = {int(m["matchId"]): m for m in raw.get("matches") or []}
    for row in rows:
        mid = int(row["matchId"])
        prev = by_id.get(mid) or {}
        home_row = row.get("home") or {}
        away_row = row.get("away") or {}
        home = {
            "attack": [int(x or 0) for x in home_row.get("attack") or [0, 0, 0]],
            "dir": [int(x or 0) for x in home_row.get("dir") or [0, 0, 0]],
            "zone": [int(x or 0) for x in home_row.get("zone") or [0, 0, 0]],
        }
        away = {
            "attack": [int(x or 0) for x in away_row.get("attack") or [0, 0, 0]],
            "dir": [int(x or 0) for x in away_row.get("dir") or [0, 0, 0]],
            "zone": [int(x or 0) for x in away_row.get("zone") or [0, 0, 0]],
        }
        # Keep type-2 full-pitch channels when provided or already stored.
        home_all = home_row.get("attack_all")
        if home_all is None:
            home_all = (prev.get("home") or {}).get("attack_all")
        if home_all is not None:
            home["attack_all"] = [int(x or 0) for x in home_all]
        away_all = away_row.get("attack_all")
        if away_all is None:
            away_all = (prev.get("away") or {}).get("attack_all")
        if away_all is not None:
            away["attack_all"] = [int(x or 0) for x in away_all]
        by_id[mid] = {
            "matchId": mid,
            "stageId": int(row.get("stageId") or STAGE_ID),
            "homeTeamId": int(row["homeTeamId"]),
            "awayTeamId": int(row["awayTeamId"]),
            "homeTeamName": row.get("homeTeamName") or "",
            "awayTeamName": row.get("awayTeamName") or "",
            "slug": row.get("slug") or "",
            "home": home,
            "away": away,
        }
    raw["matches"] = [by_id[k] for k in sorted(by_id)]
    raw["scraped_at"] = now_utc()
    raw["stageId"] = STAGE_ID
    raw["season"] = SEASON
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(raw, ensure_ascii=False, indent=2), encoding="utf-8")
    return raw


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--merge", type=Path, help="JSON list of scraped match rows to merge")
    args = ap.parse_args()
    if not args.merge:
        ap.error("Provide --merge rows.json (from browser scrape)")
    rows = json.loads(args.merge.read_text(encoding="utf-8"))
    if isinstance(rows, dict) and "matches" in rows:
        rows = rows["matches"]
    raw = merge_rows(rows)
    print(f"merged={len(rows)} total_matches={len(raw['matches'])} -> {RAW}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
