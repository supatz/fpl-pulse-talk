#!/usr/bin/env python3
"""Chronological FDR model backtest on available PL Opta xG.

Refits at each GW cutoff using only finished matches with gw <= cutoff,
then scores the next gameweek's matches and reports xG MAE vs a simple
venue-adjusted xG/xGC ratio baseline.
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

import polars as pl

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from pipeline.fixture_difficulty import (  # noqa: E402
    _pl_finished_with_xg,
    fit_model,
    pick_prior_seasons,
    score_fixture,
)

PL = "Premier League"


def load_tm() -> pl.DataFrame:
    parts = list((ROOT / "master" / "team_match").rglob("part.parquet"))
    if not parts:
        raise SystemExit("No master/team_match parquet")
    return pl.concat([pl.read_parquet(p) for p in parts], how="diagonal_relaxed")


def simple_baseline_rates(tm: pl.DataFrame, season: str, max_gw: int) -> dict[int, dict]:
    df = _pl_finished_with_xg(tm).filter((pl.col("season") == season) & (pl.col("gw") <= max_gw))
    out: dict[int, dict] = {}
    for r in (
        df.group_by("team_code")
        .agg(
            pl.col("xg").mean().alias("xgf"),
            pl.col("xga").mean().alias("xga") if "xga" in df.columns else pl.lit(None).alias("xga"),
            pl.when(pl.col("is_home")).then(pl.col("xg")).mean().alias("xgf_h"),
            pl.when(~pl.col("is_home")).then(pl.col("xg")).mean().alias("xgf_a"),
        )
        .to_dicts()
    ):
        # Derive xga from opponent xG if column missing / null: average of opp xg when this team defended
        out[int(r["team_code"])] = {
            "xgf": float(r["xgf"] or 1.35),
            "xgf_h": float(r["xgf_h"] or r["xgf"] or 1.35),
            "xgf_a": float(r["xgf_a"] or r["xgf"] or 1.35),
        }
    # defensive: mean opponent xG against this team
    for r in (
        df.group_by("opponent_code")
        .agg(pl.col("xg").mean().alias("xga_from_opp"))
        .to_dicts()
    ):
        code = int(r["opponent_code"])
        out.setdefault(code, {"xgf": 1.35, "xgf_h": 1.35, "xgf_a": 1.35})
        out[code]["xga"] = float(r["xga_from_opp"] or 1.35)
    return out


def baseline_project(rates: dict, home: int, away: int) -> tuple[float, float]:
    hr = rates.get(home) or {"xgf_h": 1.35, "xga": 1.35}
    ar = rates.get(away) or {"xgf_a": 1.35, "xga": 1.35}
    # venue-adjusted blend
    ph = 0.5 * (hr.get("xgf_h", 1.35) + ar.get("xga", 1.35))
    pa = 0.5 * (ar.get("xgf_a", 1.35) + hr.get("xga", 1.35))
    return ph, pa


def mae(pairs: list[tuple[float, float]]) -> float:
    if not pairs:
        return float("nan")
    return sum(abs(a - b) for a, b in pairs) / len(pairs)


def band_check(pairs: list[tuple[int, float]], easier_higher: bool) -> str:
    """Easier FDR bands (1–3) vs harder (8–10) mean observed xG."""
    easy = [y for f, y in pairs if f <= 3]
    hard = [y for f, y in pairs if f >= 8]
    if not easy or not hard:
        return "insufficient band coverage"
    me, mh = sum(easy) / len(easy), sum(hard) / len(hard)
    ok = me > mh if easier_higher else me < mh
    return f"easy={me:.3f} hard={mh:.3f} {'OK' if ok else 'UNEXPECTED'}"


def run_season(tm: pl.DataFrame, season: str) -> None:
    priors = pick_prior_seasons(tm, season, n=2)
    finished = _pl_finished_with_xg(tm).filter(pl.col("season") == season)
    gws = sorted(finished["gw"].drop_nulls().unique().to_list())
    if len(gws) < 4:
        print(f"{season}: too few GWs ({gws})")
        return

    model_err: list[tuple[float, float]] = []
    base_err: list[tuple[float, float]] = []
    att_bands: list[tuple[int, float]] = []
    def_bands: list[tuple[int, float]] = []

    # Hold out later GWs; refit before each
    for cut in gws[:-1]:
        nxt = cut + 1
        if nxt not in gws:
            continue
        model = fit_model(tm, current_season=season, prior_seasons=priors, max_gw=cut)
        rates = simple_baseline_rates(tm, season, cut)
        # actual matches in next GW
        rows = finished.filter(pl.col("gw") == nxt)
        # pair by match
        by_mid: dict[str, dict] = {}
        for r in rows.to_dicts():
            mid = r["match_id"]
            by_mid.setdefault(mid, {})
            side = "home" if r.get("is_home") else "away"
            by_mid[mid][side] = r
        for mid, sides in by_mid.items():
            if "home" not in sides or "away" not in sides:
                continue
            h, a = int(sides["home"]["team_code"]), int(sides["away"]["team_code"])
            y_h, y_a = float(sides["home"]["xg"]), float(sides["away"]["xg"])
            if model.ok:
                sc = score_fixture(model, h, a)
                model_err.append((sc["xg_home"], y_h))
                model_err.append((sc["xg_away"], y_a))
                att_bands.append((sc["home"]["fdr_att"], y_h))
                att_bands.append((sc["away"]["fdr_att"], y_a))
                def_bands.append((sc["home"]["fdr_def"], y_a))  # against = opp for
                def_bands.append((sc["away"]["fdr_def"], y_h))
            ph, pa = baseline_project(rates, h, a)
            base_err.append((ph, y_h))
            base_err.append((pa, y_a))

    print(f"\n=== {season} ===")
    print(f"prior seasons: {priors or '(none — venue from current sample)'}")
    print(f"opponent-adjusted MAE: {mae(model_err):.4f}  (n={len(model_err)})")
    print(f"venue xG/xGC blend MAE: {mae(base_err):.4f}  (n={len(base_err)})")
    if model_err and base_err and not math.isnan(mae(model_err)):
        delta = mae(base_err) - mae(model_err)
        print(f"MAE improvement vs baseline: {delta:+.4f}")
    print(f"attacking bands (obs xG for): {band_check(att_bands, easier_higher=True)}")
    print(f"defensive bands (obs xG against): {band_check(def_bands, easier_higher=False)}")


def main() -> int:
    tm = load_tm()
    seasons = sorted(_pl_finished_with_xg(tm)["season"].unique().to_list())
    print("Available PL seasons with xG:", seasons)
    print("Note: repo master currently has 2025-2026 + 2026-2027 only (no 2024-2025 Opta).")
    for s in seasons:
        run_season(tm, s)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
