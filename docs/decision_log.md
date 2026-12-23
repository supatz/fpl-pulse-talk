# FPL Pulse Talk — decision log

Living record of **locked product and data decisions**. Update this file in the **same change** as the code or serving JSON that implements the decision. Newest entries at the top of the chronological list.

Related docs: [README](../README.md) · [dashboard](./dashboard_readme.md) · [FPL dictionary](./data_dictionary.md) · [Understat pipeline](./understat_pipeline.md) · [SofaScore pipeline](./sofascore_pipeline.md) · [PL merge](./pl_merge.md) · [Understat plan](./understat_dataset_plan.md)

## How to add an entry

1. Add a row to **Locked now** if the choice is still in force (or replace the old row).
2. Add a dated block under **Chronology** (`YYYY-MM-DD`, newest first).
3. State the **choice**, **why**, and **where it lives** (path or page). Note drawbacks when the choice is a compromise.
4. Commit and push with the implementing files so a laptop loss does not drop the record.

## Locked now

| Topic | Choice |
|---|---|
| SofaScore stack | Parallel to Understat. Do not edit Understat ingest, PL-merge `us_*`, `#insights-understat`, `#insights-team-sides`, or `web/understat-shots.*`. New parquet `ss_*`, site `*_sf`. Never average or fill from Understat/Opta. Maps live in `data/sofascore/maps/` (not `data/pl_merge/`). |
| SofaScore big chances | Native lineup `bigChancesCreated` / `bigChancesMissed` only. No `BCS_sf` / `BCT_sf`. Player chips `BCC_sf` / `BCM_sf` / `SiB_sf` plus proxy **`BCT_xg`** = SofaScore shots with **xG > 0.3** (tooltip states this). Null when unmapped — never 0 as a stand-in. Existing BCC/BCT/BCS/BCM stay Understat. |
| SofaScore player map | Auto-map unique club names (exact / last+initial / extra FPL surnames / same name tokens / fuzzy≥95). Duplicate FPL season rows do not block a unique `player_code`. Unmapped players stay on SofaScore visuals. Worksheet `suggested_player_code` is accepted as override when reviewed. |
| SofaScore pages | `#insights-sofascore` (treemap, situation, against-situation, timing), `#insights-sofascore-sides`. GW slider on explore views. Situation legend uses SofaScore labels as-is. Omit last-action and attack tempo (no source). `#insights-chances-sides` is WhoScored (see below). |
| Chances created sides | `#insights-chances-sides`. League table (for + conceded) then dual-team pitch compare. **WhoScored**: Attack Sides = `matchCentreData` **attacking-third touches** (`isTouch`, x≥66.7; L/C/R by Y); prior type-2 full channels kept as `attack_all` in raw. Shot Directions = type 6; Shot Zones = type 7. Sort columns by **value or %**. Filters: season, GW, Home/Away. Serving `ss_chances_sides.json` schema v2. Raw: `data/whoscored/raw/`. GW lookup: SofaScore `match_map` + FPL `teams_gw` fill. |
| Concede by position | `#insights-concede-by-pos`. Per defending team: SofaScore shots/xG by shooter’s FPL position (FWD/MID/DEF), abs + %; sortable. Filters: season, GW, Home/Away, **SoT only**, multi-select zones **6-yard / In box (penalty_area) / Outside**. Serving `ss_concede_by_pos.json` from SofaScore shot grain + FPL `player_map` position. Built by `build_sofascore` (also via `refresh.command`) but **live SS API often 403s** → run `scripts/warm_sofascore.command` then refresh. |
| SofaScore cache warm | When urllib 403s, double-click `scripts/warm_sofascore.command` (Playwright Chromium) before `refresh.command`. Solves captcha in the opened window if shown; writes `.cache/sofascore` so ingest can rebuild. |
| Dual-range slider | Pointer-driven custom control (`web/dual-range.js`): visible thumbs are the hit targets (no native `<input type="range">` for drag). Same `mountDualRange` API for GW/price filters sitewide. |
| Site competition | **Premier League only** across the site. Serving (`teams_gw`, fixtures upcoming, player merge) and UI aggregations drop cups / Europe / friendlies. No competition picker. |
| Teams table sections | Teams table columns are ordered Attack then Defence (-A), with a section band and tinted cells (`col-attack` / `col-defend`). |
| GW FDR | `#gw-fdr`. **Firewire** / **Frost** / **Shield** use selectable rank metrics: attack **G or xG**, defence **xGC or GC** (top-7 / bottom-7 / top-4 elite). Page-wide **Last N** slider. Season-outlook tips have × dismiss. Fixture cards: **Home vs Away** + tags; spider left · metrics right. Single Download exports all fixtures at 1080px. |
| Drawer GW table | Player/team side drawer freezes **GW + Opp** columns; metric checkboxes hide noise (session-remembered). |
| Fixtures FDR grid | `#fixtures`. Upcoming GW dual-range (default first 6) + **History** dual-range to refit FDR from finished current-season xG. Sort via headers (Team / Σ / GW); × hides a GW. Views: Attacking / Defensive / **Combined**. Vibrant 1–10 chips. No external FDR link. |
| GW Review export | `#gw-review` downloads use fixed **1080** width with min **9:15** height; content **fills width** (no side letterboxing). Capture always uses an off-screen desktop layout (`gwrev-export--phone`) so phone `@media` collapse does not drive pixels. Header/footer type is large enough to read full-screen on a phone. |
| Mobile tables / filters | Data tables keep horizontal scroll; sticky **one** identity column (player or team). Pos cells show `FWD`/`MID`/`DEF`/`GK`. Compact 2-col filter grid under ~860px. No always-on right-edge fade overlay (it painted over mid-table columns). |
| Social export scale | ChartExport uses fixed `EXPORT_SCALE = 3` (not `devicePixelRatio`) so laptop and phone downloads share the same pixel recipe. |
| Merged site | Player pages read Premier League `master/pl_merge/player_match`. FPL/Opta and Understat measures remain separately labeled; never average or silently coalesce them. |
| Metric precedence | When FPL-Core has the same player metric, the site shows FPL-Core only. Player big-chance / SiB chips prefer SofaScore (`BCC_sf` / `BCM_sf` / `SiB_sf` / `BCT_xg`). Understat BCC/BCT/BCS/BCM/SiB and US* chain metrics stay in code but are **hidden** (Understat group chip hidden). No `BCT_sf`/`BCS_sf`. |
| Metric source tips | Every metric header tip ends with `Source: FPL` / `SofaScore` / `Understat` (`formatMetricTip` in `web/registry.js`). |
| Understat redacted pages | `#insights-understat` and `#insights-team-sides` are marked **Redacted** (banner + dimmed body). Prefer `#insights-sofascore` / `#insights-sofascore-sides`. |
| Player comparison | `#insights-player-comparison`. 2–8 players, GW + Home/Away + season + per 90. Table: any # metrics in one Threat/Creativity/Defensive/Additional band each (reorder within section), max cell highlighted. Spider: ≤8 metrics, group-adjacent axes + hover values. |
| Big chance (US) | Shots with `xg > 0.27`. **BCT** = taken (shooter); **BCS** = scored; **BCM** = missed (`BCT = BCS + BCM`); **BCC** = created (`player_assisted`, name→id). Match-level `us_*` → site `BCC`/`BCT`/`BCS`/`BCM`. Site **BCM** is Understat (not Opta `big_chances_missed`, kept as `BCM_opta`). Creativity = BCC; Threat = BCT/BCS/BCM. Per-90 uses Understat minutes. |
| Site dimensions | FPL owns player identity, team, position, price, GW, and default minutes. Understat player views use curated FPL `player_code` / names; Understat metrics carry `US` / `us_*` labels. |
| Team identity | Understat teams join FPL `team_code` via `data/understat/maps/team_map.csv` only (no fuzzy team match). |
| PL merge | Premier League-only identity maps + `master/pl_merge/player_match` in `pipeline/pl_merge/`. This is the player-match source for site serving. |
| Player map | Curated under `data/pl_merge/maps/player_map.csv`. Fuzzy is a proposal; overrides win. Do not join on season-scoped FPL `player_id`. |
| Insights → Understat | Same shell (`#insights-understat`). Match timing = shots × FPL GW. Attack tempo = season `attackSpeed` ribbons (`us_team_attack_speed.json`). Standalone `web/understat-shots.html` remains. |
| FPL treemap | Separate `#insights-fpl-treemap`. Club/player area follow Size / sort. Big chances group uses SofaScore `BCT_xg` / `BCM_sf` (+ extra `BCC_sf` / `SiB_sf`). Extra metrics multi-select uses SF chips (not Understat). No drawer. Shares `web/team-colors.js`. |
| Player performances | `#insights-player-performance`. Free X / Y / bubble / sort (incl. GC + xGC). Sort order asc/desc. Bubble size scaled to the displayed top-N pool; fill = kit colours (`teamKitFill`, distinct reds/blues). Optional trend line (OLS on plotted points). GC/xGC from serving (see GC fill rule). Lede stacks Goal threat / Creativity / Defence lines. |
| Team performances | `#insights-team-performance`. Same scatter controls as Player performances; aggregates FPL-Core `players_matches` by club. Position / 45+ filters which players contribute. CS/GC/xGC take the max per match (not sum across teammates). Per 90 uses matches × 90. |
| Player GC fill | Opta match `goals_conceded` is GK-only. Serving GC: GK keeps Opta match GC; outfield non-DGW prefers FPL `player_gw.goals_conceded` (on-pitch), else `team_goals_conceded`; DGW outfield uses per-match `team_goals_conceded` to avoid double-counting the GW total. xGC from `player_gw.expected_goals_conceded` (on DGW, stored on first match row only). |
| Sidebar | Children of a nav parent are indented with a left guide rule (`.nav-kids`). Collapsed rail still hides them entirely. |
| Local preview | `scripts/serve.command` (double-click) or `.venv/bin/python serve.py --port N`. Port defaults to 8765; `serve.py` has no persistent port setting. |
| DefCon | `defcon` prefers upstream match-level `defensive_contributions`; when blank (2026-27 on) it derives CBIT for defenders, CBIT + recoveries for MID/FWD, and 0 for GK, using `coalesce(tackles, tackles_won)`. Derivation reproduces FPL gameweek totals exactly. |
| Branding | Mark is option-A mint cartoon vintage mic + white ECG pulse + teal ring (animated in sidebar). Same mark in chart-export footer, `web/assets/fpl-pulse-mark.svg`, and square `web/assets/fpl-pulse-logo.png` (favicon). X still links to `https://x.com/fpl_pulse_talk`. |
| Home hub | Match / Player / Team insight boards live on Home (not separate Insights nav pages). Legacy `#insights-players|matches|teams` hashes redirect to Home. |
| Team metrics (-A) | Teams table against metrics use short + `-A` (`G-A`, `xG-A`, `Sh-A`, `SoT-A`, `SiB-A`, `CC-A`, `BCC-A`). BCC/BCC-A = Opta team big chances for/conceded; CC = sum of player chances_created; CC-A = opponent CC. SiB/SiB-A = Opta shots_inside_box for/against. |
| SiB / SvIB | **SiB** = shots inside the box. Players: Understat `shot_zone` in `{six_yard, penalty_area}` (per-90 uses US minutes). Teams: Opta `shots_inside_box`. **SvIB** = Opta saves inside the box (GK only; formerly labeled SiB). |
| Shot sides | `#insights-team-sides` uses Understat Y thirds (low=Right, mid=Center, high=Left) for shots for/against. Serving: `us_team_side_channels.json` (aggregates + per-shot `points` with shooter/assister). Table cells show `value (%)`; sort mode Value vs %. Dual pitch: vertical (attack ↑ / concede ↓), team dropdowns above each pitch, L/C/R band stats near centre (attack blue / defend red), six-yard boxes drawn, circle size = Understat xG. Centre spider (Opta): xG, CC, BCC, SoT, xG-A, CC-A, BC-A, SoT-A for Team A vs B; value grid under the chart; hover tip = Team A/B + Top 5 avg (by G in window) + League avg. ChartExport on table, spider, and pitches. Assister xA on a shot = that shot’s xG. |
| Finishing | Bubble fill = club colour. Per 90 (default on): X = Sh/90, bubble = xG/90; off: X = Sh, bubble = xG. Y = SoT% always. Axes auto-scale to cohort. |
| Fixture Proof | `#insights-fixture-proof`. Live PL table in GW window: Top 5 by G or xG; Bottom 5 by GC or xGC among the rest (disjoint). Chart metric npG+A/90 or npxG+xA/90. Top N by separate rank metric. Position multi-select. Optional sample filter: ≥45 mins/app and ≥30% of that team’s PL matches in the GW window. Dots: top green · rest open · bottom red; connector yellow. |
| GW Review | Top-level `#gw-review`. Season + GW filters. Four social cards (Snapshot, Attack, Defence, Points XI), each with ChartExport download. Snapshot KPI order: Goals → Team CS → 10+ pts Haul → Top haul → Best xGI (goals & team CS show Δ vs prior GW). Snapshot also pairs Points leaders \| compact Team of the Week pitch. Attack pairs (top 8): xGI\|Goals, CC\|BCC\|Assists, Over\|Under. Defence: DEF+GK\|DefCon (top 8). Points XI card keeps full pitch. PL-only; DGW rows summed. |
| Players table drawer | Clicking a name on Attackers / Defenders / GK opens a side drawer of that player’s gameweeks for the **currently visible** metric columns, plus Total and Per 90 footer rows. Points/CS are one figure per GW. |
| Metric controls | Metric-group chips are always visible; there is no redundant “More metrics” toggle. |
| Understat CSS | Scoped under `.us-shots`. Site-wide accent green (`#3ddc97`) lives in `web/styles.css`. |
| Refresh | `refresh.command` opens the menu: 1 dataset, 2 git push, 3 both. Dataset = FPL → Understat ingest → PL merge → FPL serving → Understat serving → SofaScore (non-blocking). If SofaScore lags FPL (403/stale cache), run `warm_sofascore.command` then refresh again. Publish is `git add -A` + commit + push so Netlify redeploys. Non-tty runs (launchd) still fall through to dataset only. |
| Runtime / cloud | Keep data refresh local on the personal Mac. Cloud compute is optional only for unattended refresh while the Mac is off; Netlify remains the third-party static-site host. |
| Attackers npxG | FPL-Core only. Prefer shot-joined `np_xg`; else `xG − 0.79 × penalties_scored` (`PENALTY_XG` in `build_serving.py`). Does not fix SPxG. |
| Understat Top / Bottom 10 | Rank **selected season + selected metric** (and Per 90). Against = bottom 10 by that metric **conceded**. Changing metric resets the preset unless “All teams”. |
| 45+ mins (Understat) | Uses FPL/Opta Premier League minutes from the merged player-match table. |
| Player drawer | Situation + last-action mixes are **that player’s shots**. Against (conceded) is team-only and hidden on a player drawer. |
| Understat player playing time | Player per-90 and average minutes use FPL/Opta PL minutes/appearances from the merged table; shot metrics remain Understat. |
| Treemap tooltip | Column grid. First row: matches + avg mins/90. No “% of shown teams”. Do not repeat the selected metric in the volume row. |
| Asset cache | Bump `?v=` on `understat-shots.js/css`, `dual-range.js`, `chart-export.js`, `us_shot_treemap.json`, `us_team_timing.json`, and `us_team_attack_speed.json` when serving shape or UI changes. |
| Range filters | GW and price use one two-thumb slider (both ends movable). Price max/min follow live `meta.prices` (0.5 steps). |
| `now_cost` | Already £m. Do not divide by 10. |
| FPL points | Authoritative on `player_gw`. `player_match` can repeat GW points on DGW rows (`is_dgw`). |
| UI rollback | Keep the last two dashboard commits. Ask before going further back. |

