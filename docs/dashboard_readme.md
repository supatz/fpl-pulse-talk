# FPL Pulse Talk — dashboard

Static multi-file site. Presentation lives in `web/`. Data lives in `serving/*.json` (copied to `web/data/` for deploy).

**Decisions:** [`decision_log.md`](./decision_log.md).

## Datasets on the site

| Pages | JSON | Source |
|---|---|---|
| Home, Fixtures, Teams | `fixtures.json`, `teams_gw.json`, `meta.json`, … | FPL-Core (Premier League only on site) |
| Attackers, Defenders, GK, Insights Players / Matches | `players_matches.json` | PL merge: FPL-Core metrics plus Understat-only xGChain/xGBuildup |
| Insights → FPL treemap (`#insights-fpl-treemap`), Player performances (`#insights-player-performance`) | `players_matches.json` | FPL-Core player-match only |
| Insights → Understat (`#insights-understat`) | `us_shot_treemap.json`, `us_team_situation.json`, `us_player_situation.json` | Understat metrics with FPL team/player identity |
| Insights → SofaScore (`#insights-sofascore`, `#insights-sofascore-sides`) | `ss_shot_treemap.json`, `ss_team_timing.json`, `ss_team_side_channels.json` | SofaScore only; never coalesced with Understat. Unmapped shooters stay on the treemap. Player chips `BCC_sf`/`BCM_sf` need `data/sofascore/review/player_mapping_worksheet.csv`. |

When the same metric exists in both providers, the site displays FPL-Core. Duplicate US minutes/xG/xA/npxG/shots/key passes remain in parquet/JSON for audit but are hidden. Understat-only xGChain/xGBuildup stay available.

## Local

```bash
.venv/bin/python build_pl_merge.py              # maps + merged PL player-match
.venv/bin/python build_serving.py               # merged player table → JSON
.venv/bin/python build_understat.py --serving-only
.venv/bin/python build_sofascore.py --serving-only
.venv/bin/python serve.py                      # http://127.0.0.1:8765/
.venv/bin/python serve.py --port 8770          # any other port
```

Or double-click `scripts/serve.command` (optional port argument); it keeps serving until the Terminal window is closed. The server has no persistent port setting — without `--port` it always comes back on 8765.

To refresh data and put it live, double-click `scripts/refresh.command` and choose 3 (refresh, then commit and push for Netlify). Choose 1 for data only, 2 to publish without refreshing.

**SofaScore stuck on an old GW?** SofaScore’s website often blocks the automatic download (HTTP 403), so refresh keeps last week’s cache. Fix: double-click `scripts/warm_sofascore.command` first (solve any captcha in the Chrome window that opens, wait for DONE), then run `refresh.command` again.

**Chances-sides stuck?** `#insights-chances-sides` is WhoScored (also Cloudflare-blocked). Refresh only rebuilds from `data/whoscored/raw/` — new GWs need a Cursor browser scrape + merge, then refresh.

Do **not** open `web/index.html` via `file://` — `fetch` of JSON is blocked in most browsers.

Hard-refresh after serving-shape changes. Understat JS/CSS/JSON use `?v=` cache busts (`web/index.html`, `DATA_URL` in `web/understat-shots.js`).

## Pages

