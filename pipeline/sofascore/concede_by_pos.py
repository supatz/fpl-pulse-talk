"""Serving for shots/xG conceded by shooter FPL position + SofaScore shot zones."""

from __future__ import annotations

import json
from pathlib import Path

import polars as pl

from pipeline.sofascore.config import MAPS_DIR, SERVING_DIR, WEB_DATA_DIR
from pipeline.sofascore.maps import load_team_map
from pipeline.sofascore.normalize import now_utc

ZONE_BINS = ["six_yard", "penalty_area", "outside_box"]
POS_KEEP = {"Forward", "Midfielder", "Defender"}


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
        pl.col("season").cast(pl.Utf8),
    )


def _player_code_map() -> pl.DataFrame:
    path = MAPS_DIR / "player_map.csv"
    if not path.exists():
        return pl.DataFrame()
    m = pl.read_csv(path)
    if m.is_empty():
        return pl.DataFrame()
    if "status" in m.columns:
        m = m.filter(pl.col("status") == "accepted")
    return m.select(
        pl.col("sofascore_player_id").cast(pl.Utf8).alias("player_id"),
        pl.col("player_code").cast(pl.Int64),
    ).unique(subset=["player_id"], keep="first")


def _fpl_positions() -> pl.DataFrame:
    """Latest known FPL position per player_code from site players_matches."""
    path = WEB_DATA_DIR / "players_matches.json"
    if not path.exists():
        path = SERVING_DIR / "players_matches.json"
    if not path.exists():
        return pl.DataFrame({"player_code": pl.Series([], dtype=pl.Int64), "pos": pl.Series([], dtype=pl.Utf8)})
    rows = json.loads(path.read_text(encoding="utf-8"))
    # Prefer later seasons/gws when resolving position.
    best: dict[int, tuple[str, int, str]] = {}
    for r in rows:
        pc = r.get("pc")
        pos = r.get("pos")
        if pc is None or not pos:
            continue
        try:
            pc_i = int(pc)
        except (TypeError, ValueError):
            continue
        season = str(r.get("s") or "")
        gw = int(r.get("gw") or 0)
        prev = best.get(pc_i)
        if prev is None or (season, gw) >= (prev[0], prev[1]):
            best[pc_i] = (season, gw, str(pos))
    if not best:
        return pl.DataFrame({"player_code": pl.Series([], dtype=pl.Int64), "pos": pl.Series([], dtype=pl.Utf8)})
    return pl.DataFrame(
        {
            "player_code": list(best.keys()),
            "pos": [v[2] for v in best.values()],
        }
    )


def build_concede_by_pos_serving(
    shots: pl.DataFrame,
    *,
    fpl_seasons: list[str] | None = None,
) -> dict:
    note = (
        "SofaScore shot grain: zone = six_yard / penalty_area / outside_box; "
        "position = FPL element type via player_map. Defending team = shot opponent. "
        "Refresh runs in build_sofascore / refresh.command but live API often 403s — "
        "stale .cache/sofascore freezes new GWs until browser-warmed."
    )
    empty = {
        "schema_version": 1,
        "source": "sofascore.com",
        "built_at_utc": now_utc(),
        "note": note,
        "zones": ZONE_BINS,
        "positions": ["Forward", "Midfielder", "Defender"],
        "teams": [],
        "shots": [],
        "gw_meta": {},
    }
    if shots.is_empty():
        _write_json(SERVING_DIR / "ss_concede_by_pos.json", empty)
        return empty

    team_map = load_team_map().filter(pl.col("team_code").is_not_null())
    opp_map = team_map.select(
        pl.col("sofascore_team_id").cast(pl.Utf8).alias("opponent_id"),
        pl.col("team_code").alias("dtc"),
        pl.col("fpl_short").alias("dt"),
        pl.col("fpl_name").alias("dteam"),
    )
    player_map = _player_code_map()
    positions = _fpl_positions()

    s = (
        shots.with_columns(
            pl.col("opponent_id").cast(pl.Utf8),
            pl.col("player_id").cast(pl.Utf8),
            pl.col("event_id").cast(pl.Utf8),
        )
        .join(opp_map, on="opponent_id", how="inner")
        .filter(~pl.col("is_own_goal").fill_null(False))
        .filter(pl.col("shot_zone").is_in(ZONE_BINS))
    )
    if fpl_seasons:
        s = s.filter(pl.col("season").is_in(list(fpl_seasons)))

    gw_map = _match_gw()
    if gw_map.height:
        s = s.join(gw_map, on=["event_id", "season"], how="left")
    else:
        s = s.with_columns(pl.lit(None).cast(pl.Int64).alias("gw"))

    if player_map.height and positions.height:
        s = (
            s.join(player_map, on="player_id", how="left")
            .join(positions, on="player_code", how="left")
            .filter(pl.col("pos").is_in(list(POS_KEEP)))
        )
    else:
        _write_json(SERVING_DIR / "ss_concede_by_pos.json", empty)
        return empty

    # Defending home when shooter is away.
    s = s.with_columns(
        pl.when(pl.col("is_home").fill_null(False)).then(pl.lit(0)).otherwise(pl.lit(1)).alias("h")
    )

    teams_out = (
        s.select("dtc", "dt", "dteam")
        .unique()
        .sort("dt")
        .select(
            pl.col("dtc").alias("tc"),
            pl.col("dteam").alias("team"),
            pl.col("dt").alias("short"),
        )
        .to_dicts()
    )

    shots_out = []
    for r in s.iter_rows(named=True):
        shots_out.append(
            {
                "s": r["season"],
                "gw": int(r["gw"]) if r.get("gw") is not None else None,
                "dt": r["dt"],
                "dtc": int(r["dtc"]),
                "pos": r["pos"],
                "z": r["shot_zone"],
                "xg": round(float(r["xg"] or 0.0), 4),
                "sot": 1 if r.get("is_sot") else 0,
                "h": int(r["h"]),
            }
        )

    gws_by_season: dict[str, list[int]] = {}
    for r in shots_out:
        if r.get("gw") is None:
            continue
        gws_by_season.setdefault(r["s"], []).append(int(r["gw"]))
    gw_meta = {
        season: {"min": min(gws), "max": max(gws)}
        for season, gws in gws_by_season.items()
        if gws
    }

    payload = {
        "schema_version": 1,
        "source": "sofascore.com",
        "built_at_utc": now_utc(),
        "note": note,
        "zones": ZONE_BINS,
        "positions": ["Forward", "Midfielder", "Defender"],
        "teams": teams_out,
        "shots": shots_out,
        "gw_meta": gw_meta,
    }
    _write_json(SERVING_DIR / "ss_concede_by_pos.json", payload)
    return payload