## Chronology

### 2026-12-19 — Player tip footer: last 5 × xGI / GI

**Choice:** Player tooltips on `#insights-player-performance`, `#insights-fpl-treemap`, and `#insights-finishing` append a wrapping column strip of the **last 5** appearances (latest left): opponent code over **GI(xGI)**. Shared helper `web/tip-recent-matches.js`.

**Why:** Quick glance at recent involvement without opening the drawer; grid reads faster than stacked lines.

**Where:** `web/tip-recent-matches.js`, `web/{player-performance,fpl-treemap,finishing}.js`, `web/styles.css`.

### 2026-12-19 — Attack Sides = attacking-third touches + value/% sort

**Choice:** Replace WhoScored Attack Sides (optamatchstatfeed type 2 full channels) with L/C/R counts from `matchCentreData` events: `isTouch` and **x≥66.7** (attacking third), Y thirds for side. Keep old type-2 as `attack_all` in raw. UI adds **Sort columns by Value / %**.

**Why:** Type 2 mixes middle + attack; user wants final-third channel share. Events already expose x/y per touch.

**Where:** `data/whoscored/raw/positional_2026-2027.json`, `pipeline/whoscored/{ingest_positional,chances_sides}.py`, `web/chances-sides.js`, `web/index.html`.

**Drawback:** Attacking-third scrape needs Live match HTML (heavier than type-2 feeds); must re-run when new GWs land.

### 2026-12-19 — WhoScored GW14–15 catch-up (chances-sides)

**Choice:** Browser-scraped 20 missing Dec PL matches (`optamatchstatfeed` types 2/6/7) into `data/whoscored/raw/positional_2026-2027.json` (150 matches) and rebuilt `web/data/ss_chances_sides.json` → `gw_meta` max **15**.

**Why:** `refresh.command` cannot warm WhoScored (Cloudflare); raw had stalled at GW13 while FPL/SofaScore reached GW15. User log showed SofaScore 403 → stale `finished=130` until `warm_sofascore.command`.

**Where:** `data/whoscored/raw/positional_2026-2027.json`, `pipeline/whoscored/{ingest_positional,chances_sides}.py`, `web/data/ss_chances_sides.json`.

**Drawback:** Next GWs still need a Cursor (or DevTools) scrape merge; double-click refresh alone only rebuilds from existing raw.

### 2026-12-19 — GW FDR rank metrics, tip ×, drawer freeze, refresh SS/WS

**Choice:** GW FDR attack/defence rank metrics selectable (G/xG, xGC/GC). Sticky tips get × + outside tap dismiss. Player/team drawers freeze GW+Opp and offer metric toggles. `refresh.sh` rebuilds SofaScore from cache (not live `--refresh` that 403-loops) and rebuilds WhoScored `ss_chances_sides` from raw when present.

