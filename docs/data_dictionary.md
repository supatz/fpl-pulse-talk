# FPL master datasets — data dictionary

Generated `2026-11-30T12:24:41Z`.

Source: public [`olbauday/FPL-Core-Insights`](https://github.com/olbauday/FPL-Core-Insights).

Missing values are null, never filled with zero. `player_id` is season-scoped;
`player_code` and `team_code` are stable. FPL points live on `player_gw`;
`player_match` is the football grain.

## `player_match`

Rows: **22,897**. Columns: **114**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `match_id` | `String` | 0 (0.0%) | Stable match identifier from the source repo. |
| `minutes` | `Float64` | 62 (0.3%) | Minutes played (Opta/match layer). Missing is unknown, not zero. |
| `goals` | `Float64` | 2,094 (9.1%) |  |
| `assists` | `Float64` | 2,172 (9.5%) |  |
| `total_shots` | `Float64` | 4,711 (20.6%) |  |
| `xg` | `Float64` | 4,952 (21.6%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `xa` | `Float64` | 3,873 (16.9%) | Opta expected assists. |
| `shots_on_target` | `Float64` | 4,711 (20.6%) |  |
| `successful_dribbles` | `String` | 7,527 (32.9%) |  |
| `big_chances_missed` | `String` | 7,855 (34.3%) |  |
| `touches_opposition_box` | `Float64` | 2,502 (10.9%) |  |
| `touches` | `Float64` | 1,790 (7.8%) |  |
| `accurate_passes` | `Float64` | 2,174 (9.5%) |  |
| `accurate_passes_percent` | `Float64` | 2,265 (9.9%) |  |
| `chances_created` | `Float64` | 2,156 (9.4%) |  |
| `final_third_passes` | `Float64` | 3,254 (14.2%) |  |
| `accurate_crosses` | `Float64` | 5,109 (22.3%) |  |
| `accurate_crosses_percent` | `Float64` | 5,144 (22.5%) |  |
| `accurate_long_balls` | `Float64` | 3,934 (17.2%) |  |
| `accurate_long_balls_percent` | `Float64` | 3,969 (17.3%) |  |
| `tackles_won` | `Float64` | 1,790 (7.8%) |  |
| `interceptions` | `Float64` | 1,790 (7.8%) |  |
| `recoveries` | `Float64` | 1,790 (7.8%) |  |
| `blocks` | `Float64` | 2,502 (10.9%) |  |
| `clearances` | `Float64` | 1,790 (7.8%) |  |
| `headed_clearances` | `Float64` | 5,757 (25.1%) |  |
| `dribbled_past` | `Float64` | 2,502 (10.9%) |  |
| `duels_won` | `Float64` | 2,790 (12.2%) |  |
| `duels_lost` | `Float64` | 2,842 (12.4%) |  |
| `ground_duels_won` | `Float64` | 2,561 (11.2%) |  |
| `ground_duels_won_percent` | `Float64` | 2,561 (11.2%) |  |
| `aerial_duels_won` | `Float64` | 2,118 (9.3%) |  |
| `aerial_duels_won_percent` | `Float64` | 3,897 (17.0%) |  |
| `was_fouled` | `Float64` | 4,973 (21.7%) |  |
| `fouls_committed` | `Float64` | 1,790 (7.8%) |  |
| `saves` | `Float64` | 7,143 (31.2%) |  |
| `goals_conceded` | `Float64` | 7,143 (31.2%) |  |
| `xgot_faced` | `String` | 7,524 (32.9%) |  |
| `goals_prevented` | `String` | 7,524 (32.9%) |  |
| `sweeper_actions` | `Float64` | 7,471 (32.6%) |  |
| `gk_accurate_passes` | `Float64` | 7,471 (32.6%) |  |
| `gk_accurate_long_balls` | `Float64` | 7,475 (32.6%) |  |
| `dispossessed` | `String` | 2,487 (10.9%) |  |
| `high_claim` | `Float64` | 7,471 (32.6%) |  |
| `saves_inside_box` | `Float64` | 7,471 (32.6%) |  |
| `offsides` | `String` | 7,855 (34.3%) |  |
| `successful_dribbles_percent` | `String` | 7,562 (33.0%) |  |
| `tackles_won_percent` | `String` | 7,562 (33.0%) |  |
| `xgot` | `Float64` | 6,357 (27.8%) |  |
| `tackles` | `String` | 7,527 (32.9%) |  |
| `start_min` | `Int64` | 1,837 (8.0%) |  |
| `finish_min` | `Int64` | 1,837 (8.0%) |  |
| `team_goals_conceded` | `Int64` | 314 (1.4%) |  |
| `penalties_scored` | `Float64` | 46 (0.2%) |  |
| `penalties_missed` | `Int64` | 21 (0.1%) |  |
| `top_speed` | `String` | 16,415 (71.7%) |  |
| `distance_covered` | `String` | 16,415 (71.7%) |  |
| `walking_distance` | `String` | 20,112 (87.8%) |  |
| `running_distance` | `String` | 16,415 (71.7%) |  |
| `sprinting_distance` | `String` | 16,583 (72.4%) |  |
| `number_of_sprints` | `String` | 16,737 (73.1%) |  |
| `defensive_contributions` | `String` | 8,057 (35.2%) |  |
| `player_code` | `Int64` | 0 (0.0%) | Stable cross-season player identity. |
| `web_name` | `String` | 0 (0.0%) |  |
| `position` | `String` | 0 (0.0%) |  |
| `team_code` | `Int64` | 0 (0.0%) | Stable club code (teams.code), not season id. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `competition` | `String` | 0 (0.0%) | Tournament folder name. Dashboard filters; ingest keeps every competition. |
| `home_team` | `Int64` | 1,875 (8.2%) |  |
| `away_team` | `Int64` | 2,234 (9.8%) |  |
| `home_score` | `Float64` | 0 (0.0%) |  |
| `away_score` | `Float64` | 0 (0.0%) |  |
| `finished` | `Boolean` | 0 (0.0%) |  |
| `kickoff_raw` | `String` | 749 (3.3%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `match_gw` | `Int64` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 749 (3.3%) |  |
| `is_home` | `Boolean` | 1,875 (8.2%) | True if the row's team/player is the home side. |
| `opponent_code` | `Int64` | 4,278 (18.7%) | Opponent club code. |
| `team_goals_for` | `Float64` | 253 (1.1%) |  |
| `team_goals_against` | `Float64` | 253 (1.1%) |  |
| `venue` | `String` | 0 (0.0%) | H or A. |
| `result` | `String` | 253 (1.1%) |  |
| `started` | `Boolean` | 9,397 (41.0%) |  |
| `formation` | `String` | 9,397 (41.0%) |  |
| `lineup_status` | `String` | 9,397 (41.0%) |  |
| `lineup_team_code` | `Int64` | 9,397 (41.0%) |  |
| `rating` | `Float64` | 10,320 (45.1%) |  |
| `yellow_cards` | `Float64` | 10,081 (44.0%) |  |
| `red_cards` | `Float64` | 10,081 (44.0%) |  |
| `np_xg` | `Float64` | 15,020 (65.6%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `set_piece_xg` | `Float64` | 15,020 (65.6%) | Shot-model xG on set-piece situations. |
| `open_play_xg` | `Float64` | 15,020 (65.6%) | Shot-model xG on open-play situations. |
| `penalty_shots` | `UInt32` | 15,020 (65.6%) |  |
| `own_goals` | `Float64` | 1,041 (4.5%) |  |
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `corners` | `String` | 22,897 (100.0%) |  |
| `fpl_points` | `Float64` | 1,041 (4.5%) | FPL gameweek points attached for convenience. Authoritative series is player_gw. Do not sum on DGW rows. |
| `bonus` | `Float64` | 1,041 (4.5%) |  |
| `bps` | `Float64` | 1,041 (4.5%) |  |
| `now_cost` | `Float64` | 1,041 (4.5%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 1,041 (4.5%) |  |
| `form` | `Float64` | 1,041 (4.5%) |  |
| `penalties_order` | `String` | 20,517 (89.6%) |  |
| `direct_freekicks_order` | `String` | 20,362 (88.9%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 19,504 (85.2%) |  |
| `status` | `String` | 1,041 (4.5%) |  |
| `gw_match_index` | `Int64` | 0 (0.0%) | 1-based index of this match within the player's GW. |
| `gw_match_count` | `UInt32` | 0 (0.0%) | Player-match rows for this player in the GW (all competitions). |
| `is_dgw` | `Boolean` | 0 (0.0%) | True when the player has 2+ Premier League matches in this GW. |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `player_gw`

Rows: **37,923**. Columns: **52**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `web_name` | `String` | 0 (0.0%) |  |
| `status` | `String` | 0 (0.0%) |  |
| `news` | `String` | 24,846 (65.5%) |  |
| `now_cost` | `Float64` | 0 (0.0%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 0 (0.0%) |  |
| `form` | `Float64` | 0 (0.0%) |  |
| `event_points` | `Int64` | 0 (0.0%) |  |
| `total_points` | `Int64` | 0 (0.0%) |  |
| `bonus` | `Float64` | 0 (0.0%) |  |
| `bps` | `Float64` | 0 (0.0%) |  |
| `points_per_game` | `String` | 6,016 (15.9%) |  |
| `ep_next` | `Float64` | 1 (0.0%) |  |
| `ep_this` | `Float64` | 0 (0.0%) |  |
| `transfers_in_event` | `Int64` | 0 (0.0%) |  |
| `transfers_out_event` | `Int64` | 0 (0.0%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 34,630 (91.3%) |  |
| `direct_freekicks_order` | `String` | 35,410 (93.4%) |  |
| `penalties_order` | `String` | 35,502 (93.6%) |  |
| `set_piece_threat` | `String` | 37,923 (100.0%) |  |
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

Rows: **1,928**. Columns: **115**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `competition` | `String` | 0 (0.0%) | Tournament folder name. Dashboard filters; ingest keeps every competition. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `match_id` | `String` | 0 (0.0%) | Stable match identifier from the source repo. |
| `team_code` | `Int64` | 0 (0.0%) | Stable club code (teams.code), not season id. |
| `opponent_code` | `Int64` | 324 (16.8%) | Opponent club code. |
| `is_home` | `Boolean` | 0 (0.0%) | True if the row's team/player is the home side. |
| `finished` | `Boolean` | 0 (0.0%) |  |
| `goals_for` | `Float64` | 558 (28.9%) |  |
| `goals_against` | `Float64` | 558 (28.9%) |  |
| `elo` | `Float64` | 1,002 (52.0%) |  |
| `possession` | `Float64` | 638 (33.1%) |  |
| `xg` | `Float64` | 639 (33.1%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `np_xg` | `Float64` | 673 (34.9%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `xg_open_play` | `String` | 667 (34.6%) |  |
| `xg_set_play` | `String` | 667 (34.6%) |  |
| `xgot` | `Float64` | 667 (34.6%) |  |
| `total_shots` | `String` | 632 (32.8%) |  |
| `shots_on_target` | `String` | 632 (32.8%) |  |
| `shots_inside_box` | `String` | 633 (32.8%) |  |
| `shots_outside_box` | `String` | 633 (32.8%) |  |
| `big_chances` | `String` | 633 (32.8%) |  |
| `big_chances_missed` | `String` | 633 (32.8%) |  |
| `touches_in_opposition_box` | `String` | 633 (32.8%) |  |
| `corners` | `String` | 632 (32.8%) |  |
| `accurate_passes` | `String` | 633 (32.8%) |  |
| `accurate_passes_pct` | `String` | 633 (32.8%) |  |
| `accurate_long_balls` | `String` | 633 (32.8%) |  |
| `accurate_long_balls_pct` | `String` | 633 (32.8%) |  |
| `accurate_crosses` | `String` | 633 (32.8%) |  |
| `accurate_crosses_pct` | `String` | 633 (32.8%) |  |
| `tackles_won` | `String` | 642 (33.3%) |  |
| `tackles_won_pct` | `String` | 1,017 (52.7%) |  |
| `interceptions` | `String` | 633 (32.8%) |  |
| `blocks` | `String` | 637 (33.0%) |  |
| `clearances` | `String` | 633 (32.8%) |  |
| `duels_won` | `String` | 637 (33.0%) |  |
| `aerial_duels_won` | `String` | 633 (32.8%) |  |
| `aerial_duels_won_pct` | `String` | 633 (32.8%) |  |
| `ground_duels_won` | `String` | 633 (32.8%) |  |
| `ground_duels_won_pct` | `String` | 634 (32.9%) |  |
| `fouls_committed` | `String` | 633 (32.8%) |  |
| `offsides` | `String` | 633 (32.8%) |  |
| `yellow_cards` | `String` | 635 (32.9%) |  |
| `red_cards` | `String` | 636 (33.0%) |  |
| `keeper_saves` | `String` | 633 (32.8%) |  |
| `successful_dribbles` | `String` | 633 (32.8%) |  |
| `successful_dribbles_pct` | `String` | 633 (32.8%) |  |
| `possession_against` | `String` | 638 (33.1%) |  |
| `xga` | `Float64` | 639 (33.1%) | Expected goals against (opponent xG) on team_match. |
| `np_xg_against` | `String` | 673 (34.9%) |  |
| `xg_open_play_against` | `String` | 667 (34.6%) |  |
| `xg_set_play_against` | `String` | 667 (34.6%) |  |
| `xgot_against` | `String` | 667 (34.6%) |  |
| `shots_conceded` | `String` | 632 (32.8%) |  |
| `sot_conceded` | `String` | 632 (32.8%) |  |
| `shots_inside_box_against` | `String` | 633 (32.8%) |  |
| `shots_outside_box_against` | `String` | 633 (32.8%) |  |
| `big_chances_conceded` | `String` | 633 (32.8%) |  |
| `big_chances_missed_against` | `String` | 633 (32.8%) |  |
| `touches_in_opposition_box_against` | `String` | 633 (32.8%) |  |
| `corners_against` | `String` | 632 (32.8%) |  |
| `accurate_passes_against` | `String` | 633 (32.8%) |  |
| `accurate_passes_pct_against` | `String` | 633 (32.8%) |  |
| `accurate_long_balls_against` | `String` | 633 (32.8%) |  |
| `accurate_long_balls_pct_against` | `String` | 633 (32.8%) |  |
| `accurate_crosses_against` | `String` | 633 (32.8%) |  |
| `accurate_crosses_pct_against` | `String` | 633 (32.8%) |  |
| `tackles_won_against` | `String` | 642 (33.3%) |  |
| `tackles_won_pct_against` | `String` | 1,017 (52.7%) |  |
| `interceptions_against` | `String` | 633 (32.8%) |  |
| `blocks_against` | `String` | 637 (33.0%) |  |
| `clearances_against` | `String` | 633 (32.8%) |  |
| `duels_won_against` | `String` | 637 (33.0%) |  |
| `aerial_duels_won_against` | `String` | 633 (32.8%) |  |
| `aerial_duels_won_pct_against` | `String` | 633 (32.8%) |  |
| `ground_duels_won_against` | `String` | 633 (32.8%) |  |
| `ground_duels_won_pct_against` | `String` | 634 (32.9%) |  |
| `fouls_committed_against` | `String` | 633 (32.8%) |  |
| `offsides_against` | `String` | 633 (32.8%) |  |
| `yellow_cards_against` | `String` | 635 (32.9%) |  |
| `red_cards_against` | `String` | 636 (33.0%) |  |
| `keeper_saves_against` | `String` | 633 (32.8%) |  |
| `successful_dribbles_against` | `String` | 633 (32.8%) |  |
| `successful_dribbles_pct_against` | `String` | 633 (32.8%) |  |
| `kickoff_raw` | `String` | 44 (2.3%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 44 (2.3%) |  |
| `result` | `String` | 558 (28.9%) |  |
| `points` | `Int64` | 558 (28.9%) |  |
| `clean_sheet` | `Boolean` | 558 (28.9%) |  |
| `venue` | `String` | 0 (0.0%) | H or A. |
| `travel_distance_km` | `String` | 1,832 (95.0%) |  |
| `weather_description` | `String` | 1,856 (96.3%) |  |
| `temperature_c` | `String` | 1,832 (95.0%) |  |
| `wind_speed` | `String` | 1,832 (95.0%) |  |
| `pitch_condition` | `String` | 1,832 (95.0%) |  |
| `is_local_derby` | `Boolean` | 1,054 (54.7%) |  |
| `is_neutral_ground` | `Boolean` | 1,054 (54.7%) |  |
| `lineup_status` | `String` | 1,054 (54.7%) |  |
| `strength` | `Float64` | 1,003 (52.0%) |  |
| `strength_overall_home` | `Float64` | 0 (0.0%) |  |
| `strength_overall_away` | `Float64` | 0 (0.0%) |  |
| `strength_attack_home` | `Float64` | 1,003 (52.0%) |  |
| `strength_attack_away` | `Float64` | 1,003 (52.0%) |  |
| `strength_defence_home` | `Float64` | 1,003 (52.0%) |  |
| `strength_defence_away` | `Float64` | 1,003 (52.0%) |  |
| `home_shot_model_xg` | `Float64` | 1,168 (60.6%) |  |
| `away_shot_model_xg` | `Float64` | 1,168 (60.6%) |  |
| `incident_timing_coverage` | `String` | 1,168 (60.6%) |  |
| `unlocated_card_count` | `Int64` | 1,168 (60.6%) |  |
| `quarantined_incident_count` | `Int64` | 1,168 (60.6%) |  |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `fixtures`

Rows: **263**. Columns: **12**.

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

