"""Serving: Understat shots conceded by FPL shooter position (+ zone / SoT flags)."""

from __future__ import annotations

import math
from pathlib import Path

import polars as pl

from pipeline.pl_merge.config import MAPS_DIR as PL_MERGE_MAPS_DIR
from pipeline.pl_merge.config import MASTER_DIR as PL_MERGE_MASTER
from pipeline.understat.config import SERVING_DIR, WEB_DATA_DIR
from pipeline.understat.derive import _attach_team_codes
from pipeline.understat.last_action_groups import SOT_RESULTS
from pipeline.understat.normalize import now_utc
from pipeline.understat.side_channels import _fpl_gw_map

ZONES = ["six_yard", "penalty_area", "outside_box"]
POS_KEEP = {"Forward", "Midfielder", "Defender"}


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
    text = json_dumps(payload)
    path.write_text(text, encoding="utf-8")
    if WEB_DATA_DIR.exists():
        (WEB_DATA_DIR / path.name).write_text(text, encoding="utf-8")


def json_dumps(payload) -> str:
    import json

    return json.dumps(payload, ensure_ascii=False, separators=(",", ":"))


def _fpl_positions() -> pl.DataFrame:
    """player_code × season → FPL position (last non-null row wins)."""
    parts = list((PL_MERGE_MASTER / "player_match").rglob("part.parquet"))
    if not parts:
        return pl.DataFrame(schema={"season": pl.Utf8, "player_code": pl.Int64, "pos": pl.Utf8})
    pm = pl.concat([pl.read_parquet(p) for p in parts], how="diagonal_relaxed")
    need = {"season", "player_code", "position"}
    if not need.issubset(pm.columns):
        return pl.DataFrame(schema={"season": pl.Utf8, "player_code": pl.Int64, "pos": pl.Utf8})
    return (
        pm.filter(pl.col("player_code").is_not_null() & pl.col("position").is_not_null())
        .select(
            pl.col("season").cast(pl.Utf8),
            pl.col("player_code").cast(pl.Int64),
            pl.col("position").cast(pl.Utf8).alias("pos"),
        )
        .unique(subset=["season", "player_code"], keep="last")
    )


def _player_map() -> pl.DataFrame:
    path = PL_MERGE_MAPS_DIR / "player_map.csv"
    if not path.exists():
        return pl.DataFrame(schema={"player_id": pl.Utf8, "player_code": pl.Int64})
    return (
        pl.read_csv(path)
        .filter(pl.col("status") == "accepted")
        .select(
            pl.col("understat_player_id").cast(pl.Utf8).alias("player_id"),
            pl.col("player_code").cast(pl.Int64),
        )
        .unique(subset=["player_id"])
    )


def build_concede_by_pos_serving(
    shots: pl.DataFrame,
    matches: pl.DataFrame,
    *,
    fpl_seasons: list[str] | None = None,
) -> dict:
    note = (
        "Understat shots conceded by defending team, split by shooter’s FPL position. "
        "Zones: six_yard / penalty_area / outside_box. SoT = Goal|SavedShot|ShotOnPost. "
        "Own goals excluded. Source: Understat shots + FPL position."
    )
    empty = {
        "schema_version": 1,
        "source": "understat.com",
        "built_at_utc": now_utc(),
        "note": note,
        "zones": ZONES,
        "positions": ["Forward", "Midfielder", "Defender"],
        "teams": [],
        "shots": [],
        "gw_meta": {},
    }
    if shots.is_empty():
        _write_json(SERVING_DIR / "us_concede_by_pos.json", empty)
        return empty

    s = _attach_team_codes(shots, matches).filter(
        pl.col("opponent_code").is_not_null()
        & (pl.col("result") != "OwnGoal")
        & pl.col("shot_zone").is_in(ZONES)
    )
    if fpl_seasons:
        s = s.filter(pl.col("season").is_in(list(fpl_seasons)))

    gw_map = _fpl_gw_map()
    if gw_map is not None and not gw_map.is_empty():
        s = s.join(gw_map, on=["season", "match_id"], how="left")
    else:
        s = s.with_columns(pl.lit(None, pl.Int64).alias("gw"))

    s = (
        s.with_columns(pl.col("player_id").cast(pl.Utf8))
        .join(_player_map(), on="player_id", how="left")
        .join(_fpl_positions(), on=["season", "player_code"], how="left")
        .filter(pl.col("pos").is_in(list(POS_KEEP)))
    )

    s = s.with_columns(
        pl.col("result").is_in(list(SOT_RESULTS)).alias("sot"),
        # Defending team was home when the shot was taken by the away side.
        (~pl.col("is_home").fill_null(False)).alias("def_home"),
    )

    teams = (
        s.select(
            pl.col("opponent_code").cast(pl.Int64).alias("tc"),
            pl.col("opponent_short").alias("short"),
            pl.col("opponent").alias("team"),
        )
        .unique(subset=["tc"])
        .drop_nulls(subset=["tc"])
        .sort("short")
    )

    shot_rows = []
    for r in s.select(
        "season",
        "gw",
        "opponent_code",
        "opponent_short",
        "pos",
        "shot_zone",
        "sot",
        "xg",
        "def_home",
    ).to_dicts():
        tc = r.get("opponent_code")
        if tc is None:
            continue
        shot_rows.append(
            {
                "s": r.get("season"),
                "gw": int(r["gw"]) if r.get("gw") is not None else None,
                "tc": int(tc),
                "tm": r.get("opponent_short"),
                "pos": r.get("pos"),
                "zone": r.get("shot_zone"),
                "sot": 1 if r.get("sot") else 0,
                "xg": _round(r.get("xg"), 4) or 0,
                "h": 1 if r.get("def_home") else 0,
            }
        )

    gws_by_season: dict[str, list[int]] = {}
    for r in shot_rows:
        if r.get("gw") is None or not r.get("s"):
            continue
        gws_by_season.setdefault(r["s"], []).append(int(r["gw"]))
    gw_meta = {
        season: {"min": min(vals), "max": max(vals)}
        for season, vals in gws_by_season.items()
        if vals
    }

    payload = {
        "schema_version": 1,
        "source": "understat.com",
        "built_at_utc": now_utc(),
        "note": note,
        "zones": ZONES,
        "positions": ["Forward", "Midfielder", "Defender"],
        "teams": [
            {"tc": int(r["tc"]), "short": r.get("short"), "team": r.get("team")}
            for r in teams.to_dicts()
        ],
        "shots": shot_rows,
        "gw_meta": gw_meta,
    }
    _write_json(SERVING_DIR / "us_concede_by_pos.json", payload)
    return payload