**Why:** Tips stuck on touch; users wanted control of Firewire/Shield bands; drawers too wide; refresh “OK” left SofaScore/WhoScored stuck while FPL advanced.

**Where:** `web/gw-fdr.js`, `web/components.js`, `web/{player,team}-drawer.js`, `web/styles.css`, `scripts/refresh.sh`, docs.

**Drawback:** New WhoScored matches still need a browser scrape merge; SofaScore new GWs still need `warm_sofascore.command` when API 403s.

### 2026-12-05 — SofaScore warm helper for refresh

**Choice:** Ship double-click `scripts/warm_sofascore.command` + `warm_sofascore.py` (Playwright Chromium) so a non-technical user can unlock SofaScore’s Cloudflare edge, write `.cache/sofascore`, then re-run `refresh.command`. `refresh.sh` prints a reminder when ingest logs lag behind FPL.

**Why:** urllib 403 made SofaScore “refresh” silent-no-op; DevTools paste steps were too technical.

**Where:** `scripts/warm_sofascore.{py,command}`, `scripts/refresh.sh`, `docs/sofascore_pipeline.md`, `docs/dashboard_readme.md`, `requirements.txt` (+ playwright).

**Drawback:** First run may download Chromium; captcha still needs a human click in the opened window.

### 2026-12-05 — Concede by position: SofaScore zones

**Choice:** Page uses SofaScore shot grain (`ss_concede_by_pos.json`): multi-select zones 6-yard / penalty area / outside + SoT only. Shooter position still FPL via `player_map`. Replaces Opta `players_matches` aggregation for this page.

**Why:** Opta has no player-level box split; SofaScore `shot_zone` does (incl. six-yard).

**Where:** `pipeline/sofascore/concede_by_pos.py`, `pipeline/sofascore/serve.py`, `web/concede-by-pos.js`, docs.

**Drawback:** Depends on SofaScore ingest. `refresh.command` runs it, but urllib **403** often freezes cache (currently 2026-27 through ~GW12) until browser-warmed via `warm_sofascore.command`.

### 2026-12-05 — Concede by position: SoT filter; no Opta box split

**Choice:** Add **SoT only** toggle (aggregates Opta `SoT` + `xGOT`). Do not add inside/outside/6-yard multi-select on this page while staying Opta-only: those fields exist on team_match, not player_match, so they cannot split by shooter position without Understat/SofaScore shot grain.

**Why:** User asked for box + SoT filters without US/SS; SoT is available at player grain; box is not.

**Where:** `web/concede-by-pos.js`, `web/index.html`, docs. *(Superseded for data source by SofaScore zones entry above.)*

### 2026-12-05 — Concede by position (FPL Opta)

**Choice:** New Insights page `#insights-concede-by-pos`: shots and xG conceded by shooter’s FPL position (FWD/MID/DEF), with % of team total and sortable columns. Aggregates existing `players_matches.json` (defending team = shooter `opp`).

**Why:** Show which clubs concede more volume/threat from forwards vs midfielders vs defenders using data that `refresh.command` already rebuilds (FPL serving), not SofaScore.

**Where:** `web/concede-by-pos.js`, `web/{index,app,styles}.*`, docs.

### 2026-12-05 — Chances sides: backfill GW1–current (month walk)

**Choice:** WhoScored positional raw must include every finished PL match from GW1 through current. Discover match IDs by walking the Fixtures month picker (Aug → current); do not rely on the default Fixtures HTML (~60 recent/upcoming only). GW assignment uses SofaScore `match_map` with FPL `teams_gw` home rows to fill gaps (e.g. GW13 when SofaScore map lags).

**Why:** First scrape only captured the rolling fixtures window → serving `gw_meta` started at GW7. User needs GW1–current on `#insights-chances-sides`.

**Where:** `data/whoscored/raw/positional_2026-2027.json` (130 matches), `pipeline/whoscored/{ingest_positional,chances_sides}.py`, `serving/ss_chances_sides.json`, docs.

### 2026-12-01 — Chances sides: WhoScored feeds (fix vs site)

**Choice:** Replace SofaScore shot-derived Attack Sides / Shot Directions / Shot Zones with WhoScored `optamatchstatfeed` types 2 / 6 / 7. Serving schema v2 uses per-match `home`/`away` triads; UI aggregates `matches[]`. GW from SofaScore `match_map` home/away codes.

**Why:** SofaScore shot Y / goal-mouth ≠ WhoScored Attack Sides (touches) or attempt directions — GW12 EVE–LIV showed e.g. shot-proxy L/C/R vs official 36/24/40 and 38/29/34.

**Where:** `data/whoscored/raw/positional_2026-2027.json`, `data/whoscored/maps/team_map.csv`, `pipeline/whoscored/chances_sides.py`, `serving/ss_chances_sides.json`, `web/chances-sides.js`, docs.

**Drawback:** Cloudflare may require browser-warmed XHR for refresh; fixture discovery must walk months (see 2026-12-05).

### 2026-12-01 — Chances sides: for/against, league table, L/C/R directions

**Choice:** Page shows all-teams table first (counts + %), then pitch compare for two teams. Attack Sides / Shot Directions / Shot Zones each include for and conceded on one vertical pitch (blue ↑ / red ↓). Shot Directions collapsed to L/C/R. Serving adds opponent code `oc`.

**Why:** Match SofaScore-sides for/against pattern; fix broken arrows; enable quick league scanning.

**Where:** `pipeline/sofascore/chances_sides.py`, `serving/ss_chances_sides.json`, `web/chances-sides.js`, `web/{index,styles}.*`, docs. *(Superseded for metrics source by WhoScored entry above; layout retained.)*

### 2026-12-01 — Chances created sides page (Attack / Directions / Zones)

**Choice:** New Insights page `#insights-chances-sides` with dual-team pitches. Attack Sides from SofaScore shot Y thirds in the attacking two-thirds; Shot Directions from persisted `goalMouthLocation`; Shot Zones from existing `shot_zone`. GW + Home/Away filters. No WhoScored ingest.

**Why:** Deliver WhoScored-like positional compare without scraping WhoScored; honest shot-based Attack Sides proxy.

**Where:** `pipeline/sofascore/{normalize,chances_sides,serve}.py`, `serving/ss_chances_sides.json`, `web/chances-sides.js`, `web/{index,app,styles}.*`, docs. *(Metrics source superseded by WhoScored.)*

### 2026-11-30 — SofaScore sides unstuck through GW12 + WhoScored research note

**Choice:** Refresh `.cache/sofascore` events-index + GW11–12 shotmaps via browser-warmed XHR (urllib still 403), rebuild masters/serving so `#insights-sofascore-sides` reaches GW12. Client adds `X-Requested-With`; ingest warns when finished rounds lag FPL. WhoScored Attack Sides: no public API — scrape Live `matchCentreData` (or soccerdata / paid api.sh); derive L/C/R from touch Y in attacking areas; also useful: events, shotZones, ratings, formations.

**Why:** Stale 100-match index froze sides at GW10 while FPL was on GW12.

**Where:** `.cache/sofascore/`, `master/sofascore/`, `serving/ss_team_side_channels.json` (+ treemap/timing), `pipeline/sofascore/{client,ingest}.py`, `docs/sofascore_pipeline.md`.

### 2026-11-30 — Fixtures: history GW calibrate, drop external FDR, lively xG cards

**Choice:** Add History (calibrate) dual-range over finished GWs; serve contiguous-window fits on `fdr_grid.history` and rescore client-side. Remove `fixtures.fdr_external` / `fdr_url`. Next-GW cards use Opta model xG when present, with High xG / Tight / CS-lean / attack badges and coloured score pills.

**Why:** Recalibrate difficulty on recent form without leaving the page; external planner redundant; grey-on-grey cards hid goal/CS insight.

**Where:** `pipeline/fixture_difficulty.py`, `build_serving.py`, `web/fixtures-fdr.js`, `web/components.js`, `web/{index,app,styles,registry}.*`, docs.

### 2026-11-30 — Fixtures FDR: header sort, hide GW, vibrant colours

**Choice:** Drop sort dropdowns; click Team / Σ / GW headers to sort (toggle direction). × on a GW header hides that column; hidden GWs restore via chips. Restore saturated FDR palette. Centre Σ/GW headers over fixture cells.

**Why:** Faster sorting and column control without dull fills or misaligned headers.

**Where:** `web/fixtures-fdr.js`, `web/{index,styles}.*`, docs.

### 2026-11-30 — Fixtures FDR: GW filter, sort, muted colours

**Choice:** Serve all remaining assigned GWs; UI defaults to a 6-GW window with dual-range filter. Sort by overall mean FDR in the window, a selected GW, or team name. Soften FDR chip colours (lower-chroma rgba).

**Why:** Users need to narrow the horizon and rank teams by difficulty in that window without harsh fills.

**Where:** `web/fixtures-fdr.js`, `web/{index,styles}.*`, `pipeline/fixture_difficulty.py` (`default_gw_span`), serving, docs.

### 2026-11-30 — Rebuild dual-range as pointer-driven thumbs

**Choice:** Replace stacked native range inputs with a pointer-captured track + two button thumbs. Fill and thumbs share one value→pixel map; dragging uses the visible handle.

