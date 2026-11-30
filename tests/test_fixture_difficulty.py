"""FDR formula + model sanity checks."""

from __future__ import annotations

import math

import polars as pl

from pipeline.fixture_difficulty import (
    build_history_fits,
    difficulties_and_fdr,
    fdr_from_difficulty,
    fit_model,
    historical_venue_baselines,
    round_half_up,
    score_cell_from_fit,
    score_fixture,
    serialize_fit,
)


def test_round_half_up():
    assert round_half_up(1.4) == 1
    assert round_half_up(1.5) == 2
    assert round_half_up(8.861) == 9


def test_worked_example_fdr():
    """Prompt: league 1.40, for 1.90, against 1.80 → Att 1, Def 9, Comb 5."""
    out = difficulties_and_fdr(1.90, 1.80, 1.40, calibration=1.4)
    assert out["fdr_att"] == 1
    assert out["fdr_def"] == 9
    assert out["fdr_comb"] == 5


def test_fdr_bounds():
    assert fdr_from_difficulty(-10) == 1
    assert fdr_from_difficulty(10) == 10


def _toy_tm() -> pl.DataFrame:
    """Small PL slate: two teams, two matches, both sides' xG."""
    rows = []
    # Match 1: A home 2.0 xG, B away 0.8
    rows.append(
        dict(
            season="2026-2027",
            competition="Premier League",
            gw=1,
            match_id="m1",
            team_code=1,
            opponent_code=2,
            is_home=True,
            finished=True,
            xg=2.0,
        )
    )
    rows.append(
        dict(
            season="2026-2027",
            competition="Premier League",
            gw=1,
            match_id="m1",
            team_code=2,
            opponent_code=1,
            is_home=False,
            finished=True,
            xg=0.8,
        )
    )
    # Match 2: B home 1.5, A away 1.1
    rows.append(
        dict(
            season="2026-2027",
            competition="Premier League",
            gw=2,
            match_id="m2",
            team_code=2,
            opponent_code=1,
            is_home=True,
            finished=True,
            xg=1.5,
        )
    )
    rows.append(
        dict(
            season="2026-2027",
            competition="Premier League",
            gw=2,
            match_id="m2",
            team_code=1,
            opponent_code=2,
            is_home=False,
            finished=True,
            xg=1.1,
        )
    )
    # Prior season for venue prior
    for mid, h, a, xgh, xga in [
        ("p1", 1, 2, 1.4, 1.1),
        ("p2", 2, 1, 1.3, 1.2),
    ]:
        rows.append(
            dict(
                season="2025-2026",
                competition="Premier League",
                gw=1,
                match_id=mid,
                team_code=h,
                opponent_code=a,
                is_home=True,
                finished=True,
                xg=xgh,
            )
        )
        rows.append(
            dict(
                season="2025-2026",
                competition="Premier League",
                gw=1,
                match_id=mid,
                team_code=a,
                opponent_code=h,
                is_home=False,
                finished=True,
                xg=xga,
            )
        )
    return pl.DataFrame(rows)


def test_fit_and_projection_agreement():
    tm = _toy_tm()
    h, a = historical_venue_baselines(tm, ["2025-2026"])
    assert h and a and h > 0 and a > 0
    model = fit_model(tm, current_season="2026-2027", prior_seasons=["2025-2026"])
    assert model.ok
    assert model.n_matches == 2
    scored = score_fixture(model, 1, 2)
    assert scored["xg_home"] == scored["away"]["xg_against"]
    assert scored["xg_away"] == scored["home"]["xg_against"]
    assert 1 <= scored["home"]["fdr_att"] <= 10
    assert 1 <= scored["home"]["fdr_def"] <= 10
    assert 1 <= scored["home"]["fdr_comb"] <= 10
    # Combined uses unrounded components — integer may differ from avg of rounded
    att_d = scored["home"]["att_difficulty"]
    def_d = scored["home"]["def_difficulty"]
    assert math.isclose(scored["home"]["comb_difficulty"], (att_d + def_d) / 2, rel_tol=1e-9)


def test_min_gw_filters_observations():
    tm = _toy_tm()
    full = fit_model(tm, current_season="2026-2027", prior_seasons=["2025-2026"])
    late = fit_model(
        tm, current_season="2026-2027", prior_seasons=["2025-2026"], min_gw=2, max_gw=2
    )
    assert full.n_matches == 2
    assert late.n_matches == 1


def test_history_fits_and_score_cell():
    tm = _toy_tm()
    gws, fits = build_history_fits(
        tm, current_season="2026-2027", prior_seasons=["2025-2026"]
    )
    assert gws == [1, 2]
    assert "1-2" in fits and "2-2" in fits
    model = fit_model(tm, current_season="2026-2027", prior_seasons=["2025-2026"])
    packed = serialize_fit(model)
    cell = score_cell_from_fit(
        packed, team_code=1, opp_code=2, venue="H", opp_short="B"
    )
    scored = score_fixture(model, 1, 2)
    assert cell["unrated"] is False
    assert cell["fdr_comb"] == scored["home"]["fdr_comb"]
    assert math.isclose(cell["xg_for"], scored["xg_home"], rel_tol=1e-6)
