"""DEPRECATED: SofaScore shot proxy for chances sides.

WhoScored feeds own `ss_chances_sides.json` via `pipeline/whoscored/chances_sides.py`.
Kept only for reference; `pipeline.sofascore.serve` no longer calls this.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import polars as pl

from pipeline.sofascore.config import MAPS_DIR, SERVING_DIR, WEB_DATA_DIR
from pipeline.sofascore.maps import load_team_map
from pipeline.sofascore.normalize import (
    ATTACK_SIDES_MAX_X,
    attack_sides_eligible,
    goal_mouth_bin,
    now_utc,
    side_channel,
)

ATTACK_BINS = ["Left", "Center", "Right"]
ZONE_BINS = ["six_yard", "penalty_area", "outside_box"]
MOUTH_BINS = [
    "high-left",
    "high-centre",
    "high-right",
    "left",
    "right",
    "low-left",
    "low-centre",
    "low-right",
]
DIR_BINS = ["Left", "Center", "Right"]


def mouth_to_direction(mouth: str | None) -> str | None:
    """Collapse goal-mouth bins to Left / Center / Right."""
    if not mouth:
        return None
    m = str(mouth).lower()
    if "left" in m:
        return "Left"
    if "right" in m:
        return "Right"
    if "centre" in m or "center" in m:
        return "Center"
    return None


def _round(v, nd=3):
    if v is None:
        return None
    if isinstance(v, float):
        if math.isnan(v) or math.isinf(v):
            return None
        return round(v, nd)
    if hasattr(v, "item"):
        return _round(v.item(), nd)
    return v


def _write_json(path: Path, payload) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    path.write_text(text, encoding="utf-8")
    if WEB_DATA_DIR.exists():
        (WEB_DATA_DIR / path.name).write_text(text, encoding="utf-8")


def _match_gw() -> pl.DataFrame:
    path = MAPS_DIR / "match_map.csv"
    if not path.exists():
        return pl.DataFrame()
    m = pl.read_csv(path)
    if m.is_empty():
        return pl.DataFrame()
    return m.select(
        pl.col("sofascore_event_id").cast(pl.Utf8).alias("event_id"),
        pl.col("gw").cast(pl.Int64),
    )


def build_chances_sides_serving(
    shots: pl.DataFrame,
    *,
    fpl_seasons: list[str] | None = None,
) -> dict:
    note = (
        "Attack Sides = SofaScore shot Y thirds in the attacking two-thirds "
        f"(x ≤ {ATTACK_SIDES_MAX_X} from attacked goal) for / against. "
        "Shot Directions = goal-mouth collapsed to Left/Center/Right. "
        "Shot Zones = six-yard / penalty area / outside. Conceded = opponent shots vs that team."
    )
    empty = {
        "schema_version": 1,
        "source": "sofascore.com",
        "built_at_utc": now_utc(),
        "note": note,
        "attack_bins": ATTACK_BINS,
        "zone_bins": ZONE_BINS,
        "mouth_bins": MOUTH_BINS,
        "dir_bins": DIR_BINS,
        "attack_max_x": ATTACK_SIDES_MAX_X,
        "teams": [],
        "shots": [],
        "gw_meta": {},
    }
    if shots.is_empty():
        _write_json(SERVING_DIR / "ss_chances_sides.json", empty)
        return empty

    team_map = load_team_map().filter(pl.col("team_code").is_not_null())
    id_map = team_map.select(
        pl.col("sofascore_team_id").cast(pl.Utf8).alias("team_id"),
        pl.col("team_code"),
        pl.col("fpl_name").alias("team"),
        pl.col("fpl_short").alias("team_short"),
    )
    opp_map = team_map.select(
        pl.col("sofascore_team_id").cast(pl.Utf8).alias("opponent_id"),
        pl.col("team_code").alias("opponent_code"),
    )

    s = (
        shots.with_columns(
            pl.col("team_id").cast(pl.Utf8),
            pl.col("opponent_id").cast(pl.Utf8),
            pl.col("event_id").cast(pl.Utf8),
        )
        .join(id_map, on="team_id", how="left")
        .join(opp_map, on="opponent_id", how="left")
        .filter(
            pl.col("team_code").is_not_null()
            & pl.col("opponent_code").is_not_null()
            & ~pl.col("is_own_goal").fill_null(False)
        )
    )
    if fpl_seasons:
        s = s.filter(pl.col("season").is_in(list(fpl_seasons)))

    gw_map = _match_gw()
    if gw_map.height:
        s = s.join(gw_map, on="event_id", how="left")
    else:
        s = s.with_columns(pl.lit(None, pl.Int64).alias("gw"))

    # Backfill mouth / side if masters predate the new columns.
    if "side" not in s.columns:
        s = s.with_columns(pl.Series("side", [side_channel(y) for y in s["y"].to_list()]))
    if "goal_mouth_bin" not in s.columns:
        loc_col = "goal_mouth_location" if "goal_mouth_location" in s.columns else None
        if loc_col:
            s = s.with_columns(
                pl.Series("goal_mouth_bin", [goal_mouth_bin(v) for v in s[loc_col].to_list()])
            )
        else:
            s = s.with_columns(pl.lit(None).alias("goal_mouth_bin"))
    if "shot_zone" not in s.columns:
        s = s.with_columns(pl.lit(None).alias("shot_zone"))

    attack_ok = [attack_sides_eligible(x) for x in s["x"].to_list()]
    s = s.with_columns(pl.Series("attack_ok", attack_ok))

    teams = (
        s.select("team_code", "team", "team_short")
        .unique()
        .sort("team_short")
        .to_dicts()
    )
    teams_out = [
        {
            "tc": int(r["team_code"]),
            "team": r.get("team"),
            "short": r.get("team_short"),
        }
        for r in teams
        if r.get("team_code") is not None
    ]

    shots_out = []
    for r in s.iter_rows(named=True):
        if r.get("gw") is None and r.get("side") is None and r.get("shot_zone") is None:
            continue
        mouth = r.get("goal_mouth_bin")
        shots_out.append(
            {
                "s": r.get("season"),
                "gw": int(r["gw"]) if r.get("gw") is not None else None,
                "tc": int(r["team_code"]),
                "oc": int(r["opponent_code"]),
                "h": 1 if r.get("is_home") else 0,
                "side": r.get("side"),
                "zone": r.get("shot_zone"),
                "mouth": mouth,
                "dir": mouth_to_direction(mouth),
                "st": r.get("shot_type"),
                "xg": _round(r.get("xg"), 3),
                "g": 1 if r.get("is_goal") else 0,
                "atk": 1 if r.get("attack_ok") else 0,
                "x": _round(r.get("x"), 2),
                "y": _round(r.get("y"), 2),
            }
        )

    gw_meta: dict[str, dict] = {}
    for season in sorted({r["s"] for r in shots_out if r.get("s")}):
        gws = sorted({r["gw"] for r in shots_out if r.get("s") == season and r.get("gw") is not None})
        if gws:
            gw_meta[season] = {"min": gws[0], "max": gws[-1]}

    payload = {
        "schema_version": 1,
        "source": "sofascore.com",
        "built_at_utc": now_utc(),
        "note": note,
        "attack_bins": ATTACK_BINS,
        "zone_bins": ZONE_BINS,
        "mouth_bins": MOUTH_BINS,
        "dir_bins": DIR_BINS,
        "attack_max_x": ATTACK_SIDES_MAX_X,
        "teams": teams_out,
        "shots": shots_out,
        "gw_meta": gw_meta,
    }
    _write_json(SERVING_DIR / "ss_chances_sides.json", payload)
    return payload