**Why:** Invisible native thumbs sat left of the painted handles, so clicking the visible end did nothing.

**Where:** `web/dual-range.js`, `web/styles.css`, `web/understat-shots.css`, cache bust, docs.

### 2026-11-30 — Fixtures page opponent-adjusted FDR grid

**Choice:** Revamp `#fixtures` into a team × next-6-GW difficulty grid. Fit Poisson log-link attack + defensive-vulnerability + venue intercepts on Opta `team_match` xG (two obs per match). Prior: previous completed PL season(s) league home/away xG as weighted venue pseudo-obs (weight 76). FDR = `round_half_up(clamp(5.5 + 4.5 × difficulty / ln(1.4), 1, 10))` with Combined from unrounded components. Serving key `fdr_grid` on `fixtures.json`.

**Why:** Replace external 1–5 ticker strength with a transparent, opponent-adjusted 1–10 scale tied to projected xG for/against.

**Where:** `pipeline/fixture_difficulty.py`, `build_serving.py`, `web/fixtures-fdr.js`, `web/{index,app,styles}.*`, `scripts/backtest_fixture_difficulty.py`, `tests/test_fixture_difficulty.py`, docs.

**Drawbacks / gaps:** Master Opta only has 2025-26 + 2026-27 (no 2024-25). Team-specific venue interactions not enabled (league venue only). Backtest MAE edge over simple blend is small but band direction checks pass.

### 2026-11-30 — Player comparison: 8 players + stable metric sections

**Choice:** Player filter allows 2–8 players. Table always renders one section band per group; new metrics join their existing Threat/Creativity/Defensive/Additional block. Drag/↑↓ reorder only within a section.

**Why:** Appended selections were opening duplicate section headers; users want up to eight players side by side.

**Where:** `web/player-comparison.js`, `web/index.html`, docs.

### 2026-11-30 — Dual-range thumb fix + SofaScore GW on all views

**Choice:** Dual-range paints custom thumbs/fill from one inset pixel map (native thumbs invisible, hit-test only). SofaScore explore GW slider applies to treemap / situation / against / timing via `shot_events` + `player_gw` in `ss_shot_treemap.json` (schema v2).

**Why:** End thumb sat mid-track while fill ran full width (native max/value desync). Users need the same GW window on every SofaScore visual.

**Where:** `web/dual-range.js`, `web/styles.css`, `web/understat-shots.css`, `pipeline/sofascore/shot_treemap.py`, `web/sofascore-shots.js`, serving JSON, docs.

**Drawbacks:** Treemap JSON ~5MB with event rows; match count in a GW window is distinct-GW approximate (not DGW-aware).

### 2026-11-30 — Player comparison: unlimited table metrics + max highlight

**Choice:** Table view allows any number of metrics; the 8-metric cap applies only to the spider. Each table row highlights the cell(s) with the maximum value (ties included).

**Why:** Users want wide table compares without being forced into the spider limit.

**Where:** `web/player-comparison.js`, `web/styles.css`, `web/index.html`, docs.

### 2026-11-30 — BCT_xg proxy, keyPass fix, player comparison UX

**Choice:** Add site chip `BCT_xg` = count of SofaScore shots with xG > 0.3 (tooltip discloses proxy). SofaScore normalize reads singular `keyPass` first (unused on site; similar to CC). Player comparison spider: axes ordered threat→creativity→defensive→additional with hover values; table supports drag/↑↓ metric reorder.

**Why:** SofaScore has no native BCT; xG>0.3 is an explicit proxy. Spider was hard to read without values and mixed groups; users want custom table metric order.

**Where:** `pipeline/sofascore/{normalize,player_metrics,dictionary}.py`, `build_serving.py`, `web/{registry,player-comparison,fpl-treemap,player-performance,team-performance,components,player-drawer,index,styles}.*`, serving JSON, docs.

**Drawbacks:** `BCT_xg` ≠ Understat BCT (different threshold/source); keyPass still not surfaced (kept for future, overlaps CC).

### 2026-11-30 — SofaScore replaces visible Understat chips; Player comparison

**Choice:** Player tables / treemap / performance / GW Review show SofaScore `BCC_sf`/`BCM_sf`/`SiB_sf` instead of Understat BCC/BCM/SiB. Understat-only metrics (incl. BCT/BCS, USxGC/USxGB) stay defined but hidden. Understat + Team shot sides pages marked Redacted. Metric tips append `Source: …`. New `#insights-player-comparison` (2–4 players, ≤8 metrics, table + spider).

**Why:** Understat feed is unavailable; SofaScore has created/missed/SiB only (no taken/scored).

**Where:** `web/registry.js`, `web/components.js`, `web/fpl-treemap.js`, `web/player-performance.js`, `web/team-performance.js`, `web/gw-review.js`, `web/player-comparison.js`, `web/index.html`, `web/app.js`, docs.

**Drawbacks:** BCT/BCS have no SofaScore replacement — omitted from comparison and hidden on tables. Definitions differ from Understat (never coalesced).

### 2026-11-18 — Remove table scroll-cue overlay

**Choice:** Drop `.table-scroll::after` right-edge fade; keep sticky identity column with a 1px edge instead of a soft shadow.

**Why:** The fade is fixed to the visible right edge of the scroller, so it looked like a random vertical band through metric columns (e.g. between TiB and BCT) on desktop and phone.

**Where:** `web/styles.css`.

### 2026-11-18 — Treemap extra metrics + Team performances

**Choice:** FPL treemap gains an Extra metrics multi-select for additional tile/tooltip lines. New Insights page `#insights-team-performance` mirrors Player performances with club rollups from player-match.

**Why:** Users wanted optional metrics beyond the fixed metric-group pair, and a team-level scatter with the same filter surface.

**Where:** `web/fpl-treemap.js`, `web/team-performance.js`, `web/index.html`, `web/app.js`, docs.

### 2026-11-18 — Mobile tables + fixed social exports

**Choice:** Keep comparison tables with horizontal scroll; sticky only the primary identity column; shorten Pos; denser padding and a right-edge scroll cue on phone. Filters go to a 2-column grid under ~860px. Social PNGs always compose from a fixed 1080-wide off-screen layout (GW Review `gwrev-export--phone`, GW FDR `gwfdr-fx-export`) with larger ChartExport header/footer and fixed scale 3 — never from the live phone viewport.

**Why:** Sticky player+team both at `left:0` overlapped on horizontal scroll. Phone media collapse during capture made pitch/splits jump and type tiny. Device DPR made laptop vs phone downloads differ.

**Where:** `web/components.js` (`stickyColumnKey`, `shortPos`), `web/styles.css`, `web/chart-export.js`, `web/gw-review.js`, `web/gw-fdr.js`, `web/index.html` / `web/app.js` cache busts.

**Drawbacks:** Horizontal scroll remains (cued). On-page preview can still look phone-narrow; the download is the canonical social frame.

### 2026-11-16 — Drop BCS_sf; City–Palace postponed listing is not a second map

**Choice:** Site SofaScore chips are `BCC_sf` / `BCM_sf` / `SiB_sf` only. No `BCT_sf` (lineups have created + missed; shots have no big-chance flag). SofaScore event `14024019` (Man City vs Palace, 21 Mar 2026) is the unplayed postponed listing; the played match is `15999228` on **13 May 2026 20:00 BST** (Premier League / CPFC / City), already mapped to `25-26-prem-manchester-city-vs-crystal-palace`. Unfinished SofaScore events are not queued as unmapped matches.

**Why:** `BCS_sf` was always null. Mapping the ghost event to the same FPL row would duplicate identity. 14 May was not the replay date.

**Where:** `web/registry.js`, `pipeline/sofascore/player_metrics.py`, `pipeline/sofascore/maps.py` (`is_result` skip), `docs/sofascore_pipeline.md`.

### 2026-11-16 — SofaScore worksheet suggestions accepted

**Choice:** Reviewed `player_mapping_worksheet.csv` suggestions are overrides (`player_code` = `suggested_player_code`). Exception: SofaScore **Wataru Endo** → FPL **Endo** (`cand2`), not Amara Nallo (same fuzzy score; Nallo already mapped). Auto-map also accepts a unique extra FPL surname (`David Raya` → `David Raya Martín`) and the same name tokens in any order (`Kaoru Mitoma` / `Mitoma Kaoru`).

**Why:** Compound Iberian/Brazilian names and Japanese name order sat below fuzzy 95 even when the club match was obvious.

**Where:** `data/sofascore/maps/player_overrides.csv`, `pipeline/sofascore/maps.py`.

**Drawbacks:** Extra-surname still requires uniqueness on that FPL club. Transfers mid-ingest still use the first SofaScore team_id.

### 2026-11-16 — SofaScore BCC_sf from lineups; keep unmapped players

**Choice:** Site `BCC_sf` / `BCM_sf` are SofaScore lineup totals joined on FPL `player_code` + `match_id`. Auto-map treats one `player_code` as unique even when FPL `players.csv` repeats across seasons. SofaScore treemap keeps unmapped shooters (SS name + lineup minutes). Manual map is `data/sofascore/review/player_mapping_worksheet.csv` (SofaScore / FPL / Understat ids); filled `player_code` becomes an override.

