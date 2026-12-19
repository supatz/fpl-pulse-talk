# SofaScore pipeline (Premier League)

Parallel to Understat. Does **not** write Understat caches, PL-merge maps, or `us_*` serving JSON. Site labels are **SofaScore** / `SS` / `*_sf`. Never average or fill from Understat or Opta.

Decisions: [`decision_log.md`](./decision_log.md). Dictionary stub: [`sofascore_data_dictionary.md`](./sofascore_data_dictionary.md).

## Commands

```bash
.venv/bin/python build_sofascore.py --refresh
.venv/bin/python build_sofascore.py --ingest-only --refresh
.venv/bin/python build_sofascore.py --serving-only
.venv/bin/python build_sofascore.py --maps-only   # identity maps + mapping worksheet; no live API
.venv/bin/python build_sofascore.py --force   # bypass JSON caches
```

After filling `player_code` on the mapping worksheet, run `--maps-only` then `.venv/bin/python build_serving.py` so `BCC_sf` / `BCM_sf` / `SiB_sf` / `BCT_xg` attach.

`scripts/refresh.sh` runs SofaScore **after** FPL serving using `build_sofascore.py` **without** live `--refresh` (urllib 403s would otherwise burn time and not advance the cache). Warm `.cache/sofascore` first via `warm_sofascore.command` when GWs lag. Refresh also rebuilds WhoScored `ss_chances_sides.json` from raw when that file exists. If SofaScore fails, FPL + Understat serving still complete.

Python `urllib` against `api.sofascore.com` / `www.sofascore.com/api` often returns **403** (Cloudflare / Turnstile). Ingest reuses `.cache/sofascore` and keeps existing masters on failure — so a stale events-index silently freezes sides/treemap/concede-by-pos at an old GW. Client always sends `X-Requested-With: XMLHttpRequest` (required by SofaScore’s edge).

### Non-technical fix (preferred)

1. Double-click **`scripts/warm_sofascore.command`**.
2. Your **real Google Chrome** opens on SofaScore (a separate warmer profile — your everyday tabs stay put). If you see a captcha / “verify you are human”, complete it there and leave the window open until the Premier League page looks normal.
3. Wait until the Terminal says **DONE**.
4. Double-click **`scripts/refresh.command`** and choose **1** (data only) or **3** (data + publish).

If the captcha says **Access denied**, refresh once (Cmd+R), wait a few seconds, and try the checkbox again. The warmer uses system Chrome over CDP because Playwright’s bundled Chromium is often blocked by Cloudflare. API pulls use absolute `https://www.sofascore.com/api/v1/...` URLs, with a **navigate-to-JSON** fallback when scripted `fetch` soft-404s.

`warm_sofascore.py` pulls the events index + missing shotmaps/lineups into `.cache/sofascore`. After that, `build_sofascore.py` (or `refresh.command`) can rebuild from cache even when urllib still 403s.

CLI equivalent: `.venv/bin/python scripts/warm_sofascore.py` (add `--force` to re-download shotmaps).

Ingest logs a warning when SofaScore finished rounds lag FPL finished GWs; `refresh.sh` then reminds you to run the warmer. Season ids: 2025-2026 = `76986`, 2026-2027 = `96668`.

## Layout

| Path | Role |
|---|---|
| `data/sofascore/maps/team_map.csv` | SofaScore `team_id` → FPL `team_code` (hand-maintained; name fill for new clubs) |
| `data/sofascore/maps/match_map.csv` | `event_id` → FPL `match_id` + `gw` (kickoff ±1 day + home/away codes) |
| `data/sofascore/maps/player_map.csv` | `player_id` → FPL `player_code` |
| `data/sofascore/maps/*_overrides.csv` | Manual wins |
| `data/sofascore/review/` | Unmapped / ambiguous queues |
| `data/sofascore/review/player_mapping_worksheet.csv` | One row per unmapped/ambiguous SofaScore player: SS / FPL / Understat ids. Fill `player_code` then `--maps-only` |
| `.cache/sofascore/` | Raw unofficial `api.sofascore.com` JSON |
| `master/sofascore/event|shot|player_match/` | Parquet partitions |
| `serving/ss_shot_treemap.json` | Insights → SofaScore treemap / situation |
| `serving/ss_team_timing.json` | Match clock |
| `serving/ss_team_side_channels.json` | SofaScore sides |
| `serving/ss_chances_sides.json` | Built by WhoScored (`pipeline/whoscored/chances_sides.py`), not SofaScore shots |
| `serving/ss_concede_by_pos.json` | Shots conceded by FPL position + shot_zone (6-yard / box / outside) |

## Pages

| Route | Data | Notes |
|---|---|---|
| `#insights-sofascore` | `ss_shot_treemap.json`, `ss_team_timing.json` | Treemap, situation, against (situation only), timing. No last-action / tempo. |
| `#insights-sofascore-sides` | `ss_team_side_channels.json` | Table + dual pitch. Spider remains Opta. |
| `#insights-chances-sides` | `ss_chances_sides.json` | WhoScored positional feeds (types 2/6/7); GW1–current via month-walk ingest; Home/Away. |
| `#insights-concede-by-pos` | `ss_concede_by_pos.json` | Conceded Sh/xG by FPL position; SofaScore zones + SoT. |

Player tables: optional group **SofaScore only** (`BCC_sf`, `BCM_sf`, `SiB_sf`, `BCT_xg`). `BCC_sf`/`BCM_sf` are native lineup big chances; `SiB_sf` from shot zones; **`BCT_xg`** = shots with xG > 0.3 (proxy tip on hover). Null only when that player is still unmapped — never filled with 0. Unmapped shooters still appear on SofaScore treemap. No native `BCS_sf` / `BCT_sf`. Lineup normalize prefers singular `keyPass` (not used on site).

`ss_shot_treemap.json` schema v2 adds `gw_meta`, `shot_events`, and `player_gw` so `#insights-sofascore` can GW-filter treemap / situation / against (timing already had its own GW slices).

## Identity and honesty

- Big chances on SofaScore views are native `bigChancesCreated` / `bigChancesMissed`. Not rebuilt from xG > 0.27. Unfinished postponed listings are not match-mapped when a finished twin exists.
- Situation labels stay SofaScore (`regular`, `assisted`, `fast-break`, `corner`, `set-piece`, `free-kick`, `throw-in-set-piece`, `penalty`).
- Shot xG is SofaScore; player per-90 minutes prefer FPL/Opta PL minutes after `player_code` map, else SofaScore lineup minutes so unmapped players are not dropped.
- Pitch: SofaScore `x` is % from the attacked goal; serving uses `x' = 1 − x/100` so attack plots toward the top. High Y = Left.
