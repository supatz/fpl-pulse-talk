"""Opponent-adjusted xG fixture difficulty (FDR 1–10).

Fits venue intercepts + team attack / defensive-vulnerability coefficients from
Premier League team_match xG, then scores upcoming fixtures.

Each completed match contributes two observations (home xG and away xG). The
defending side's xGC is the opponent's xG — each side's xG enters once.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Any

import numpy as np
import polars as pl
from scipy.optimize import minimize

PL = "Premier League"

# Model settings (exposed for backtests / tuning)
TEAM_L2 = 2.5  # 0.5 × 5 × sum(coef²)
VENUE_PRIOR_WEIGHT = 76.0
FDR_CALIBRATION = 1.4  # ln scale in FDR formula
HORIZON_GWS = 6


def round_half_up(x: float) -> int:
    return int(math.floor(x + 0.5))


def clamp(x: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, x))


def fdr_from_difficulty(difficulty: float, calibration: float = FDR_CALIBRATION) -> int:
    """Map log-difficulty to integer FDR in 1..10."""
    scale = math.log(calibration)
    if scale <= 0:
        scale = math.log(1.4)
    raw = 5.5 + 4.5 * difficulty / scale
    return int(clamp(round_half_up(raw), 1, 10))


def difficulties_and_fdr(
    xg_for: float,
    xg_against: float,
    league_xg: float,
    calibration: float = FDR_CALIBRATION,
) -> dict[str, Any]:
    """Attacking / defensive / combined difficulty + FDR integers."""
    lg = max(float(league_xg), 1e-9)
    xf = max(float(xg_for), 1e-9)
    xa = max(float(xg_against), 1e-9)
    att_d = math.log(lg / xf)
    def_d = math.log(xa / lg)
    comb_d = (att_d + def_d) / 2.0
    return {
        "xg_for": round(xf, 3),
        "xg_against": round(xa, 3),
        "att_difficulty": att_d,
        "def_difficulty": def_d,
        "comb_difficulty": comb_d,
        "fdr_att": fdr_from_difficulty(att_d, calibration),
        "fdr_def": fdr_from_difficulty(def_d, calibration),
        "fdr_comb": fdr_from_difficulty(comb_d, calibration),
    }


@dataclass
class FittedModel:
    team_codes: list[int]
    team_index: dict[int, int]
    venue_home: float
    venue_away: float
    attack: np.ndarray
    defense: np.ndarray  # defensive vulnerability
    league_xg: float
    prior_home_xg: float | None
    prior_away_xg: float | None
    n_obs: int
    n_matches: int
    teams_with_data: set[int] = field(default_factory=set)
    calibration: float = FDR_CALIBRATION
    team_l2: float = TEAM_L2
    venue_prior_weight: float = VENUE_PRIOR_WEIGHT
    ok: bool = True
    note: str = ""

    def project(self, scoring_team: int, opposing_team: int, venue: str) -> float:
        """Projected xG for scoring_team against opposing_team at venue H/A."""
        v = self.venue_home if venue == "H" else self.venue_away
        i = self.team_index.get(int(scoring_team))
        j = self.team_index.get(int(opposing_team))
        att = float(self.attack[i]) if i is not None else 0.0
        deff = float(self.defense[j]) if j is not None else 0.0
        return float(math.exp(v + att + deff))

    def team_provisional(self, code: int) -> bool:
        return int(code) not in self.teams_with_data


def _pl_finished_with_xg(tm: pl.DataFrame) -> pl.DataFrame:
    if tm.is_empty():
        return tm
    df = tm.filter(pl.col("competition") == PL)
    df = df.filter(pl.col("finished").fill_null(False))
    df = df.filter(pl.col("xg").is_not_null() & pl.col("xg").is_finite() & (pl.col("xg") >= 0))
    df = df.filter(pl.col("team_code").is_not_null() & pl.col("opponent_code").is_not_null())
    return df


def historical_venue_baselines(tm: pl.DataFrame, prior_seasons: list[str]) -> tuple[float | None, float | None]:
    """League-average home / away xG from completed prior PL seasons."""
    if not prior_seasons:
        return None, None
    df = _pl_finished_with_xg(tm).filter(pl.col("season").is_in(prior_seasons))
    if df.is_empty():
        return None, None
    home = df.filter(pl.col("is_home").fill_null(False))["xg"]
    away = df.filter(~pl.col("is_home").fill_null(False))["xg"]
    h = float(home.mean()) if home.len() else None
    a = float(away.mean()) if away.len() else None
    if h is not None and (not math.isfinite(h) or h <= 0):
        h = None
    if a is not None and (not math.isfinite(a) or a <= 0):
        a = None
    return h, a


def _observations(
    tm: pl.DataFrame,
    season: str,
    *,
    min_gw: int | None = None,
    max_gw: int | None = None,
) -> tuple[list[dict], list[int]]:
    """Build scoring-side observations for `season` within optional GW bounds (inclusive)."""
    df = _pl_finished_with_xg(tm).filter(pl.col("season") == season)
    if min_gw is not None or max_gw is not None:
        df = df.filter(pl.col("gw").is_not_null())
        if min_gw is not None:
            df = df.filter(pl.col("gw") >= int(min_gw))
        if max_gw is not None:
            df = df.filter(pl.col("gw") <= int(max_gw))
    if df.is_empty():
        return [], []

    # Keep matches where both sides have usable xG (two rows each).
    both = (
        df.group_by("match_id")
        .agg(pl.len().alias("n"), pl.col("xg").min().alias("xmin"))
        .filter((pl.col("n") >= 2) & pl.col("xmin").is_not_null())
    )
    df = df.join(both.select("match_id"), on="match_id", how="inner")

    # Deduplicate: one row per team per match
    df = df.unique(subset=["match_id", "team_code"], keep="first")

    obs: list[dict] = []
    teams: set[int] = set()
    for r in df.to_dicts():
        code = int(r["team_code"])
        opp = int(r["opponent_code"])
        y = float(r["xg"])
        if not math.isfinite(y) or y < 0:
            continue
        venue = "H" if r.get("is_home") else "A"
        obs.append(
            {
                "match_id": r["match_id"],
                "gw": r.get("gw"),
                "scoring": code,
                "opposing": opp,
                "venue": venue,
                "y": y,
            }
        )
        teams.add(code)
        teams.add(opp)
    return obs, sorted(teams)


def fit_model(
    tm: pl.DataFrame,
    *,
    current_season: str,
    prior_seasons: list[str],
    min_gw: int | None = None,
    max_gw: int | None = None,
    team_l2: float = TEAM_L2,
    venue_prior_weight: float = VENUE_PRIOR_WEIGHT,
    calibration: float = FDR_CALIBRATION,
) -> FittedModel:
    obs, team_codes = _observations(
        tm, current_season, min_gw=min_gw, max_gw=max_gw
    )
    prior_h, prior_a = historical_venue_baselines(tm, prior_seasons)

    # Fall back: venue baselines from current-season sample if no history
    if prior_h is None or prior_a is None:
        if obs:
            yh = [o["y"] for o in obs if o["venue"] == "H"]
            ya = [o["y"] for o in obs if o["venue"] == "A"]
            if prior_h is None and yh:
                prior_h = float(np.mean(yh))
            if prior_a is None and ya:
                prior_a = float(np.mean(ya))

    if (prior_h is None or prior_h <= 0) and (prior_a is None or prior_a <= 0) and not obs:
        return FittedModel(
            team_codes=[],
            team_index={},
            venue_home=0.0,
            venue_away=0.0,
            attack=np.zeros(0),
            defense=np.zeros(0),
            league_xg=1.35,
            prior_home_xg=prior_h,
            prior_away_xg=prior_a,
            n_obs=0,
            n_matches=0,
            ok=False,
            note="No usable xG for venue baselines or current-season fit.",
            calibration=calibration,
            team_l2=team_l2,
            venue_prior_weight=venue_prior_weight,
        )

    if not team_codes:
        # Venue-only model from priors
        vh = math.log(prior_h) if prior_h and prior_h > 0 else 0.0
        va = math.log(prior_a) if prior_a and prior_a > 0 else 0.0
        lg = (math.exp(vh) + math.exp(va)) / 2
        return FittedModel(
            team_codes=[],
            team_index={},
            venue_home=vh,
            venue_away=va,
            attack=np.zeros(0),
            defense=np.zeros(0),
            league_xg=lg,
            prior_home_xg=prior_h,
            prior_away_xg=prior_a,
            n_obs=0,
            n_matches=0,
            ok=lg > 0,
            note="Venue baselines only (no current-season team observations).",
            calibration=calibration,
            team_l2=team_l2,
            venue_prior_weight=venue_prior_weight,
        )

    idx = {c: i for i, c in enumerate(team_codes)}
    n = len(team_codes)
    # params: [v_h, v_a, attack[0..n), defense[0..n)]
    x0 = np.zeros(2 + 2 * n)
    if prior_h and prior_h > 0:
        x0[0] = math.log(prior_h)
    if prior_a and prior_a > 0:
        x0[1] = math.log(prior_a)

    scoring_i = np.array([idx[o["scoring"]] for o in obs], dtype=int)
    opposing_i = np.array([idx[o["opposing"]] for o in obs], dtype=int)
    is_home = np.array([1.0 if o["venue"] == "H" else 0.0 for o in obs])
    y = np.array([o["y"] for o in obs], dtype=float)

    def unpack(theta: np.ndarray):
        vh, va = theta[0], theta[1]
        att = theta[2 : 2 + n]
        deff = theta[2 + n : 2 + 2 * n]
        return vh, va, att, deff

    def loss(theta: np.ndarray) -> float:
        vh, va, att, deff = unpack(theta)
        v = np.where(is_home > 0.5, vh, va)
        log_mu = v + att[scoring_i] + deff[opposing_i]
        # numerical guard
        log_mu = np.clip(log_mu, -20, 20)
        mu = np.exp(log_mu)
        # Poisson log-link: mu - y log mu
        data_loss = float(np.sum(mu - y * log_mu))
        # venue priors as weighted pseudo-obs with team effects 0
        prior = 0.0
        if prior_h and prior_h > 0 and venue_prior_weight > 0:
            mu_h = math.exp(clamp(vh, -20, 20))
            prior += venue_prior_weight * (mu_h - prior_h * vh)
        if prior_a and prior_a > 0 and venue_prior_weight > 0:
            mu_a = math.exp(clamp(va, -20, 20))
            prior += venue_prior_weight * (mu_a - prior_a * va)
        reg = team_l2 * float(np.sum(att * att) + np.sum(deff * deff))
        return data_loss + prior + reg

    def grad(theta: np.ndarray) -> np.ndarray:
        vh, va, att, deff = unpack(theta)
        v = np.where(is_home > 0.5, vh, va)
        log_mu = np.clip(v + att[scoring_i] + deff[opposing_i], -20, 20)
        mu = np.exp(log_mu)
        resid = mu - y  # d/d(log_mu) of (mu - y log mu) = mu - y
        g = np.zeros_like(theta)
        # venue
        g[0] = float(np.sum(resid[is_home > 0.5]))
        g[1] = float(np.sum(resid[is_home <= 0.5]))
        if prior_h and prior_h > 0 and venue_prior_weight > 0:
            mu_h = math.exp(clamp(vh, -20, 20))
            g[0] += venue_prior_weight * (mu_h - prior_h)
        if prior_a and prior_a > 0 and venue_prior_weight > 0:
            mu_a = math.exp(clamp(va, -20, 20))
            g[1] += venue_prior_weight * (mu_a - prior_a)
        # team
        np.add.at(g, 2 + scoring_i, resid)
        np.add.at(g, 2 + n + opposing_i, resid)
        g[2 : 2 + n] += 2 * team_l2 * att
        g[2 + n : 2 + 2 * n] += 2 * team_l2 * deff
        return g

    res = minimize(loss, x0, method="L-BFGS-B", jac=grad, options={"maxiter": 400})
    vh, va, att, deff = unpack(res.x)
    lg = (math.exp(vh) + math.exp(va)) / 2
    teams_with = {o["scoring"] for o in obs}
    n_matches = len({o["match_id"] for o in obs})
    return FittedModel(
        team_codes=team_codes,
        team_index=idx,
        venue_home=float(vh),
        venue_away=float(va),
        attack=np.asarray(att, dtype=float),
        defense=np.asarray(deff, dtype=float),
        league_xg=float(lg),
        prior_home_xg=prior_h,
        prior_away_xg=prior_a,
        n_obs=len(obs),
        n_matches=n_matches,
        teams_with_data=teams_with,
        calibration=calibration,
        team_l2=team_l2,
        venue_prior_weight=venue_prior_weight,
        ok=bool(res.success) and lg > 0 and math.isfinite(lg),
        note="" if res.success else f"Optimizer: {res.message}",
    )


def score_fixture(
    model: FittedModel,
    home_code: int,
    away_code: int,
) -> dict[str, Any]:
    """Projections + FDR from home and away perspectives."""
    xg_h = model.project(home_code, away_code, "H")
    xg_a = model.project(away_code, home_code, "A")
    # Agreement: home xG against == away xG for
    home = difficulties_and_fdr(xg_h, xg_a, model.league_xg, model.calibration)
    away = difficulties_and_fdr(xg_a, xg_h, model.league_xg, model.calibration)
    prov = model.team_provisional(home_code) or model.team_provisional(away_code)
    return {
        "xg_home": home["xg_for"],
        "xg_away": away["xg_for"],
        "home": {**home, "provisional": prov or model.team_provisional(home_code)},
        "away": {**away, "provisional": prov or model.team_provisional(away_code)},
        "provisional": prov,
        "unrated": not model.ok,
    }


def finished_history_gws(tm: pl.DataFrame, season: str) -> list[int]:
    """Sorted finished PL GWs with usable xG in `season`."""
    df = _pl_finished_with_xg(tm).filter(pl.col("season") == season)
    if df.is_empty() or "gw" not in df.columns:
        return []
    return sorted(int(g) for g in df["gw"].drop_nulls().unique().to_list())


def serialize_fit(model: FittedModel) -> dict[str, Any]:
    """Compact fit for client-side FDR recalibration."""
    attack = {
        str(c): round(float(model.attack[i]), 6) for i, c in enumerate(model.team_codes)
    }
    defense = {
        str(c): round(float(model.defense[i]), 6) for i, c in enumerate(model.team_codes)
    }
    return {
        "ok": bool(model.ok),
        "note": model.note or "",
        "league_xg": round(model.league_xg, 4) if model.ok else None,
        "venue_home": round(model.venue_home, 6),
        "venue_away": round(model.venue_away, 6),
        "calibration": model.calibration,
        "n_obs": model.n_obs,
        "n_matches": model.n_matches,
        "attack": attack,
        "defense": defense,
        "teams_with_data": sorted(int(c) for c in model.teams_with_data),
    }


def build_history_fits(
    tm: pl.DataFrame,
    *,
    current_season: str,
    prior_seasons: list[str],
) -> tuple[list[int], dict[str, dict[str, Any]]]:
    """Fit every contiguous finished-GW window for UI recalibration."""
    gws = finished_history_gws(tm, current_season)
    fits: dict[str, dict[str, Any]] = {}
    for i, lo in enumerate(gws):
        for hi in gws[i:]:
            model = fit_model(
                tm,
                current_season=current_season,
                prior_seasons=prior_seasons,
                min_gw=lo,
                max_gw=hi,
            )
            fits[f"{lo}-{hi}"] = serialize_fit(model)
    return gws, fits


def score_cell_from_fit(
    fit: dict[str, Any],
    *,
    team_code: int,
    opp_code: int,
    venue: str,
    opp_short: str | None,
    match_id: Any = None,
    kickoff_utc: Any = None,
) -> dict[str, Any]:
    """Project one side's FDR cell from a serialized fit (mirrors score_fixture)."""
    base = {
        "opp": opp_short or "—",
        "opp_code": int(opp_code),
        "venue": venue,
        "match_id": match_id,
        "kickoff_utc": kickoff_utc,
    }
    if not fit or not fit.get("ok") or fit.get("league_xg") is None:
        return {
            **base,
            "unrated": True,
            "provisional": True,
            "xg_for": None,
            "xg_against": None,
            "fdr_att": None,
            "fdr_def": None,
            "fdr_comb": None,
        }

    def proj(scoring: int, opposing: int, ven: str) -> float:
        v = fit["venue_home"] if ven == "H" else fit["venue_away"]
        att = float((fit.get("attack") or {}).get(str(int(scoring)), 0.0))
        deff = float((fit.get("defense") or {}).get(str(int(opposing)), 0.0))
        return float(math.exp(v + att + deff))

    opp_venue = "A" if venue == "H" else "H"
    xg_for = proj(team_code, opp_code, venue)
    xg_against = proj(opp_code, team_code, opp_venue)
    cal = float(fit.get("calibration") or FDR_CALIBRATION)
    scored = difficulties_and_fdr(xg_for, xg_against, float(fit["league_xg"]), cal)
    with_data = {int(c) for c in (fit.get("teams_with_data") or [])}
    provisional = int(team_code) not in with_data or int(opp_code) not in with_data
    return {
        **base,
        "unrated": False,
        "provisional": provisional,
        "xg_for": scored["xg_for"],
        "xg_against": scored["xg_against"],
        "fdr_att": scored["fdr_att"],
        "fdr_def": scored["fdr_def"],
        "fdr_comb": scored["fdr_comb"],
    }