**Why:** Blank `*_sf` chips were missing identity maps (e.g. Saliba / Ødegaard counted twice in the FPL pool), not missing SofaScore stats. Dropping unmapped players from visuals hid real shot/chance data.

**Where:** `pipeline/sofascore/maps.py`, `player_metrics.py`, `shot_treemap.py`, `ingest.py`, `web/components.js` `SUM_FIELDS`, `build_sofascore.py --maps-only`, `docs/sofascore_pipeline.md`.

**Drawbacks:** Player-table chips still need a `player_code` (FPL grain). Until the worksheet is filled, those rows stay null while Insights → SofaScore still shows the player.

### 2026-11-16 — SofaScore parallel pipeline (Understat pages unchanged)

**Choice:** Separate unofficial `api.sofascore.com` ingest (PL 2025-2026 and 2026-2027), curated team/match/player maps, `serving/ss_*.json`, duplicate Insights pages, and optional `*_sf` player chips. Native SofaScore big chances. No last-action/tempo. Refresh is non-blocking after FPL serving.

**Why:** understat.com outages should not remove shot-explore while we keep the original Understat UI and numbers intact.

**Where:** `pipeline/sofascore/`, `build_sofascore.py`, `data/sofascore/maps/`, `web/sofascore-shots.js`, `web/sofascore-sides.js`, `#insights-sofascore`, `#insights-sofascore-sides`, `build_serving.py` left join, `scripts/refresh.sh`.

**Drawbacks:** Unofficial API can 403/rate-limit; unmapped player-table `*_sf` chips stay null until `player_code` is set (treemap no longer drops those shooters).

### 2026-11-17 — GW FDR single download + match title row

**Choice:** One Download for all fixtures again. Each card top row = Home vs Away, then Firewire/Frost/Shield tags beside it.

**Where:** `web/gw-fdr.js`, `web/index.html`, `web/styles.css`, docs.

### 2026-11-17 — GW FDR dual download buttons + badge export fix

**Choice:** Separate Download 1/2 and 2/2 buttons. Stop forcing export clone height (it stretched badge pills). Capture fixtures at 1080px with larger type/spider; badges are now non-stretching inline chips.

**Where:** `web/gw-fdr.js`, `web/chart-export.js`, `web/index.html`, `web/styles.css`.

### 2026-11-17 — GW Review export fills phone width

**Choice:** Stop contain-letterboxing 9:15 exports. Capture at 1080px with 2-col layout; composite width-fill; height ≥ 9:15 (grows if content is taller).

**Where:** `web/chart-export.js`, `web/gw-review.js`, `web/styles.css`.

### 2026-11-17 — GW FDR G-based tags + Last N slider

**Choice:** Tag attacks by goals (G), not xG. Last-7 checkbox → page-wide Last N slider (default = all finished); applies to season train, Pulse, and fixtures. Controls sit above the season outlook.

**Where:** `web/gw-fdr.js`, `web/index.html`, `web/styles.css`, docs.

### 2026-11-17 — GW FDR layout/Frost/download + GW Review 9:15

**Choice:** Fixture spider on left, metrics on right. Frost uses top-4 elite defence (Shield stays top-7). Fixture Download emits two equal-height half-GW images. GW Review exports only use 9:15 phone frame with stacked capture layout.

**Where:** `web/gw-fdr.js`, `web/gw-review.js`, `web/chart-export.js`, `web/styles.css`, docs.

### 2026-11-17 — GW FDR dual heats + top/bottom-3 marks

**Choice:** Replace cancelled `5+Fire−Shield` Pulse with Goal/CS/Frost heats scaled vs remaining GWs, plus a climate verdict. Fixture metric cells mark league top-3 (▲) / bottom-3 (▼) by per-match rate without extra columns.

**Why:** Fire≈Shield left the old score stuck near 5; dual heats keep both goal and CS signal readable. Extremes marks show strength vs league without clutter.

**Where:** `web/gw-fdr.js`, `web/styles.css`, docs.

### 2026-11-17 — GW FDR spider opposite axes

**Choice:** Fixture spiders place each attack metric directly opposite its -A twin (xG↔xG-A, SoT↔SoT-A, SiB↔SiB-A, BCC↔BCC-A).

**Where:** `web/gw-fdr.js`.

### 2026-11-17 — GW FDR pulse, spiders, stacked legend

**Choice:** FDR Pulse = `clamp(5 + Firewire − Shield, 0, 10)` with grey/green/red tones. Per-fixture spider. Season-outlook tag defs stacked vertically. Download on fixtures header exports the fixture list.

**Where:** `web/gw-fdr.js`, `web/index.html`, `web/styles.css`, docs.

### 2026-11-17 — GW FDR fixture Attack/Defence sections

**Choice:** Fixture metric grid uses one container with Attack | Defence (-A) band + tint (same columns as Teams). Keeps Firewire/Frost/Shield tags above.

**Where:** `web/gw-fdr.js`, `web/styles.css`, docs.

### 2026-11-17 — GW FDR Frost + slim fixtures + per-match

**Choice:** Add **Frost** (top-7 xG vs tight top-7 defence) on train bogies, tips, pulse meta, and fixture tags. Slim fixture cards to tags + metric grid only. Move `gw_fdr.controls` under the fixtures header; add Per match toggle (rates vs window totals).

**Why:** Frost flags low-scoring clashes of elite attack vs elite defence; left match block duplicated team labels already in the grid; per-match helps compare across windows.

**Where:** `web/gw-fdr.js`, `web/index.html`, `web/styles.css`, docs.

### 2026-11-17 — Teams Attack/Defence split + GW FDR page

**Choice:** Teams table groups Attack metrics left and Defence (-A) right with a section header band. New `#gw-fdr` page: season Firewire / Shield / FDR Pulse for all future GWs; GW picker + Last 7 toggle for fixture scored/conceded cards.

**Where:** `web/{registry,components,gw-fdr,app,index,styles}.*`, docs.

### 2026-11-02 — Understat refresh keeps stale index on DNS failure

**Choice:** League-index `--refresh` no longer deletes `matches.json` before a successful live pull. On connection/DNS errors, reuse `.bak`/cache or existing `master/understat/match`. PL merge falls back to existing roster master. `refresh.sh` continues FPL serving with a clear partial-refresh warning.

**Why:** `nodename nor servname` for understat.com wiped the 2025 index and failed PL merge even though FPL masters had updated.

**Where:** `pipeline/understat/ingest.py`, `pipeline/pl_merge/runner.py`, `scripts/refresh.sh`.

### 2026-10-30 — Site locked to Premier League only

**Choice:** Serving and UI are Premier League only. `teams_gw` and fixtures upcoming exclude cups/Europe; competition multi-selects removed; client aggregations hard-filter PL. Masters may still ingest other comps for offline use.

**Why:** Spider (and any direct `teams_gw` consumer) could mix cups into totals while Teams stayed PL — site-wide PL removes that class of bug.

**Where:** `build_serving.py`, `web/{app,components,team-drawer,team-sides}.js`, docs.

### 2026-10-30 — Spider PL-only Opta totals

**Choice:** Spider team totals (incl. xG-A) filter `teams_gw` to Premier League only, same as the Teams page default. Cups/Europe were previously included and inflated concede metrics (e.g. CHE).

**Where:** `web/team-sides.js`.

### 2026-10-30 — Spider tip + value grid

**Choice:** Spider values sit in a rows×columns grid under the chart (not SVG text). Hover tip on axis / vertices / table cells shows Team A, Team B, Top 5 avg (by goals in the GW window), and League avg. Axis scale uses max of the two teams plus those benchmarks.

**Where:** `web/{team-sides,styles,index}.*`, decision log.

### 2026-10-30 — Team-sides spider + SiB / SvIB

**Choice:** Pitch compare gains a centre dual-team spider (xG, CC, BCC, SoT, xGC, CC-A, BC-A, SoT-A from `teams_gw`), ChartExport for spider and pitches, and drawn six-yard boxes. Player **SiB** = Understat shots in box; GK saves-in-box renamed **SvIB**. Teams table adds Opta **SiB** / **SiB-A**.

**Why:** Side pitches alone do not compare volume profiles; Opta box shots exist only at team grain; player Opta has no shots-in-box so Understat zones fill the player gap without inventing Opta.

**Where:** `web/{team-sides,index,styles,registry,components,team-drawer,player-drawer,player-performance}.*`, `build_serving.py`, docs.

**Drawback:** Player SiB and team SiB share a label but different sources (US vs Opta). Spider normalises each axis to the max of the two selected teams (not league-wide).

### 2026-10-30 — Fill outfield GC from player_gw / team_goals_conceded

**Choice:** Opta match-layer `goals_conceded` is GK-only (source, not a serving bug). Serving now fills GC for outfield from FPL `player_gw.goals_conceded` (on-pitch) when the GW is a single match; on DGW uses per-match `team_goals_conceded`. xGC from `player_gw.expected_goals_conceded` (DGW: first match row only).

**Why:** Defenders/mids/forwards showed GC=0 on Defenders + Player performances despite FPL GW history having real concede figures.

**Where:** `build_serving.py`, rebuilt `web/data/players_matches.json`, docs. Player-performance reads serving `xGC` (no teams_gw proxy).

**Drawback:** DGW outfield GC is team goals against for that fixture, not a true on-pitch split of the GW total (no goal-event clock on the match layer).