| Route | Notes |
|---|---|
| `#home` | Jumps into the rest of the site |
| `#fixtures` | Team × GW FDR grid: Upcoming + History (calibrate) GW sliders, header sort (Σ / GW / Team), hide/restore GW columns. Attacking / Defensive / Combined (1–10). Opta `fixtures.fdr_grid`. Coloured next-GW predicted-xG cards. |
| `#attackers` / `#defenders` / `#gk` | Merged PL player-match. Click a player name for a gameweek drawer of the visible metrics (Total + Per 90). Metric-group buttons stay visible; Understat-only adds xGChain/xGBuildup. Sticky player column + horizontal scroll; Pos as FWD/MID/DEF/GK; filters 2-up under ~860px. |
| `#teams` | FPL-Core team-match. Attack \| Defence (-A) section band; sticky team column + horizontal scroll; click team → GW drawer. |
| `#insights-players` / `#insights-matches` | Merged player-match; `#insights-teams` remains FPL team-match |
| `#insights-understat` | Player treemap + situation / last-action / against. Player drawer = that player’s shot mix; Against is team-only |
| `#insights-sofascore` | SofaScore treemap + situation / against (situation) / match timing. GW slider on all views (`shot_events`). No last-action or tempo. |
| `#insights-sofascore-sides` | SofaScore L/C/R table + dual pitch; Opta spider unchanged. |
| `#insights-chances-sides` | League table + dual-team pitches. WhoScored Attack Sides = **attacking-third** touches (L/C/R) / Shot Directions / Shot Zones — for + conceded. Sort by value or %. GW1–current. Home/Away. `ss_chances_sides.json` (schema v2 `matches`). |
| `#insights-concede-by-pos` | SofaScore shots/xG conceded by FPL shooter position (FWD/MID/DEF); zone multi-select (6-yard / in box / outside) + SoT. `ss_concede_by_pos.json`. |
| `#gw-fdr` | Season outlook train + fixture cards. Rank bands use selectable **G/xG** (attack) and **xGC/GC** (defence). Tips dismiss with ×. |
| `#home` | Match Insights, Player Insights, and Team Insights boards (moved from former Insights nav pages) |
| `#insights-fpl-treemap` | Nested player treemap. Big chances / extra metrics use SofaScore `BCC_sf`/`BCM_sf`/`SiB_sf`. Top six positive players per team. |
| `#insights-player-performance` | Free X / Y / bubble / sort; SofaScore SiB/BCC/BCM chips (Understat chips hidden). |
| `#insights-team-performance` | Same scatter controls as Player performances; club rollup from player-match. |
| `#insights-player-comparison` | 2–8 players, GW + venue + per 90; table (any # metrics in stable Threat/Creativity/Defensive/Additional bands, reorder within section, max highlighted) + spider (≤8 metrics, group-adjacent axes, hover values). Includes `BCT_xg`. |
| `#insights-understat` / `#insights-team-sides` | **Redacted** (Understat-only). Prefer SofaScore pages. |
| `#insights-finishing` | SoT% vs shots/90 scatter (top N by total shots). Bubble = xG/90, colour = club; 2-col tooltip (incl. G/xG). |
| `#insights-team-sides` | Table cells `value (%)`; sort by value or %. Dual vertical pitches (attack ↑ / concede ↓) with dropdowns above each, L/C/R band stats, six-yard boxes, circles sized by xG; centre Opta spider (xG/CC/BCC/SoT/xG-A/CC-A/BC-A/SoT-A) with ChartExport on table, spider, and pitches. Data: `us_team_side_channels.json` + `teams_gw.json`. |
| `#gw-fdr` | Future GW outlook. Firewire/Frost/Shield by G vs xGC. Page-wide Last N slider. FDR Pulse heats + verdict. Fixtures: Home vs Away + tags, spider left · metrics right; one Download for all fixtures. |
| `#insights-fixture-proof` | Dumbbell: npG+A/90 or npxG+xA/90 vs live-season top 5 · rest · bottom 5. Top N by separate rank metric (xG/xGI/…). Position multi-select; exclude/add players. |
| `#gw-review` | Single-GW FPL social snapshot (Snapshot / Attack / Defence / Points XI). Downloads are fixed 1080-wide / min 9:15 from an off-screen desktop layout (not the live phone UI). |

Standalone Understat: `web/understat-shots.html`.

## What to edit for common tweaks

| Change | File | Cost |
|---|---|---|
| Rename a metric / tooltip / column order | `web/registry.js` | 🟢 |
| Look and feel (incl. global accent green) | `web/styles.css` | 🟢 |
| Table behaviour | `web/components.js` `makeTable` | 🟢 |
| New view wiring | `web/app.js` + a `VIEWS` entry | 🟢 |
| Understat explore UI | `web/understat-shots.js` / `.css` | 🟢 |
| New FPL precomputed field | `build_serving.py` | 🟠 |
| FPL player treemap | `web/fpl-treemap.js` (uses existing `players_matches.json`) | 🟢 |
| Player performances scatter | `web/player-performance.js` (uses existing `players_matches.json`) | 🟢 |
| Team performances scatter | `web/team-performance.js` (club rollup of `players_matches.json`) | 🟢 |
| Understat player/team splits | `pipeline/understat/shot_treemap.py` then `--serving-only` | 🟠 |
| Rebuild Parquet masters | `build.py --refresh` / `build_understat.py --refresh` | 🔴 |

Filters and sort are stored in `localStorage` key `fplpulse.v1`.

Hover any italic **i** to see `page.section.element`. Click to copy. Names: [`element_registry.md`](./element_registry.md).
