# FPL master datasets — data dictionary

Generated `2026-12-16T14:14:54Z`.

Source: public [`olbauday/FPL-Core-Insights`](https://github.com/olbauday/FPL-Core-Insights).

Missing values are null, never filled with zero. `player_id` is season-scoped;
`player_code` and `team_code` are stable. FPL points live on `player_gw`;
`player_match` is the football grain.

## `player_match`

Rows: **24,292**. Columns: **114**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `match_id` | `String` | 0 (0.0%) | Stable match identifier from the source repo. |
| `minutes` | `Float64` | 62 (0.3%) | Minutes played (Opta/match layer). Missing is unknown, not zero. |
| `goals` | `Float64` | 2,489 (10.2%) |  |
| `assists` | `Float64` | 2,567 (10.6%) |  |
| `total_shots` | `Float64` | 5,566 (22.9%) |  |
| `xg` | `Float64` | 5,807 (23.9%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `xa` | `Float64` | 4,503 (18.5%) | Opta expected assists. |
| `shots_on_target` | `Float64` | 5,566 (22.9%) |  |
| `successful_dribbles` | `String` | 8,922 (36.7%) |  |
| `big_chances_missed` | `String` | 9,250 (38.1%) |  |
| `touches_opposition_box` | `Float64` | 2,897 (11.9%) |  |
| `touches` | `Float64` | 2,115 (8.7%) |  |
| `accurate_passes` | `Float64` | 2,569 (10.6%) |  |
| `accurate_passes_percent` | `Float64` | 2,673 (11.0%) |  |
| `chances_created` | `Float64` | 2,548 (10.5%) |  |
| `final_third_passes` | `Float64` | 3,797 (15.6%) |  |
| `accurate_crosses` | `Float64` | 6,036 (24.8%) |  |
| `accurate_crosses_percent` | `Float64` | 6,071 (25.0%) |  |
| `accurate_long_balls` | `Float64` | 4,639 (19.1%) |  |
| `accurate_long_balls_percent` | `Float64` | 4,674 (19.2%) |  |
| `tackles_won` | `Float64` | 2,115 (8.7%) |  |
| `interceptions` | `Float64` | 2,115 (8.7%) |  |
| `recoveries` | `Float64` | 2,115 (8.7%) |  |
| `blocks` | `Float64` | 2,897 (11.9%) |  |
| `clearances` | `Float64` | 2,115 (8.7%) |  |
| `headed_clearances` | `Float64` | 6,732 (27.7%) |  |
| `dribbled_past` | `Float64` | 2,897 (11.9%) |  |
| `duels_won` | `Float64` | 3,292 (13.6%) |  |
| `duels_lost` | `Float64` | 3,337 (13.7%) |  |
| `ground_duels_won` | `Float64` | 3,015 (12.4%) |  |
| `ground_duels_won_percent` | `Float64` | 3,015 (12.4%) |  |
| `aerial_duels_won` | `Float64` | 2,491 (10.3%) |  |
| `aerial_duels_won_percent` | `Float64` | 4,538 (18.7%) |  |
| `was_fouled` | `Float64` | 5,885 (24.2%) |  |
| `fouls_committed` | `Float64` | 2,115 (8.7%) |  |
| `saves` | `Float64` | 8,468 (34.9%) |  |
| `goals_conceded` | `Float64` | 8,468 (34.9%) |  |
| `xgot_faced` | `String` | 8,851 (36.4%) |  |
| `goals_prevented` | `String` | 8,851 (36.4%) |  |
| `sweeper_actions` | `Float64` | 8,796 (36.2%) |  |
| `gk_accurate_passes` | `Float64` | 8,796 (36.2%) |  |
| `gk_accurate_long_balls` | `Float64` | 8,800 (36.2%) |  |
| `dispossessed` | `String` | 2,882 (11.9%) |  |
| `high_claim` | `Float64` | 8,796 (36.2%) |  |
| `saves_inside_box` | `Float64` | 8,796 (36.2%) |  |
| `offsides` | `String` | 9,250 (38.1%) |  |
| `successful_dribbles_percent` | `String` | 8,957 (36.9%) |  |
| `tackles_won_percent` | `String` | 8,957 (36.9%) |  |
| `xgot` | `Float64` | 7,514 (30.9%) |  |
| `tackles` | `String` | 8,922 (36.7%) |  |
| `start_min` | `Int64` | 2,162 (8.9%) |  |
| `finish_min` | `Int64` | 2,162 (8.9%) |  |
| `team_goals_conceded` | `Int64` | 314 (1.3%) |  |
| `penalties_scored` | `Float64` | 46 (0.2%) |  |
| `penalties_missed` | `Int64` | 21 (0.1%) |  |
| `top_speed` | `String` | 16,878 (69.5%) |  |
| `distance_covered` | `String` | 16,878 (69.5%) |  |
| `walking_distance` | `String` | 21,490 (88.5%) |  |
| `running_distance` | `String` | 16,878 (69.5%) |  |
| `sprinting_distance` | `String` | 17,082 (70.3%) |  |
| `number_of_sprints` | `String` | 17,279 (71.1%) |  |
| `defensive_contributions` | `String` | 9,452 (38.9%) |  |
| `player_code` | `Int64` | 0 (0.0%) | Stable cross-season player identity. |
| `web_name` | `String` | 0 (0.0%) |  |
| `position` | `String` | 0 (0.0%) |  |
| `team_code` | `Int64` | 0 (0.0%) | Stable club code (teams.code), not season id. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `competition` | `String` | 0 (0.0%) | Tournament folder name. Dashboard filters; ingest keeps every competition. |
| `home_team` | `Int64` | 1,932 (8.0%) |  |
| `away_team` | `Int64` | 2,383 (9.8%) |  |
| `home_score` | `Float64` | 0 (0.0%) |  |
| `away_score` | `Float64` | 0 (0.0%) |  |
| `finished` | `Boolean` | 0 (0.0%) |  |
| `kickoff_raw` | `String` | 749 (3.1%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `match_gw` | `Int64` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 749 (3.1%) |  |
| `is_home` | `Boolean` | 1,932 (8.0%) | True if the row's team/player is the home side. |
| `opponent_code` | `Int64` | 4,484 (18.5%) | Opponent club code. |
| `team_goals_for` | `Float64` | 253 (1.0%) |  |
| `team_goals_against` | `Float64` | 253 (1.0%) |  |
| `venue` | `String` | 0 (0.0%) | H or A. |
| `result` | `String` | 253 (1.0%) |  |
| `started` | `Boolean` | 10,792 (44.4%) |  |
| `formation` | `String` | 10,792 (44.4%) |  |
| `lineup_status` | `String` | 10,792 (44.4%) |  |
| `lineup_team_code` | `Int64` | 10,792 (44.4%) |  |
| `rating` | `Float64` | 11,715 (48.2%) |  |
| `yellow_cards` | `Float64` | 11,476 (47.2%) |  |
| `red_cards` | `Float64` | 11,476 (47.2%) |  |
| `np_xg` | `Float64` | 16,001 (65.9%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `set_piece_xg` | `Float64` | 16,001 (65.9%) | Shot-model xG on set-piece situations. |
| `open_play_xg` | `Float64` | 16,001 (65.9%) | Shot-model xG on open-play situations. |
| `penalty_shots` | `UInt32` | 16,001 (65.9%) |  |
| `own_goals` | `Float64` | 1,062 (4.4%) |  |
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `corners` | `String` | 24,292 (100.0%) |  |
| `fpl_points` | `Float64` | 1,062 (4.4%) | FPL gameweek points attached for convenience. Authoritative series is player_gw. Do not sum on DGW rows. |
| `bonus` | `Float64` | 1,062 (4.4%) |  |
| `bps` | `Float64` | 1,062 (4.4%) |  |
| `now_cost` | `Float64` | 1,062 (4.4%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 1,062 (4.4%) |  |
| `form` | `Float64` | 1,062 (4.4%) |  |
| `penalties_order` | `String` | 21,726 (89.4%) |  |
| `direct_freekicks_order` | `String` | 21,551 (88.7%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 20,624 (84.9%) |  |
| `status` | `String` | 1,062 (4.4%) |  |
| `gw_match_index` | `Int64` | 0 (0.0%) | 1-based index of this match within the player's GW. |
| `gw_match_count` | `UInt32` | 0 (0.0%) | Player-match rows for this player in the GW (all competitions). |
| `is_dgw` | `Boolean` | 0 (0.0%) | True when the player has 2+ Premier League matches in this GW. |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `player_gw`

Rows: **39,962**. Columns: **52**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `web_name` | `String` | 0 (0.0%) |  |
| `status` | `String` | 0 (0.0%) |  |
| `news` | `String` | 26,280 (65.8%) |  |
| `now_cost` | `Float64` | 0 (0.0%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 0 (0.0%) |  |
| `form` | `Float64` | 0 (0.0%) |  |
| `event_points` | `Int64` | 0 (0.0%) |  |
| `total_points` | `Int64` | 0 (0.0%) |  |
| `bonus` | `Float64` | 0 (0.0%) |  |
| `bps` | `Float64` | 0 (0.0%) |  |
| `points_per_game` | `String` | 6,016 (15.1%) |  |
| `ep_next` | `Float64` | 1 (0.0%) |  |
| `ep_this` | `Float64` | 0 (0.0%) |  |
| `transfers_in_event` | `Int64` | 0 (0.0%) |  |
| `transfers_out_event` | `Int64` | 0 (0.0%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 36,396 (91.1%) |  |
| `direct_freekicks_order` | `String` | 37,231 (93.2%) |  |
| `penalties_order` | `String` | 37,342 (93.4%) |  |
| `set_piece_threat` | `String` | 39,962 (100.0%) |  |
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
| `goals_for` | `Float64` | 508 (26.1%) |  |
| `goals_against` | `Float64` | 508 (26.1%) |  |
| `elo` | `Float64` | 1,022 (52.5%) |  |
| `possession` | `Float64` | 588 (30.2%) |  |
| `xg` | `Float64` | 589 (30.2%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `np_xg` | `Float64` | 623 (32.0%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `xg_open_play` | `String` | 617 (31.7%) |  |
| `xg_set_play` | `String` | 617 (31.7%) |  |
| `xgot` | `Float64` | 617 (31.7%) |  |
| `total_shots` | `String` | 582 (29.9%) |  |
| `shots_on_target` | `String` | 582 (29.9%) |  |
| `shots_inside_box` | `String` | 583 (29.9%) |  |
| `shots_outside_box` | `String` | 583 (29.9%) |  |
| `big_chances` | `String` | 583 (29.9%) |  |
| `big_chances_missed` | `String` | 583 (29.9%) |  |
| `touches_in_opposition_box` | `String` | 583 (29.9%) |  |
| `corners` | `String` | 582 (29.9%) |  |
| `accurate_passes` | `String` | 583 (29.9%) |  |
| `accurate_passes_pct` | `String` | 583 (29.9%) |  |
| `accurate_long_balls` | `String` | 583 (29.9%) |  |
| `accurate_long_balls_pct` | `String` | 583 (29.9%) |  |
| `accurate_crosses` | `String` | 583 (29.9%) |  |
| `accurate_crosses_pct` | `String` | 583 (29.9%) |  |
| `tackles_won` | `String` | 592 (30.4%) |  |
| `tackles_won_pct` | `String` | 1,037 (53.2%) |  |
| `interceptions` | `String` | 583 (29.9%) |  |
| `blocks` | `String` | 587 (30.1%) |  |
| `clearances` | `String` | 583 (29.9%) |  |
| `duels_won` | `String` | 587 (30.1%) |  |
| `aerial_duels_won` | `String` | 583 (29.9%) |  |
| `aerial_duels_won_pct` | `String` | 583 (29.9%) |  |
| `ground_duels_won` | `String` | 583 (29.9%) |  |
| `ground_duels_won_pct` | `String` | 584 (30.0%) |  |
| `fouls_committed` | `String` | 583 (29.9%) |  |
| `offsides` | `String` | 583 (29.9%) |  |
| `yellow_cards` | `String` | 585 (30.0%) |  |
| `red_cards` | `String` | 586 (30.1%) |  |
| `keeper_saves` | `String` | 583 (29.9%) |  |
| `successful_dribbles` | `String` | 583 (29.9%) |  |
| `successful_dribbles_pct` | `String` | 583 (29.9%) |  |
| `possession_against` | `String` | 588 (30.2%) |  |
| `xga` | `Float64` | 589 (30.2%) | Expected goals against (opponent xG) on team_match. |
| `np_xg_against` | `String` | 623 (32.0%) |  |
| `xg_open_play_against` | `String` | 617 (31.7%) |  |
| `xg_set_play_against` | `String` | 617 (31.7%) |  |
| `xgot_against` | `String` | 617 (31.7%) |  |
| `shots_conceded` | `String` | 582 (29.9%) |  |
| `sot_conceded` | `String` | 582 (29.9%) |  |
| `shots_inside_box_against` | `String` | 583 (29.9%) |  |
| `shots_outside_box_against` | `String` | 583 (29.9%) |  |
| `big_chances_conceded` | `String` | 583 (29.9%) |  |
| `big_chances_missed_against` | `String` | 583 (29.9%) |  |
| `touches_in_opposition_box_against` | `String` | 583 (29.9%) |  |
| `corners_against` | `String` | 582 (29.9%) |  |
| `accurate_passes_against` | `String` | 583 (29.9%) |  |
| `accurate_passes_pct_against` | `String` | 583 (29.9%) |  |
| `accurate_long_balls_against` | `String` | 583 (29.9%) |  |
| `accurate_long_balls_pct_against` | `String` | 583 (29.9%) |  |
| `accurate_crosses_against` | `String` | 583 (29.9%) |  |
| `accurate_crosses_pct_against` | `String` | 583 (29.9%) |  |
| `tackles_won_against` | `String` | 592 (30.4%) |  |
| `tackles_won_pct_against` | `String` | 1,037 (53.2%) |  |
| `interceptions_against` | `String` | 583 (29.9%) |  |
| `blocks_against` | `String` | 587 (30.1%) |  |
| `clearances_against` | `String` | 583 (29.9%) |  |
| `duels_won_against` | `String` | 587 (30.1%) |  |
| `aerial_duels_won_against` | `String` | 583 (29.9%) |  |
| `aerial_duels_won_pct_against` | `String` | 583 (29.9%) |  |
| `ground_duels_won_against` | `String` | 583 (29.9%) |  |
| `ground_duels_won_pct_against` | `String` | 584 (30.0%) |  |
| `fouls_committed_against` | `String` | 583 (29.9%) |  |
| `offsides_against` | `String` | 583 (29.9%) |  |
| `yellow_cards_against` | `String` | 585 (30.0%) |  |
| `red_cards_against` | `String` | 586 (30.1%) |  |
| `keeper_saves_against` | `String` | 583 (29.9%) |  |
| `successful_dribbles_against` | `String` | 583 (29.9%) |  |
| `successful_dribbles_pct_against` | `String` | 583 (29.9%) |  |
| `kickoff_raw` | `String` | 44 (2.3%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 44 (2.3%) |  |
| `result` | `String` | 508 (26.1%) |  |
| `points` | `Int64` | 508 (26.1%) |  |
| `clean_sheet` | `Boolean` | 508 (26.1%) |  |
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

Rows: **239**. Columns: **12**.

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