### 2026-10-30 — Player performances GC/xGC, sort dir, kit bubbles, trend

**Choice:** Add GC and xGC to all metric selects; sort ascending/descending control; stack the page lede vertically; size bubbles from min–max of the on-chart pool; kit-colour fills via `TeamColors.teamKitFill` (distinct ARS/LIV/MUN reds); optional OLS trend line checkbox.

**Why:** Defence views need concede metrics; top-N bubbles looked flat when sized from a 0→max domain; club identity and above/below-trend reads needed.

**Where:** `web/{player-performance,team-colors,index,styles,chart-export}.{js,html,css}`, docs.

### 2026-10-27 — Snapshot embeds compact Team of the Week

**Choice:** Snapshot card pairs Points leaders with a compact pitch (formation visual only — same XI as the dedicated card). Full Team of the Week card remains for social download.

**Where:** `web/{gw-review.js,styles.css,index.html}`, docs.

### 2026-10-27 — GW Review paired leader tables

**Choice:** Attack restores Goals beside xGI; Chances | Assists; Over | Under. Defence keeps DEF+GK | DefCon. Each pair uses a bold vertical rule; every paired table shows top 8. Split tables fill their half-width.

**Where:** `web/{gw-review.js,styles.css,index.html}`, docs.

### 2026-10-27 — GW Review compact tables + pitch badges

**Choice:** GW Review tables use content-width layout (metrics pack beside the player column, spare space on the right). Tighter row padding. Pitch XI adds the same haul badges (⚽/🅰️/🛡️/🧱) under pts · ownership %.

**Where:** `web/{gw-review.js,styles.css,index.html}`, docs.

### 2026-10-27 — GW Review goals Δ + pitch ownership

**Choice:** Goals KPI meta stays “across the PL”; delta vs prior GW sits in the value as coloured `(▲+N)` / `(▼-N)`. Pitch XI shows `pts · selected_by_%` from `players_gw` (joined on `player_id` = match `pid`), not bonus.

**Where:** `web/gw-review.js`, docs.

### 2026-10-27 — GW Review snapshot KPI refresh

**Choice:** Top haul / best xGI show attribute badges (goals ⚽×N, assists 🅰️, CS 🛡️, DefCon pts 🧱). Goals KPI includes vs prior GW delta (green/red). Assists + CS-assets KPIs replaced by team clean-sheet count from `teams_gw.clean_sheet` (distinct teams). Hauls label = “10+ pts Haul”. Table Player header size matches player name.

**Where:** `web/{gw-review.js,styles.css,index.html}`, docs.

### 2026-10-27 — GW Review attack board + dynamic XI

**Choice:** Attack card: xGI full-width, then Chances created (CC + US BCC) left of Assists; Goals removed from this card. Bold rules between metric blocks. Team of the week picks the max-points valid formation (1 GK, DEF 3–5, MID 2–5, FWD 1–3, always 11) from that GW’s top scorers by position.

**Why:** Creation board fits the attack story better than goals next to xGI; XI should flex with who actually hauled.

**Where:** `web/{gw-review.js,styles.css,index.html}`, docs.

### 2026-10-27 — GW Review layout polish + pitch XI

**Choice:** Snapshot KPIs use a 3-column grid with separate label/value/meta nodes (fixes merged text). Points leaders show Bonus, not BPS. Team of the week on a pitch (no bench). Light emoji on section labels for social posts.

**Why:** Linear left-column cards wasted space and labels collided with values; pitch XI matches the playing-11 share format.

**Where:** `web/{gw-review.js,styles.css,index.html}`, docs.

### 2026-10-27 — GW Review social snapshot page

**Choice:** New shell nav page `#gw-review` for a single-GW FPL glimpse. Four downloadable cards: Snapshot (KPIs + points leaders), Attack (xGI/G/A + over/under), Defence (pts/CS/DefCon), Points XI (by pts). Built for X/Twitter via existing ChartExport caption + brand strip.

**Why:** Weekly posting needs ready-made, segmented images rather than one overloaded graphic. Ownership omitted until serving includes it.

**Where:** `web/{gw-review,app,index,styles}.{js,html,css}`, docs.

### 2026-10-27 — Fixture Proof GW + sample filter

**Choice:** GW dual-range (like other insights). Checkbox (default on): keep players with ≥45 mins per appearance and apps ≥30% of their team’s finished PL matches in the GW window.

**Where:** `web/{fixture-proof.js,index.html}`.

### 2026-10-27 — Fixture Proof rank metric + position multi-select

**Choice:** Position is multi-select (MID / ATT / DEF+GK). Top N selection uses a separate “Top N by” filter (default xG/90), independent of the chart display metric (npG+A or npxG+xA /90).

**Where:** `web/{fixture-proof,index,styles}.{js,html,css}`.

### 2026-10-27 — Fixture Proof insight page

**Choice:** New Insights page comparing each player’s selected per-90 metric vs current-season top 5 / rest / bottom 5 opponents. Top 5 ranked by G or xG; bottom 5 by GC or xGC among remaining clubs. npG = G − PenG. Dumbbell: green / open / red dots, yellow connector. Top N by overall rate with exclude + pin.

**Where:** `web/{fixture-proof,app,index,styles}.{js,html,css}`, `docs/{decision_log,dashboard_readme}.md`.

### 2026-10-22 — Finishing Per 90 checkbox

**Choice:** Finishing gains a Per 90 filter (default on). On: X = Sh/90, bubble = xG/90. Off: X = Sh, bubble = xG. SoT% unchanged.

**Where:** `web/{finishing.js,index.html}`.

### 2026-10-22 — Pitch tip shooter/assist + finishing xG/90 bubble

**Choice:** Pitch tip shows shooter + xG and assister + xA (xA = shot xG when assisted) in a 2-col grid. Finishing bubble size = xG/90; tip adds G/xG in a 2-col grid.

**Where:** `pipeline/understat/side_channels.py`, `web/{finishing,team-sides,styles}.{js,css}`, serving `us_team_side_channels.json`.

### 2026-10-22 — Finishing autoscale + pitch label colours

**Choice:** Finishing scatter axes auto-scale to the filtered cohort (padded extent, not fixed 0–floor). Pitch compare stats sit near midfield; attack labels/circles blue, defend red.

**Where:** `web/{finishing,team-sides}.js`.

### 2026-10-22 — Team sides vertical pitch + value/% sort

**Choice:** Rotate pitch compare to vertical (attack ↑, concede ↓); place each team dropdown above its pitch; show `value (%)` on L/C/R bands (attack gold / concede red). Table cells show value (%); “Sort columns by” toggles value vs % for L/C/R headers.

**Where:** `web/{team-sides,index,styles}.{js,html,css}`, `docs/decision_log.md`.

### 2026-10-21 — Team sides pitch compare + finishing label/tooltip polish

**Choice:** Extend `us_team_side_channels.json` with per-shot `points` for pitch viz. Team sides table sorts on L/C/R and L-A/C-A/R-A click. Dual pitch UI under the table (two team dropdowns): green pitch with goals, L/C/R bands, attack (gold) at right / concede (red) at left, circle size by xG or equal. Finishing keeps club colours (documented in status); collision-aware short labels + cursor-following tooltip.

**Why:** User asked for sortable side columns, visual pitch compare, and readable finishing labels/tooltip; xGOT unavailable on Understat shots so size filter is xG/equal.

**Where:** `pipeline/understat/side_channels.py`, `web/{team-sides,finishing,index,styles}.{js,html,css}`, `docs/dashboard_readme.md`.

**Drawbacks:** Pitch size cannot offer true xGOT; against points duplicate each shot under the defending team.

### 2026-10-21 — Home hub, team -A metrics, finishing + shot sides

**Choice:** Move Match / Player / Team insight boards onto Home; remove those Insights nav links. Fix empty boards when persisted GW/filters don’t match the season. Teams table adds for/against metrics with `-A` suffix + GW drawer (opponent). Player drawer shows opponent. FPL treemap gains Per 90 + 45+ mins. New Insights: Finishing (SoT% vs Sh/90) and Team shot sides (L/C/R for & against). Chances-created side zones deferred pending coordinate proxy confirmation.

**Where:** `web/{index,app,components,registry,player-drawer,team-drawer,fpl-treemap,finishing,team-sides}.js`, `build_serving.py`, `pipeline/understat/{zones,side_channels,serve}.py`.

### 2026-10-15 — Brand mark: mint mic + pulse (option A)

**Choice:** Replace the green center dot with a cartoon vintage broadcast mic (mint fill, dark outlines, grille, U-yoke, base). Keep the teal ring and white ECG pulse (pulse draws behind the mic). Use that mark everywhere: sidebar SVG, chart PNG footer, favicon, and `web/assets/fpl-pulse-logo.png`.

**Why:** User locked concept A from the logo options (mic from stadium-mic refs, doodle style, brand green retained).

**Where:** `web/index.html`, `web/styles.css`, `web/chart-export.js`, `web/assets/fpl-pulse-mark.svg`, `web/assets/fpl-pulse-logo.png`.

### 2026-10-15 — Chart download caption header

**Choice:** PNG downloads for Understat, FPL treemap, and Player performances get a compact top banner: plain-English title, small metric glossary (`G = Goals · …`), and short filter meta (season / GW). Footer brand strip unchanged.

**Why:** Shared images need a quick read of what the chart shows without opening the site.

