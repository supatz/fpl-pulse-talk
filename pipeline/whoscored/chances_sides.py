"""Build chances-sides serving from WhoScored positional feeds (types 2/6/7)."""

from __future__ import annotations

import csv
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "whoscored" / "raw" / "positional_2026-2027.json"
TEAM_MAP = ROOT / "data" / "whoscored" / "maps" / "team_map.csv"
SS_MATCH_MAP = ROOT / "data" / "sofascore" / "maps" / "match_map.csv"
TEAMS_GW = ROOT / "web" / "data" / "teams_gw.json"
SERVING = ROOT / "serving" / "ss_chances_sides.json"
WEB = ROOT / "web" / "data" / "ss_chances_sides.json"

ATTACK_BINS = ["Left", "Center", "Right"]
DIR_BINS = ["Left", "Center", "Right"]
ZONE_BINS = ["six_yard", "penalty_area", "outside_box"]


def now_utc() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def load_team_map() -> dict[int, dict]:
    out: dict[int, dict] = {}
    with TEAM_MAP.open(newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            out[int(r["whoscored_team_id"])] = {
                "tc": int(r["team_code"]),
                "short": r["fpl_short"],
                "team": r["fpl_name"],
            }
    return out


def load_gw_lookup() -> dict[tuple[str, int, int], int]:
    """(season, home_code, away_code) -> gw.

    Prefer SofaScore match_map; fill gaps from FPL teams_gw (home rows) so
    WhoScored coverage is not capped when SofaScore mapping lags.
    """
    out: dict[tuple[str, int, int], int] = {}
    if SS_MATCH_MAP.exists():
        with SS_MATCH_MAP.open(newline="", encoding="utf-8") as f:
            for r in csv.DictReader(f):
                try:
                    season = r["season"]
                    hc, ac = int(r["home_code"]), int(r["away_code"])
                    gw = int(r["gw"])
                except (KeyError, TypeError, ValueError):
                    continue
                out[(season, hc, ac)] = gw
    if TEAMS_GW.exists():
        try:
            rows = json.loads(TEAMS_GW.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            rows = []
        for r in rows:
            if not r.get("is_home"):
                continue
            try:
                season = str(r["season"])
                hc = int(r["team_code"])
                ac = int(r["opponent_code"])
                gw = int(r["gw"])
            except (KeyError, TypeError, ValueError):
                continue
            out.setdefault((season, hc, ac), gw)
    return out


def triad_to_dict(vals, keys: list[str]) -> dict[str, int]:
    vals = vals or [0, 0, 0]
    return {keys[i]: int(vals[i] or 0) for i in range(3)}


def build_chances_sides_serving(raw_path: Path | None = None) -> dict:
    path = raw_path or RAW
    note = (
        "WhoScored: Attack Sides = matchCentreData touches in the attacking third "
        "(isTouch, x≥66.7; L/C/R by pitch Y from the attacker’s view). "
        "Shot Directions = attempt origin L/C/R (optamatchstatfeed type 6); "
        "Shot Zones = 6-yard / penalty area / outside (type 7). For + conceded."
    )
    empty = {
        "schema_version": 2,
        "source": "whoscored.com",
        "built_at_utc": now_utc(),
        "note": note,
        "attack_bins": ATTACK_BINS,
        "zone_bins": ZONE_BINS,
        "dir_bins": DIR_BINS,
        "teams": [],
        "matches": [],
        "gw_meta": {},
    }
    if not path.exists():
        _write(empty)
        return empty

    raw = json.loads(path.read_text(encoding="utf-8"))
    team_map = load_team_map()
    gw_lookup = load_gw_lookup()
    season = raw.get("season") or "2026-2027"

    teams_out = sorted(
        [
            {"tc": v["tc"], "team": v["team"], "short": v["short"]}
            for v in team_map.values()
        ],
        key=lambda t: t["short"],
    )

    matches_out = []
    for m in raw.get("matches") or []:
        home = team_map.get(int(m["homeTeamId"]))
        away = team_map.get(int(m["awayTeamId"]))
        if not home or not away:
            continue
        gw = gw_lookup.get((season, home["tc"], away["tc"]))
        matches_out.append(
            {
                "s": season,
                "gw": gw,
                "mid": int(m["matchId"]),
                "htc": home["tc"],
                "atc": away["tc"],
                "home": {
                    "attack": triad_to_dict(m.get("home", {}).get("attack"), ATTACK_BINS),
                    "dir": triad_to_dict(m.get("home", {}).get("dir"), DIR_BINS),
                    "zone": triad_to_dict(m.get("home", {}).get("zone"), ZONE_BINS),
                },
                "away": {
                    "attack": triad_to_dict(m.get("away", {}).get("attack"), ATTACK_BINS),
                    "dir": triad_to_dict(m.get("away", {}).get("dir"), DIR_BINS),
                    "zone": triad_to_dict(m.get("away", {}).get("zone"), ZONE_BINS),
                },
            }
        )

    gws = sorted({m["gw"] for m in matches_out if m.get("gw") is not None})
    gw_meta = {season: {"min": gws[0], "max": gws[-1]}} if gws else {}

    payload = {
        "schema_version": 2,
        "source": "whoscored.com",
        "built_at_utc": now_utc(),
        "note": note,
        "attack_bins": ATTACK_BINS,
        "zone_bins": ZONE_BINS,
        "dir_bins": DIR_BINS,
        "teams": teams_out,
        "matches": matches_out,
        "gw_meta": gw_meta,
    }
    _write(payload)
    return payload


def _write(payload: dict) -> None:
    text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    for dest in (SERVING, WEB):
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    p = build_chances_sides_serving()
    print(f"teams={len(p['teams'])} matches={len(p['matches'])} gw_meta={p['gw_meta']}")
