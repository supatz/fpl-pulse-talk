# FPL master datasets — data dictionary

Generated `2026-12-09T19:18:39Z`.

Source: public [`olbauday/FPL-Core-Insights`](https://github.com/olbauday/FPL-Core-Insights).

Missing values are null, never filled with zero. `player_id` is season-scoped;
`player_code` and `team_code` are stable. FPL points live on `player_gw`;
`player_match` is the football grain.

## `player_match`

Rows: **23,758**. Columns: **114**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `match_id` | `String` | 0 (0.0%) | Stable match identifier from the source repo. |
| `minutes` | `Float64` | 62 (0.3%) | Minutes played (Opta/match layer). Missing is unknown, not zero. |
| `goals` | `Float64` | 2,338 (9.8%) |  |
| `assists` | `Float64` | 2,416 (10.2%) |  |
| `total_shots` | `Float64` | 5,242 (22.1%) |  |
| `xg` | `Float64` | 5,483 (23.1%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `xa` | `Float64` | 4,266 (18.0%) | Opta expected assists. |
| `shots_on_target` | `Float64` | 5,242 (22.1%) |  |
| `successful_dribbles` | `String` | 8,388 (35.3%) |  |
| `big_chances_missed` | `String` | 8,716 (36.7%) |  |
| `touches_opposition_box` | `Float64` | 2,746 (11.6%) |  |
| `touches` | `Float64` | 1,991 (8.4%) |  |
| `accurate_passes` | `Float64` | 2,418 (10.2%) |  |
| `accurate_passes_percent` | `Float64` | 2,518 (10.6%) |  |
| `chances_created` | `Float64` | 2,397 (10.1%) |  |
| `final_third_passes` | `Float64` | 3,589 (15.1%) |  |
| `accurate_crosses` | `Float64` | 5,684 (23.9%) |  |
| `accurate_crosses_percent` | `Float64` | 5,719 (24.1%) |  |
| `accurate_long_balls` | `Float64` | 4,367 (18.4%) |  |
| `accurate_long_balls_percent` | `Float64` | 4,402 (18.5%) |  |
| `tackles_won` | `Float64` | 1,991 (8.4%) |  |
| `interceptions` | `Float64` | 1,991 (8.4%) |  |
| `recoveries` | `Float64` | 1,991 (8.4%) |  |
| `blocks` | `Float64` | 2,746 (11.6%) |  |
| `clearances` | `Float64` | 1,991 (8.4%) |  |
| `headed_clearances` | `Float64` | 6,364 (26.8%) |  |
| `dribbled_past` | `Float64` | 2,746 (11.6%) |  |
| `duels_won` | `Float64` | 3,097 (13.0%) |  |
| `duels_lost` | `Float64` | 3,145 (13.2%) |  |
| `ground_duels_won` | `Float64` | 2,839 (11.9%) |  |
| `ground_duels_won_percent` | `Float64` | 2,839 (11.9%) |  |
| `aerial_duels_won` | `Float64` | 2,350 (9.9%) |  |
| `aerial_duels_won_percent` | `Float64` | 4,281 (18.0%) |  |
| `was_fouled` | `Float64` | 5,532 (23.3%) |  |
| `fouls_committed` | `Float64` | 1,991 (8.4%) |  |
| `saves` | `Float64` | 7,961 (33.5%) |  |
| `goals_conceded` | `Float64` | 7,961 (33.5%) |  |
| `xgot_faced` | `String` | 8,342 (35.1%) |  |
| `goals_prevented` | `String` | 8,342 (35.1%) |  |
| `sweeper_actions` | `Float64` | 8,289 (34.9%) |  |
| `gk_accurate_passes` | `Float64` | 8,289 (34.9%) |  |
| `gk_accurate_long_balls` | `Float64` | 8,293 (34.9%) |  |
| `dispossessed` | `String` | 2,731 (11.5%) |  |
| `high_claim` | `Float64` | 8,289 (34.9%) |  |
| `saves_inside_box` | `Float64` | 8,289 (34.9%) |  |
| `offsides` | `String` | 8,716 (36.7%) |  |
| `successful_dribbles_percent` | `String` | 8,423 (35.5%) |  |
| `tackles_won_percent` | `String` | 8,423 (35.5%) |  |
| `xgot` | `Float64` | 7,073 (29.8%) |  |
| `tackles` | `String` | 8,388 (35.3%) |  |
| `start_min` | `Int64` | 2,038 (8.6%) |  |
| `finish_min` | `Int64` | 2,038 (8.6%) |  |
| `team_goals_conceded` | `Int64` | 314 (1.3%) |  |
| `penalties_scored` | `Float64` | 46 (0.2%) |  |
| `penalties_missed` | `Int64` | 21 (0.1%) |  |
| `top_speed` | `String` | 16,662 (70.1%) |  |
| `distance_covered` | `String` | 16,662 (70.1%) |  |
| `walking_distance` | `String` | 20,972 (88.3%) |  |
| `running_distance` | `String` | 16,662 (70.1%) |  |
| `sprinting_distance` | `String` | 16,851 (70.9%) |  |
| `number_of_sprints` | `String` | 17,034 (71.7%) |  |
| `defensive_contributions` | `String` | 8,918 (37.5%) |  |
| `player_code` | `Int64` | 0 (0.0%) | Stable cross-season player identity. |
| `web_name` | `String` | 0 (0.0%) |  |
| `position` | `String` | 0 (0.0%) |  |
| `team_code` | `Int64` | 0 (0.0%) | Stable club code (teams.code), not season id. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `competition` | `String` | 0 (0.0%) | Tournament folder name. Dashboard filters; ingest keeps every competition. |
| `home_team` | `Int64` | 1,899 (8.0%) |  |
| `away_team` | `Int64` | 2,278 (9.6%) |  |
| `home_score` | `Float64` | 0 (0.0%) |  |
| `away_score` | `Float64` | 0 (0.0%) |  |
| `finished` | `Boolean` | 0 (0.0%) |  |
| `kickoff_raw` | `String` | 749 (3.2%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `match_gw` | `Int64` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 749 (3.2%) |  |
| `is_home` | `Boolean` | 1,899 (8.0%) | True if the row's team/player is the home side. |
| `opponent_code` | `Int64` | 4,346 (18.3%) | Opponent club code. |
| `team_goals_for` | `Float64` | 253 (1.1%) |  |
| `team_goals_against` | `Float64` | 253 (1.1%) |  |
| `venue` | `String` | 0 (0.0%) | H or A. |
| `result` | `String` | 253 (1.1%) |  |
| `started` | `Boolean` | 10,258 (43.2%) |  |
| `formation` | `String` | 10,258 (43.2%) |  |
| `lineup_status` | `String` | 10,258 (43.2%) |  |
| `lineup_team_code` | `Int64` | 10,258 (43.2%) |  |
| `rating` | `Float64` | 11,181 (47.1%) |  |
| `yellow_cards` | `Float64` | 10,942 (46.1%) |  |
| `red_cards` | `Float64` | 10,942 (46.1%) |  |
| `np_xg` | `Float64` | 15,603 (65.7%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `set_piece_xg` | `Float64` | 15,603 (65.7%) | Shot-model xG on set-piece situations. |
| `open_play_xg` | `Float64` | 15,603 (65.7%) | Shot-model xG on open-play situations. |
| `penalty_shots` | `UInt32` | 15,603 (65.7%) |  |
| `own_goals` | `Float64` | 1,109 (4.7%) |  |
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `corners` | `String` | 23,758 (100.0%) |  |
| `fpl_points` | `Float64` | 1,109 (4.7%) | FPL gameweek points attached for convenience. Authoritative series is player_gw. Do not sum on DGW rows. |
| `bonus` | `Float64` | 1,109 (4.7%) |  |
| `bps` | `Float64` | 1,109 (4.7%) |  |
| `now_cost` | `Float64` | 1,109 (4.7%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 1,109 (4.7%) |  |
| `form` | `Float64` | 1,109 (4.7%) |  |
| `penalties_order` | `String` | 21,272 (89.5%) |  |
| `direct_freekicks_order` | `String` | 21,103 (88.8%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 20,208 (85.1%) |  |
| `status` | `String` | 1,109 (4.7%) |  |
| `gw_match_index` | `Int64` | 0 (0.0%) | 1-based index of this match within the player's GW. |
| `gw_match_count` | `UInt32` | 0 (0.0%) | Player-match rows for this player in the GW (all competitions). |
| `is_dgw` | `Boolean` | 0 (0.0%) | True when the player has 2+ Premier League matches in this GW. |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `player_gw`

Rows: **39,279**. Columns: **52**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `web_name` | `String` | 0 (0.0%) |  |
| `status` | `String` | 0 (0.0%) |  |
| `news` | `String` | 25,801 (65.7%) |  |
| `now_cost` | `Float64` | 0 (0.0%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 0 (0.0%) |  |
| `form` | `Float64` | 0 (0.0%) |  |
| `event_points` | `Int64` | 0 (0.0%) |  |
| `total_points` | `Int64` | 0 (0.0%) |  |
| `bonus` | `Float64` | 0 (0.0%) |  |
| `bps` | `Float64` | 0 (0.0%) |  |
| `points_per_game` | `String` | 6,016 (15.3%) |  |
| `ep_next` | `Float64` | 1 (0.0%) |  |
| `ep_this` | `Float64` | 0 (0.0%) |  |
| `transfers_in_event` | `Int64` | 0 (0.0%) |  |
| `transfers_out_event` | `Int64` | 0 (0.0%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 35,806 (91.2%) |  |
| `direct_freekicks_order` | `String` | 36,621 (93.2%) |  |
| `penalties_order` | `String` | 36,725 (93.5%) |  |
| `set_piece_threat` | `String` | 39,279 (100.0%) |  |
| `minutes` | `Float64` | 0 (0.0%) | Minutes played (Opta/match layer). Missing is unknown, not zero. |
| `goals_scored` | `Float64` | 0 (0.0%) |  |
| `assists` | `Float64` | 0 (0.0%) |  |
| `clean_sheets` | `Float64` | 0 (0.0%) |  |
| `goals_conceded` | `Float64` | 0 (0.0%) |  |
| `own_goals` | `Float64` | 0 (0.0%) |  |
| `penalties_saved` | `Float64` | 0 (0.0%) |  |
| `penalties_missed` | `Float64` | 0 (0.0%) |  |
| `yellow_cards` | `Float64` | 0 (0.0%) |  |
| `red_cards` | `Float64` | 0 (0.0%) |  |
| `saves` | `Float64` | 0 (0.0%) |  |
| `starts` | `Float64` | 0 (0.0%) |  |
| `expected_goals` | `Float64` | 0 (0.0%) | FPL-API xG family on player_gw. Do not mix with Opta xg. |
| `expected_assists` | `Float64` | 0 (0.0%) |  |
| `expected_goal_involvements` | `Float64` | 0 (0.0%) |  |
| `expected_goals_conceded` | `Float64` | 0 (0.0%) |  |
| `influence` | `Float64` | 0 (0.0%) |  |
| `creativity` | `Float64` | 0 (0.0%) |  |
| `threat` | `Float64` | 0 (0.0%) |  |
| `ict_index` | `Float64` | 0 (0.0%) |  |
| `tackles` | `Float64` | 0 (0.0%) |  |
| `clearances_blocks_interceptions` | `Float64` | 0 (0.0%) |  |
| `recoveries` | `Float64` | 0 (0.0%) |  |
| `defensive_contribution` | `Float64` | 0 (0.0%) |  |
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `player_code` | `Int64` | 0 (0.0%) | Stable cross-season player identity. |
| `team_code` | `Int64` | 0 (0.0%) | Stable club code (teams.code), not season id. |
| `position` | `String` | 0 (0.0%) |  |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `team_match`

Rows: **1,948**. Columns: **115**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `competition` | `String` | 0 (0.0%) | Tournament folder name. Dashboard filters; ingest keeps every competition. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `match_id` | `String` | 0 (0.0%) | Stable match identifier from the source repo. |
| `team_code` | `Int64` | 0 (0.0%) | Stable club code (teams.code), not season id. |
| `opponent_code` | `Int64` | 332 (17.0%) | Opponent club code. |
| `is_home` | `Boolean` | 0 (0.0%) | True if the row's team/player is the home side. |
| `finished` | `Boolean` | 0 (0.0%) |  |
| `goals_for` | `Float64` | 535 (27.5%) |  |
| `goals_against` | `Float64` | 535 (27.5%) |  |
| `elo` | `Float64` | 1,022 (52.5%) |  |
| `possession` | `Float64` | 615 (31.6%) |  |
| `xg` | `Float64` | 616 (31.6%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `np_xg` | `Float64` | 650 (33.4%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `xg_open_play` | `String` | 644 (33.1%) |  |
| `xg_set_play` | `String` | 644 (33.1%) |  |
| `xgot` | `Float64` | 644 (33.1%) |  |
| `total_shots` | `String` | 609 (31.3%) |  |
| `shots_on_target` | `String` | 609 (31.3%) |  |
| `shots_inside_box` | `String` | 610 (31.3%) |  |
| `shots_outside_box` | `String` | 610 (31.3%) |  |
| `big_chances` | `String` | 610 (31.3%) |  |
| `big_chances_missed` | `String` | 610 (31.3%) |  |
| `touches_in_opposition_box` | `String` | 610 (31.3%) |  |
| `corners` | `String` | 609 (31.3%) |  |
| `accurate_passes` | `String` | 610 (31.3%) |  |
| `accurate_passes_pct` | `String` | 610 (31.3%) |  |
| `accurate_long_balls` | `String` | 610 (31.3%) |  |
| `accurate_long_balls_pct` | `String` | 610 (31.3%) |  |
| `accurate_crosses` | `String` | 610 (31.3%) |  |
| `accurate_crosses_pct` | `String` | 610 (31.3%) |  |
| `tackles_won` | `String` | 619 (31.8%) |  |
| `tackles_won_pct` | `String` | 1,037 (53.2%) |  |
| `interceptions` | `String` | 610 (31.3%) |  |
| `blocks` | `String` | 614 (31.5%) |  |
| `clearances` | `String` | 610 (31.3%) |  |
| `duels_won` | `String` | 614 (31.5%) |  |
| `aerial_duels_won` | `String` | 610 (31.3%) |  |
| `aerial_duels_won_pct` | `String` | 610 (31.3%) |  |
| `ground_duels_won` | `String` | 610 (31.3%) |  |
| `ground_duels_won_pct` | `String` | 611 (31.4%) |  |
| `fouls_committed` | `String` | 610 (31.3%) |  |
| `offsides` | `String` | 610 (31.3%) |  |
| `yellow_cards` | `String` | 612 (31.4%) |  |
| `red_cards` | `String` | 613 (31.5%) |  |
| `keeper_saves` | `String` | 610 (31.3%) |  |
| `successful_dribbles` | `String` | 610 (31.3%) |  |
| `successful_dribbles_pct` | `String` | 610 (31.3%) |  |
| `possession_against` | `String` | 615 (31.6%) |  |
| `xga` | `Float64` | 616 (31.6%) | Expected goals against (opponent xG) on team_match. |
| `np_xg_against` | `String` | 650 (33.4%) |  |
| `xg_open_play_against` | `String` | 644 (33.1%) |  |
| `xg_set_play_against` | `String` | 644 (33.1%) |  |
| `xgot_against` | `String` | 644 (33.1%) |  |
| `shots_conceded` | `String` | 609 (31.3%) |  |
| `sot_conceded` | `String` | 609 (31.3%) |  |
| `shots_inside_box_against` | `String` | 610 (31.3%) |  |
| `shots_outside_box_against` | `String` | 610 (31.3%) |  |
| `big_chances_conceded` | `String` | 610 (31.3%) |  |
| `big_chances_missed_against` | `String` | 610 (31.3%) |  |
| `touches_in_opposition_box_against` | `String` | 610 (31.3%) |  |
| `corners_against` | `String` | 609 (31.3%) |  |
| `accurate_passes_against` | `String` | 610 (31.3%) |  |
| `accurate_passes_pct_against` | `String` | 610 (31.3%) |  |
| `accurate_long_balls_against` | `String` | 610 (31.3%) |  |
| `accurate_long_balls_pct_against` | `String` | 610 (31.3%) |  |
| `accurate_crosses_against` | `String` | 610 (31.3%) |  |
| `accurate_crosses_pct_against` | `String` | 610 (31.3%) |  |
| `tackles_won_against` | `String` | 619 (31.8%) |  |
| `tackles_won_pct_against` | `String` | 1,037 (53.2%) |  |
| `interceptions_against` | `String` | 610 (31.3%) |  |
| `blocks_against` | `String` | 614 (31.5%) |  |
| `clearances_against` | `String` | 610 (31.3%) |  |
| `duels_won_against` | `String` | 614 (31.5%) |  |
| `aerial_duels_won_against` | `String` | 610 (31.3%) |  |
| `aerial_duels_won_pct_against` | `String` | 610 (31.3%) |  |
| `ground_duels_won_against` | `String` | 610 (31.3%) |  |
| `ground_duels_won_pct_against` | `String` | 611 (31.4%) |  |
| `fouls_committed_against` | `String` | 610 (31.3%) |  |
| `offsides_against` | `String` | 610 (31.3%) |  |
| `yellow_cards_against` | `String` | 612 (31.4%) |  |
| `red_cards_against` | `String` | 613 (31.5%) |  |
| `keeper_saves_against` | `String` | 610 (31.3%) |  |
| `successful_dribbles_against` | `String` | 610 (31.3%) |  |
| `successful_dribbles_pct_against` | `String` | 610 (31.3%) |  |
| `kickoff_raw` | `String` | 44 (2.3%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 44 (2.3%) |  |
| `result` | `String` | 535 (27.5%) |  |
| `points` | `Int64` | 535 (27.5%) |  |
| `clean_sheet` | `Boolean` | 535 (27.5%) |  |
| `venue` | `String` | 0 (0.0%) | H or A. |
| `travel_distance_km` | `String` | 1,852 (95.1%) |  |
| `weather_description` | `String` | 1,876 (96.3%) |  |
| `temperature_c` | `String` | 1,852 (95.1%) |  |
| `wind_speed` | `String` | 1,852 (95.1%) |  |
| `pitch_condition` | `String` | 1,852 (95.1%) |  |
| `is_local_derby` | `Boolean` | 1,074 (55.1%) |  |
| `is_neutral_ground` | `Boolean` | 1,074 (55.1%) |  |
| `lineup_status` | `String` | 1,074 (55.1%) |  |
| `strength` | `Float64` | 1,023 (52.5%) |  |
| `strength_overall_home` | `Float64` | 0 (0.0%) |  |
| `strength_overall_away` | `Float64` | 0 (0.0%) |  |
| `strength_attack_home` | `Float64` | 1,023 (52.5%) |  |
| `strength_attack_away` | `Float64` | 1,023 (52.5%) |  |
| `strength_defence_home` | `Float64` | 1,023 (52.5%) |  |
| `strength_defence_away` | `Float64` | 1,023 (52.5%) |  |
| `home_shot_model_xg` | `Float64` | 1,188 (61.0%) |  |
| `away_shot_model_xg` | `Float64` | 1,188 (61.0%) |  |
| `incident_timing_coverage` | `String` | 1,188 (61.0%) |  |
| `unlocated_card_count` | `Int64` | 1,188 (61.0%) |  |
| `quarantined_incident_count` | `Int64` | 1,188 (61.0%) |  |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `fixtures`

Rows: **249**. Columns: **12**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `competition` | `String` | 0 (0.0%) | Tournament folder name. Dashboard filters; ingest keeps every competition. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `match_id` | `String` | 0 (0.0%) | Stable match identifier from the source repo. |
| `kickoff_utc` | `String` | 1 (0.4%) |  |
| `home_team` | `Int64` | 0 (0.0%) |  |
| `away_team` | `Int64` | 0 (0.0%) |  |
| `finished` | `Boolean` | 0 (0.0%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