**Where:** `web/chart-export.js`, caption builders in `web/{fpl-treemap,player-performance,understat-shots}.js`.

### 2026-10-15 — Insight chart PNG download with brand strip

**Choice:** Add a small “Download chart” control under Understat, FPL treemap, and Player performances. Export is PNG of the visible chart plus a short footer stripe: pulse mark, “FPL PULSE TALK”, X mark, `@fpl_pulse_talk`.

**Where:** `web/chart-export.js`, page hosts in `web/index.html` / `understat-shots.html`, bind in the three chart scripts.

### 2026-10-15 — Dual-thumb GW/price ranges + dynamic cost ceiling

**Choice:** Replace paired From/To range inputs with one two-thumb slider (both ends movable) for GW and price filters site-wide. Price bounds come from live `meta.prices` (0.5 steps); migrate the old £15.0 hard max so Haaland (£15.6) stays visible.

**Where:** `web/dual-range.js`, `web/components.js`, `web/understat-shots.js`, `web/fpl-treemap.js`, `web/player-performance.js`, `web/styles.css`, `web/index.html`.

### 2026-10-15 — Understat BCS / BCM split + player performance axes

**Choice:** Split taken big chances into **BCS** (goal) and **BCM** (non-goal). Site `BCM` is now Understat-derived; Opta `big_chances_missed` serves as `BCM_opta` only. Add BCC/BCT/BCS/BCM to Player performances X/Y/bubble (and sort list). Treemap Big chances group shows BCT · BCS · BCM.

**Why:** Conversion of the same xG>0.27 chances needs scored vs missed, not only taken.

**Where:** `pipeline/pl_merge/merge.py`, `build_serving.py`, `web/registry.js`, `web/player-performance.js`, `web/fpl-treemap.js`.

### 2026-10-15 — Understat BCC / BCT + treemap sort on tiles

**Choice:** Derive match-level big chances from Understat shots (`xg > 0.27`): BCT for the shooter, BCC for `player_assisted`. Join onto `pl_merge/player_match`. Expose as `BCC` / `BCT` on Attackers / Defenders / GK (Creativity / Threat). FPL treemap adds Big chances metric group, BCC/BCT in every Size / sort list, and prints the selected sort metric on tiles.

**Why:** FPL publishes BCM but not player-level big chances created; Understat shot xG is the available definition. Tiles previously hid non-primary sort metrics (e.g. SoT).

**Where:** `pipeline/pl_merge/merge.py`, `build_serving.py`, `web/registry.js`, `web/components.js`, `web/fpl-treemap.js`, `web/index.html`.

**Drawbacks:** Assister id is name-matched within season; unmapped names drop BCC. Threshold is locked at 0.27 (strict >).

### 2026-10-13 — Player performances free axes

**Choice:** Drop Attack / Defence / Finishing tabs. User picks X, Y, bubble size and sort metric from a shared list (G, xG, A, xA, GI, xGI, DC, CS, xGOT, CC, npxG, Sh, SoT, TiB); top-N includes 10 and 15; typeable multi-exclude; axes auto-scale independently. Tooltip shows short names for the four selected metrics plus apps / mins / mins/app. Lede lists Goal threat / Creativity / Defence combinations.

**Why:** Pre-set scatters were too narrow; free axes cover threat, creativity and defence on one page.

**Where:** `web/player-performance.js`, `web/index.html`, `web/styles.css`.

**Drawbacks:** No parity line (axes are independent). Bubble size stays on raw totals under Per 90.

### 2026-09-30 — Player GW drawer, performance tabs, pulse mark

**Choice:** Player names on Attackers / Defenders / GK open a drawer of gameweek rows for the visible metrics, with Total and Per 90 at the foot. Player performances splits into Attack / Defence / Finishing. Sidebar logo is replaced by a beating pulse.

**Why:** GW detail belongs on the player row, not a separate page. Defence and finishing need their own scatters without cloning the filter bar. The pulse is the brand mark.

**Where:** `web/player-drawer.js`, `web/components.js`, `web/player-performance.js`, `web/index.html`, `web/styles.css`.

### 2026-09-20 — Position filters on both FPL insight charts

**Choice:** Add All / MID / ATT / DEF + GK filters to the FPL treemap and Player performances. DEF deliberately includes goalkeepers.

**Why:** The same metric has a different interpretation and useful comparison set by position; combining GK with DEF preserves a compact three-role filter.

**Where:** `web/index.html`, `web/fpl-treemap.js`, `web/player-performance.js`.

**Drawbacks:** On attacking metrics, DEF + GK can contain fewer than the requested number because players with both actual and expected values at zero are excluded.

### 2026-09-20 — Refresh menu restored on the Finder button

**Choice:** `refresh.command` runs `refresh.sh` with no flags again, so double-clicking shows the 1 dataset / 2 git push / 3 both menu. This reverses the 2026-09-15 prompt-free choice. Publish keeps `git add -A`.

**Why:** Publishing to Netlify is part of the routine, and reaching it only through Terminal was the wrong trade. One button that asks beats two buttons or a silent push.

**Where:** `scripts/refresh.command`, `scripts/refresh.sh` (unchanged; already handled all three modes).

**Drawbacks:** The refresh button is no longer one click — it always asks first. `git add -A` on publish commits every uncommitted change in the folder, including in-progress code edits; the commit-message prompt is the only gate.

### 2026-09-20 — Player performances top-N and volume tooltip

**Choice:** Default the scatter to the top 20 by the actual measure, with a Players filter for 30 and 40. Always show SoT and CC in the tooltip, independent of which metric sizes the bubble.

**Why:** Fifteen was too tight once bubbles and names were in play; 20 is readable, 30/40 are opt-in. Volume belongs in the hover even when it is not the bubble measure.

**Where:** `web/player-performance.js`, `web/index.html`.

**Drawbacks:** Top 40 still crowds names; hover remains the reliable read for overlapping labels.

### 2026-09-20 — Nav indentation and scatter bubbles

**Choice:** Indent `.nav-kids` behind a left guide rule so Players and Insights children read as sub-pages. Drop CC vs xA from Player performances. Size each bubble by volume — `SoT` on goals, `CC` on assists — using a sqrt scale so area, not radius, carries the value, and keep bubbles on raw totals even under Per 90. Keep both axes on one zero-based scale.

**Why:** The flat nav gave no visual hierarchy. CC vs xA compared a raw count against an assist-weighted model, which made the parity line meaningless. Volume bubbles say whether an overperformer is doing it on high or low chance volume. Axes fitted to their own range were tried and rejected: starting away from zero made the plot hard to read.

**Where:** `web/styles.css`, `web/player-performance.js`, `web/index.html`.

**Drawbacks:** A zero-based shared scale still crowds tight clusters — per-90 assists bunch near the origin because xA per 90 is small. Bubbles staying on totals under Per 90 mixes a rate position with a volume size, which the status line spells out.

### 2026-09-19 — Player performances scatter and a serve launcher

**Choice:** Add `#insights-player-performance`: an FPL-Core actual-vs-expected scatter with a metric dropdown (G vs xG, A vs xA, CC vs xA), season and GW range, Per 90 and 45+ mins-per-appearance checkboxes, capped at the top 15 by the actual measure. Add `scripts/serve.command` so the local preview can be started without a terminal.

**Why:** Over/under performance is the question the scatter answers directly, and the top-15 cap plus the minutes filter keep it readable — without the filter, per-90 leaderboards fill with cameo appearances. The launcher exists because the preview server only lives as long as the shell that started it.

**Where:** `web/player-performance.js`, `web/index.html`, `web/app.js`, `web/styles.css`, `scripts/serve.command`.

**Drawbacks:** CC vs xA compares chance volume with an assist-weighted model, so the parity line is a reference rather than a like-for-like benchmark. The top-15 cap hides the long tail, and label anti-overlap is greedy, so dense clusters can still push a name off its ideal slot.

### 2026-09-19 — FPL treemap is one nested map, not a card grid

**Choice:** Render the FPL treemap as a single nested treemap in one SVG, matching `#insights-understat`: clubs are leaves of an outer treemap sized by their total of the Size / sort measure, and each club's players are laid out by a second treemap inside that block under a 42px header band.

**Why:** The CSS grid of fixed-height club cards gave every team identical area regardless of output, so the page read as equal boxes rather than a treemap.

**Where:** `web/fpl-treemap.js` (`drawTreemap`, `drawTile`), `web/index.html` (`#fpl-map-chart`), `web/styles.css`.

**Drawbacks:** Club blocks must share one fixed-height canvas (`min(74vh, 860px)`), so All teams squeezes smaller clubs and drops some tile labels; the card grid could scroll instead.

### 2026-09-19 — FPL Goals treemap labels

**Choice:** Goals tiles and team headers show only G and xG. SoT and npxG remain available in Size / sort and in the tooltip.

**Why:** Four numbers crowded the tiles and headers; G vs xG is the comparison that belongs on the map.

**Where:** `web/fpl-treemap.js`, `web/index.html`.

**Drawbacks:** SoT and npxG are no longer visible without hovering.

### 2026-09-19 — FPL treemap sort and team controls

**Choice:** Add Top 10, All teams, and individual team pills. Add a dynamic Size / sort selector limited to the active metric group. Goals exposes G, SoT, xG, and npxG; the other groups expose their two displayed measures. Use medium-bold player names.