def build_fdr_grid(
    tm: pl.DataFrame,
    fx: pl.DataFrame,
    teams: pl.DataFrame,
    *,
    current_season: str,
    prior_seasons: list[str],
    horizon: int = HORIZON_GWS,
) -> dict[str, Any]:
    """Fit on finished current-season PL xG (all history windows) and score fixtures."""
    history_gws, history_fits = build_history_fits(
        tm, current_season=current_season, prior_seasons=prior_seasons
    )
    hist_from = history_gws[0] if history_gws else None
    hist_to = history_gws[-1] if history_gws else None

    # FittedModel for meta / provisional flags (full history window)
    model = fit_model(
        tm,
        current_season=current_season,
        prior_seasons=prior_seasons,
        min_gw=hist_from,
        max_gw=hist_to,
    )
    name = {int(r["team_code"]): r for r in teams.to_dicts() if r.get("team_code") is not None}

    upcoming = []
    if not fx.is_empty():
        rows = fx.filter(~pl.col("finished").fill_null(False))
        if "competition" in rows.columns:
            rows = rows.filter(pl.col("competition") == PL)
        if "season" in rows.columns:
            rows = rows.filter(pl.col("season") == current_season)
        rows = rows.filter(pl.col("gw").is_not_null())
        rows = rows.sort(["gw", "kickoff_utc", "match_id"])
        for r in rows.to_dicts():
            h, a = r.get("home_team"), r.get("away_team")
            if h is None or a is None:
                continue
            h, a = int(h), int(a)
            scored = score_fixture(model, h, a) if model.ok else None
            upcoming.append(
                {
                    "gw": int(r["gw"]),
                    "kickoff_utc": r.get("kickoff_utc"),
                    "match_id": r.get("match_id"),
                    "home_code": h,
                    "away_code": a,
                    "home_short": (name.get(h) or {}).get("short"),
                    "away_short": (name.get(a) or {}).get("short"),
                    "scored": scored,
                }
            )

    empty_history = {
        "gws": history_gws,
        "from": hist_from,
        "to": hist_to,
        "fits": history_fits,
    }

    if not upcoming:
        return {
            "season": current_season,
            "view_default": "combined",
            "gws": [],
            "league_xg": round(model.league_xg, 3) if model.ok else None,
            "calibration": model.calibration,
            "model_ok": model.ok,
            "model_note": model.note,
            "teams": [],
            "history": empty_history,
            "meta": _model_meta(model, prior_seasons),
        }

    next_gw = min(u["gw"] for u in upcoming)
    # All remaining assigned GWs (UI GW slider filters; default window = first `horizon`)
    gws = sorted({u["gw"] for u in upcoming if u["gw"] >= next_gw})

    # All PL teams in current season fixtures (finished or not)
    codes: set[int] = set()
    if not fx.is_empty():
        cur = fx.filter((pl.col("season") == current_season) & (pl.col("competition") == PL))
        for col in ("home_team", "away_team"):
            if col in cur.columns:
                codes.update(int(c) for c in cur[col].drop_nulls().to_list())

    def cell_for(team_code: int, fixture: dict, is_home: bool) -> dict:
        scored = fixture.get("scored")
        side = "home" if is_home else "away"
        opp_code = fixture["away_code"] if is_home else fixture["home_code"]
        opp_short = fixture["away_short"] if is_home else fixture["home_short"]
        if not scored or scored.get("unrated"):
            return {
                "opp": opp_short or "—",
                "opp_code": opp_code,
                "venue": "H" if is_home else "A",
                "match_id": fixture.get("match_id"),
                "kickoff_utc": fixture.get("kickoff_utc"),
                "unrated": True,
                "provisional": True,
                "xg_for": None,
                "xg_against": None,
                "fdr_att": None,
                "fdr_def": None,
                "fdr_comb": None,
            }
        s = scored[side]
        return {
            "opp": opp_short or "—",
            "opp_code": opp_code,
            "venue": "H" if is_home else "A",
            "match_id": fixture.get("match_id"),
            "kickoff_utc": fixture.get("kickoff_utc"),
            "unrated": False,
            "provisional": bool(s.get("provisional")),
            "xg_for": s["xg_for"],
            "xg_against": s["xg_against"],
            "fdr_att": s["fdr_att"],
            "fdr_def": s["fdr_def"],
            "fdr_comb": s["fdr_comb"],
        }

    by_team_gw: dict[int, dict[int, list]] = {c: {g: [] for g in gws} for c in codes}
    for u in upcoming:
        if u["gw"] not in gws:
            continue
        by_team_gw.setdefault(u["home_code"], {g: [] for g in gws})
        by_team_gw.setdefault(u["away_code"], {g: [] for g in gws})
        for g in gws:
            by_team_gw[u["home_code"]].setdefault(g, [])
            by_team_gw[u["away_code"]].setdefault(g, [])
        by_team_gw[u["home_code"]][u["gw"]].append(cell_for(u["home_code"], u, True))
        by_team_gw[u["away_code"]][u["gw"]].append(cell_for(u["away_code"], u, False))

    teams_out = []
    for code in sorted(by_team_gw.keys(), key=lambda c: (name.get(c) or {}).get("short") or ""):
        cells = []
        for g in gws:
            cells.append({"gw": g, "fixtures": by_team_gw[code].get(g) or []})
        teams_out.append(
            {
                "team_code": code,
                "team": (name.get(code) or {}).get("team"),
                "short": (name.get(code) or {}).get("short"),
                "provisional": model.team_provisional(code),
                "cells": cells,
            }
        )

    return {
        "season": current_season,
        "view_default": "combined",
        "gws": gws,
        "default_gw_span": int(horizon) if horizon else len(gws),
        "league_xg": round(model.league_xg, 3) if model.ok else None,
        "calibration": model.calibration,
        "model_ok": model.ok,
        "model_note": model.note,
        "teams": teams_out,
        "history": empty_history,
        "meta": _model_meta(model, prior_seasons),
    }


def _model_meta(model: FittedModel, prior_seasons: list[str]) -> dict[str, Any]:
    return {
        "source": "Opta team_match xG (FPL-Core)",
        "prior_seasons": prior_seasons,
        "prior_home_xg": round(model.prior_home_xg, 3) if model.prior_home_xg else None,
        "prior_away_xg": round(model.prior_away_xg, 3) if model.prior_away_xg else None,
        "n_obs": model.n_obs,
        "n_matches": model.n_matches,
        "team_l2": model.team_l2,
        "venue_prior_weight": model.venue_prior_weight,
        "venue_home": round(model.venue_home, 4),
        "venue_away": round(model.venue_away, 4),
        "teams_with_data": sorted(model.teams_with_data),
    }


def pick_prior_seasons(tm: pl.DataFrame, current_season: str, n: int = 2) -> list[str]:
    """Up to `n` completed PL seasons before current (by season string sort)."""
    if tm.is_empty() or "season" not in tm.columns:
        return []
    seasons = sorted(
        {
            s
            for s in _pl_finished_with_xg(tm)["season"].unique().to_list()
            if s and s < current_season
        }
    )
    return seasons[-n:]