**Why:** Users need to control both the clubs shown and which related measure determines tile area/ranking without switching the metric context.

**Where:** `web/index.html`, `web/fpl-treemap.js`, `web/styles.css`.

**Drawbacks:** Team ranking changes when Size / sort changes, and cards remain capped at six positive players so labels stay readable.

### 2026-09-19 — DefCon derivation and shared treemap palette

**Choice:** Derive `defcon` from components when upstream leaves match-level `defensive_contributions` blank: 0 for goalkeepers, clearances + blocks + interceptions + tackles for defenders, plus recoveries for MID/FWD, with `tackles` falling back to `tackles_won`. Move the club pastel palette into `web/team-colors.js` so both treemaps use identical colours.

**Why:** FPL-Core stopped populating per-match `defensive_contributions` in 2026-27 (the column exists but is empty), so DC was blank on the site for the current season. The derivation matches FPL's own gameweek `defensive_contribution` exactly for all 1,236 played 2026-27 player-gameweeks, and reaches 99.4% exact agreement in 2025-26.

**Where:** `_defcon_expr` in `build_serving.py`, `web/team-colors.js`, `web/fpl-treemap.js`, `web/understat-shots.js`.

**Drawbacks:** DC now mixes a reported and a derived measure across seasons. Rows with no defensive components at all stay null rather than 0, so matches with missing upstream stats are excluded rather than counted as zero.

### 2026-09-19 — FPL metric precedence, branding, and FPL treemap

**Choice:** Prefer FPL-Core whenever a player metric overlaps Understat. Keep only Understat-only xGChain/xGBuildup in player table extras. Add a separate team-grouped FPL treemap with primary/secondary pairs G/SoT, A/CC, xGI/xG, and DC/CS; no Understat drawer. Remove the More metrics gate and show group chips directly. Add the supplied logo and X profile link.

**Why:** One visible value per common metric keeps site comparisons consistent; source-specific Understat concepts remain available without duplicating xG/minutes. The FPL treemap gives a source-consistent visual counterpart to Understat analysis.

**Where:** `web/{index,styles,app,components,registry,fpl-treemap}.js`, `web/assets/fpl-pulse-logo.png`.

**Drawbacks:** Player tables no longer expose side-by-side provider comparisons for overlapping metrics, though both remain in merged parquet/serving JSON. Treemaps show the top six positive players per team so labels remain readable.

### 2026-09-19 — Site switched to the Premier League merge

**Choice:** Player pages now read `master/pl_merge/player_match`; Understat player serving resolves curated FPL `player_code` / names and uses FPL/Opta PL minutes. Understat roster metrics remain separately labeled `US …` / `us_*`, with US per-90 values divided by `us_minutes`. Team and fixture dimensions remain FPL-owned.

**Why:** One reusable player-match connection gives the site stable identities and both providers’ measures without pretending their models or minutes are interchangeable.

**Where:** `build_serving.py`, `pipeline/understat/{serve,shot_treemap}.py`, `web/{registry,components}.js`, serving JSON.

**Refresh:** Finder `scripts/refresh.command` now runs FPL → Understat → PL merge/roster → FPL and Understat serving automatically. Local execution is the default; cloud is optional.

**Drawbacks:** The merged player feed is Premier League only, so cup/European competition choices disappear from player pages. Both providers’ similarly named measures remain visible and must be selected deliberately.

### 2026-09-19 — Premier League FPL × Understat merge (off-site)

**Choice:** Build reusable PL identity maps and a player-match merge in a separate folder. Ingest Understat match roster. Match join = date + home/away `team_code` (±1 day unique fallback). Player join = `player_id` → `player_code` with unique exact / last+initial / fuzzy ≥ 95 on the same club; review the rest. FPL minutes/xG stay FPL; Understat metrics are `us_*`. Live site unchanged.

**Why:** One PL table for future site work without silently mixing models or GW labels. Roster is required for player-match grain (shots miss non-shooters). Transfer-window re-run is maps + overrides, not a new matcher.

**Where:** `pipeline/pl_merge/`, `build_pl_merge.py`, `data/pl_merge/`, `master/pl_merge/player_match/`, `master/understat/roster/`, `docs/pl_merge.md`.

**Drawbacks:** First roster ingest is per finished EPL match. Name collisions and timezone date splits need a human review CSV. Two xG/minutes series remain on the row by design.

### 2026-09-07 — Attack tempo ribbons

**Choice:** Ship Understat `attackSpeed` as Attack tempo ribbons (Fast → Standard → Normal → Slow) under Insights → Understat. Same metrics as timing. Season-only (no GW slider) — not on shot rows. Serving: `us_team_attack_speed.json`.

**Why:** Best public lever for transition vs build-up style; GW grain does not exist in the Understat API.

**Where:** `pipeline/understat/team_attack_speed.py`, `web/understat-shots.{js,css,html}`, `web/index.html`.

### 2026-09-07 — Timing GW slider + shot grain

**Choice:** Match timing is rebuilt from Understat **shots** (minute bins) joined to FPL Premier League `team_match` gameweeks. UI From/To dual slider filters GW range; shares recompute for the window. Removed column-peak (cyan) marks — sort by bucket instead. Season `team_context_season` timing remains in master but is not the serving source for this view.

**Why:** Season context has no GW filter; shot minutes do. Dual slider matches Attackers/Teams.

**Where:** `pipeline/understat/team_timing.py`, `serving/us_team_timing.json`, `web/understat-shots.{js,css,html}`, `web/index.html`.

### 2026-09-07 — Match timing fill + column peaks

**Choice:** Timing cell fill encodes **deviation from uniform** (~16.7%/bucket), not raw share. Gold = peak interval by share (row). Sky-blue outline = peak team by absolute value (column). Sort by season total or any clock bucket (dropdown + clickable headers).

**Why:** Full-season shares cluster near 1/6 so share-as-fill looked flat. Diverging fill shows front-/back-loading; separate colours keep row vs column peaks readable.

**Where:** `web/understat-shots.js`, `web/understat-shots.css`, sort options in `web/index.html` / `web/understat-shots.html`.

### 2026-09-07 — Match timing (clock ribbons)

**Choice:** Ship Understat `context_family=timing` as match-clock ribbons under Insights → Understat → Match timing. Metric filter uses short labels G / xG / Sh / ShC / GC / xGC. Cell fill = share of that team’s season total; label shows absolute value + %. League row averages shares across shown teams. Serving: `us_team_timing.json`.

**Why:** Timing is already in master but was not on the site; a true 90-minute axis beats a generic heatmap for “when it happens.”

**Where:** `pipeline/understat/team_timing.py`, `pipeline/understat/serve.py`, `web/understat-shots.{html,css,js}`, `web/index.html`, `serving/us_team_timing.json`.

### 2026-09-05 — Player drawer mixes + readable tooltip

**Choice:** Ship per-player `by_situation` / `by_last_action_group` in `us_shot_treemap.json`. The drawer and tooltip resolve the player from serving data (id, then name), not the slim treemap leaf. Tooltip is a labeled column grid; cache-bust JSON (`?v=10`).

**Why:** Clicking a player showed the team mix (or empty mixes after the JS switch) and blank matches, because player splits were missing or the browser kept an old JSON.

**Where:** `pipeline/understat/shot_treemap.py`, `web/understat-shots.js`, `web/understat-shots.css`.

### 2026-09-04 — Understat explore in Insights

**Choice:** Wire Understat into `#insights-understat` like Players / Matches / Teams. Scope Understat CSS. Raise Insights submenu `max-height` so Understat is not hidden under Collapse. Vendor D3. Run Understat on the same Mon/Thu refresh as FPL.

**Why:** One site, two sources; Understat styles must not leak. Nav must show every Insights link.

**Where:** `web/index.html`, `web/app.js`, `web/styles.css`, `scripts/refresh.sh`, `web/vendor/d3.min.js`.

### 2026-09-04 — Attackers npxG fallback (FPL-Core)

**Choice:** If shot `np_xg` is null and match `xG` exists, serving uses `xG − 0.79 × penalties_scored`. Shot-joined rows stay as-is.

**Why:** Many 2026–27 FPL-Core shots have a blank `player_id`, so the shot join misses (e.g. B.Fernandes GW2). User accepted a typical penalty xG of 0.79.

**Drawbacks:** 0.79 is typical, not the actual penalty xG. Missed pens with a blank shot id can inflate npxG. SPxG is unchanged.

**Where:** `build_serving.py` (`PENALTY_XG`), Attackers column `npxG` in `web/registry.js`.

### 2026-09-04 — Understat ranking, 45+ mins, treemap type

**Choice:** Top/Bottom 10 follow the selected metric (Against = conceded). 45+ mins uses Understat minutes only. Team treemap labels bold; player labels Helvetica Neue / weight 500.

**Where:** `web/understat-shots.js`, `web/understat-shots.css`.

### 2026-08 — Site + FPL-Core pipeline (already shipped)

**Choice:** Static Netlify site (`web/`). Masters from public `olbauday/FPL-Core-Insights`. Ingest every competition; filter in the UI. Serving JSON copied to `web/data/`. Presentation edits do not rebuild Parquet.

**Where:** `build.py`, `build_serving.py`, `web/`, `docs/data_dictionary.md`.
