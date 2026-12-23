# FPL master datasets — data dictionary

Generated `2026-12-23T12:31:39Z`.

Source: public [`olbauday/FPL-Core-Insights`](https://github.com/olbauday/FPL-Core-Insights).

Missing values are null, never filled with zero. `player_id` is season-scoped;
`player_code` and `team_code` are stable. FPL points live on `player_gw`;
`player_match` is the football grain.

## `player_match`

Rows: **24,808**. Columns: **114**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `match_id` | `String` | 0 (0.0%) | Stable match identifier from the source repo. |
| `minutes` | `Float64` | 62 (0.2%) | Minutes played (Opta/match layer). Missing is unknown, not zero. |
| `goals` | `Float64` | 2,631 (10.6%) |  |
| `assists` | `Float64` | 2,709 (10.9%) |  |
| `total_shots` | `Float64` | 5,888 (23.7%) |  |
| `xg` | `Float64` | 6,129 (24.7%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `xa` | `Float64` | 4,749 (19.1%) | Opta expected assists. |
| `shots_on_target` | `Float64` | 5,888 (23.7%) |  |
| `successful_dribbles` | `String` | 9,438 (38.0%) |  |
| `big_chances_missed` | `String` | 9,766 (39.4%) |  |
| `touches_opposition_box` | `Float64` | 3,039 (12.3%) |  |
| `touches` | `Float64` | 2,230 (9.0%) |  |
| `accurate_passes` | `Float64` | 2,711 (10.9%) |  |
| `accurate_passes_percent` | `Float64` | 2,818 (11.4%) |  |
| `chances_created` | `Float64` | 2,690 (10.8%) |  |
| `final_third_passes` | `Float64` | 3,995 (16.1%) |  |
| `accurate_crosses` | `Float64` | 6,390 (25.8%) |  |
| `accurate_crosses_percent` | `Float64` | 6,425 (25.9%) |  |
| `accurate_long_balls` | `Float64` | 4,889 (19.7%) |  |
| `accurate_long_balls_percent` | `Float64` | 4,924 (19.8%) |  |
| `tackles_won` | `Float64` | 2,230 (9.0%) |  |
| `interceptions` | `Float64` | 2,230 (9.0%) |  |
| `recoveries` | `Float64` | 2,230 (9.0%) |  |
| `blocks` | `Float64` | 3,039 (12.3%) |  |
| `clearances` | `Float64` | 2,230 (9.0%) |  |
| `headed_clearances` | `Float64` | 7,094 (28.6%) |  |
| `dribbled_past` | `Float64` | 3,039 (12.3%) |  |
| `duels_won` | `Float64` | 3,476 (14.0%) |  |
| `duels_lost` | `Float64` | 3,527 (14.2%) |  |
| `ground_duels_won` | `Float64` | 3,182 (12.8%) |  |
| `ground_duels_won_percent` | `Float64` | 3,182 (12.8%) |  |
| `aerial_duels_won` | `Float64` | 2,627 (10.6%) |  |
| `aerial_duels_won_percent` | `Float64` | 4,771 (19.2%) |  |
| `was_fouled` | `Float64` | 6,219 (25.1%) |  |
| `fouls_committed` | `Float64` | 2,230 (9.0%) |  |
| `saves` | `Float64` | 8,957 (36.1%) |  |
| `goals_conceded` | `Float64` | 8,957 (36.1%) |  |
| `xgot_faced` | `String` | 9,340 (37.6%) |  |
| `goals_prevented` | `String` | 9,340 (37.6%) |  |
| `sweeper_actions` | `Float64` | 9,285 (37.4%) |  |
| `gk_accurate_passes` | `Float64` | 9,285 (37.4%) |  |
| `gk_accurate_long_balls` | `Float64` | 9,289 (37.4%) |  |
| `dispossessed` | `String` | 3,024 (12.2%) |  |
| `high_claim` | `Float64` | 9,285 (37.4%) |  |
| `saves_inside_box` | `Float64` | 9,285 (37.4%) |  |
| `offsides` | `String` | 9,766 (39.4%) |  |
| `successful_dribbles_percent` | `String` | 9,473 (38.2%) |  |
| `tackles_won_percent` | `String` | 9,473 (38.2%) |  |
| `xgot` | `Float64` | 7,929 (32.0%) |  |
| `tackles` | `String` | 9,438 (38.0%) |  |
| `start_min` | `Int64` | 2,277 (9.2%) |  |
| `finish_min` | `Int64` | 2,277 (9.2%) |  |
| `team_goals_conceded` | `Int64` | 314 (1.3%) |  |
| `penalties_scored` | `Float64` | 46 (0.2%) |  |
| `penalties_missed` | `Int64` | 21 (0.1%) |  |
| `top_speed` | `String` | 17,087 (68.9%) |  |
| `distance_covered` | `String` | 17,087 (68.9%) |  |
| `walking_distance` | `String` | 22,006 (88.7%) |  |
| `running_distance` | `String` | 17,087 (68.9%) |  |
| `sprinting_distance` | `String` | 17,303 (69.7%) |  |
| `number_of_sprints` | `String` | 17,509 (70.6%) |  |
| `defensive_contributions` | `String` | 9,968 (40.2%) |  |
| `player_code` | `Int64` | 0 (0.0%) | Stable cross-season player identity. |
| `web_name` | `String` | 0 (0.0%) |  |
| `position` | `String` | 0 (0.0%) |  |
| `team_code` | `Int64` | 0 (0.0%) | Stable club code (teams.code), not season id. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `competition` | `String` | 0 (0.0%) | Tournament folder name. Dashboard filters; ingest keeps every competition. |
| `home_team` | `Int64` | 1,974 (8.0%) |  |
| `away_team` | `Int64` | 2,384 (9.6%) |  |
| `home_score` | `Float64` | 0 (0.0%) |  |
| `away_score` | `Float64` | 0 (0.0%) |  |
| `finished` | `Boolean` | 0 (0.0%) |  |
| `kickoff_raw` | `String` | 749 (3.0%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `match_gw` | `Int64` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 749 (3.0%) |  |
| `is_home` | `Boolean` | 1,974 (8.0%) | True if the row's team/player is the home side. |
| `opponent_code` | `Int64` | 4,527 (18.2%) | Opponent club code. |
| `team_goals_for` | `Float64` | 253 (1.0%) |  |
| `team_goals_against` | `Float64` | 253 (1.0%) |  |
| `venue` | `String` | 0 (0.0%) | H or A. |
| `result` | `String` | 253 (1.0%) |  |
| `started` | `Boolean` | 11,308 (45.6%) |  |
| `formation` | `String` | 11,308 (45.6%) |  |
| `lineup_status` | `String` | 11,308 (45.6%) |  |
| `lineup_team_code` | `Int64` | 11,308 (45.6%) |  |
| `rating` | `Float64` | 12,231 (49.3%) |  |
| `yellow_cards` | `Float64` | 11,992 (48.3%) |  |
| `red_cards` | `Float64` | 11,992 (48.3%) |  |
| `np_xg` | `Float64` | 16,386 (66.1%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `set_piece_xg` | `Float64` | 16,386 (66.1%) | Shot-model xG on set-piece situations. |
| `open_play_xg` | `Float64` | 16,386 (66.1%) | Shot-model xG on open-play situations. |
| `penalty_shots` | `UInt32` | 16,386 (66.1%) |  |
| `own_goals` | `Float64` | 1,046 (4.2%) |  |
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `corners` | `String` | 24,808 (100.0%) |  |
| `fpl_points` | `Float64` | 1,046 (4.2%) | FPL gameweek points attached for convenience. Authoritative series is player_gw. Do not sum on DGW rows. |
| `bonus` | `Float64` | 1,046 (4.2%) |  |
| `bps` | `Float64` | 1,046 (4.2%) |  |
| `now_cost` | `Float64` | 1,046 (4.2%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 1,046 (4.2%) |  |
| `form` | `Float64` | 1,046 (4.2%) |  |
| `penalties_order` | `String` | 22,170 (89.4%) |  |
| `direct_freekicks_order` | `String` | 21,989 (88.6%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 21,034 (84.8%) |  |
| `status` | `String` | 1,046 (4.2%) |  |
| `gw_match_index` | `Int64` | 0 (0.0%) | 1-based index of this match within the player's GW. |
| `gw_match_count` | `UInt32` | 0 (0.0%) | Player-match rows for this player in the GW (all competitions). |
| `is_dgw` | `Boolean` | 0 (0.0%) | True when the player has 2+ Premier League matches in this GW. |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `player_gw`

Rows: **40,648**. Columns: **52**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `web_name` | `String` | 0 (0.0%) |  |
| `status` | `String` | 0 (0.0%) |  |
| `news` | `String` | 26,747 (65.8%) |  |
| `now_cost` | `Float64` | 0 (0.0%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 0 (0.0%) |  |
| `form` | `Float64` | 0 (0.0%) |  |
| `event_points` | `Int64` | 0 (0.0%) |  |
| `total_points` | `Int64` | 0 (0.0%) |  |
| `bonus` | `Float64` | 0 (0.0%) |  |
| `bps` | `Float64` | 0 (0.0%) |  |
| `points_per_game` | `String` | 6,016 (14.8%) |  |
| `ep_next` | `Float64` | 1 (0.0%) |  |
| `ep_this` | `Float64` | 0 (0.0%) |  |
| `transfers_in_event` | `Int64` | 0 (0.0%) |  |
| `transfers_out_event` | `Int64` | 0 (0.0%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 36,989 (91.0%) |  |
| `direct_freekicks_order` | `String` | 37,843 (93.1%) |  |
| `penalties_order` | `String` | 37,962 (93.4%) |  |
| `set_piece_threat` | `String` | 40,648 (100.0%) |  |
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

Rows: **1,956**. Columns: **115**.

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
| `goals_for` | `Float64` | 490 (25.1%) |  |
| `goals_against` | `Float64` | 490 (25.1%) |  |
| `elo` | `Float64` | 1,030 (52.7%) |  |
| `possession` | `Float64` | 570 (29.1%) |  |
| `xg` | `Float64` | 571 (29.2%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `np_xg` | `Float64` | 605 (30.9%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `xg_open_play` | `String` | 599 (30.6%) |  |
| `xg_set_play` | `String` | 599 (30.6%) |  |
| `xgot` | `Float64` | 599 (30.6%) |  |
| `total_shots` | `String` | 564 (28.8%) |  |
| `shots_on_target` | `String` | 564 (28.8%) |  |
| `shots_inside_box` | `String` | 565 (28.9%) |  |
| `shots_outside_box` | `String` | 565 (28.9%) |  |
| `big_chances` | `String` | 565 (28.9%) |  |
| `big_chances_missed` | `String` | 565 (28.9%) |  |
| `touches_in_opposition_box` | `String` | 565 (28.9%) |  |
| `corners` | `String` | 564 (28.8%) |  |
| `accurate_passes` | `String` | 565 (28.9%) |  |
| `accurate_passes_pct` | `String` | 565 (28.9%) |  |
| `accurate_long_balls` | `String` | 565 (28.9%) |  |
| `accurate_long_balls_pct` | `String` | 565 (28.9%) |  |
| `accurate_crosses` | `String` | 565 (28.9%) |  |
| `accurate_crosses_pct` | `String` | 565 (28.9%) |  |
| `tackles_won` | `String` | 574 (29.3%) |  |
| `tackles_won_pct` | `String` | 1,045 (53.4%) |  |
| `interceptions` | `String` | 565 (28.9%) |  |
| `blocks` | `String` | 569 (29.1%) |  |
| `clearances` | `String` | 565 (28.9%) |  |
| `duels_won` | `String` | 569 (29.1%) |  |
| `aerial_duels_won` | `String` | 565 (28.9%) |  |
| `aerial_duels_won_pct` | `String` | 565 (28.9%) |  |
| `ground_duels_won` | `String` | 565 (28.9%) |  |
| `ground_duels_won_pct` | `String` | 566 (28.9%) |  |
| `fouls_committed` | `String` | 565 (28.9%) |  |
| `offsides` | `String` | 565 (28.9%) |  |
| `yellow_cards` | `String` | 567 (29.0%) |  |
| `red_cards` | `String` | 568 (29.0%) |  |
| `keeper_saves` | `String` | 565 (28.9%) |  |
| `successful_dribbles` | `String` | 565 (28.9%) |  |
| `successful_dribbles_pct` | `String` | 565 (28.9%) |  |
| `possession_against` | `String` | 570 (29.1%) |  |
| `xga` | `Float64` | 571 (29.2%) | Expected goals against (opponent xG) on team_match. |
| `np_xg_against` | `String` | 605 (30.9%) |  |
| `xg_open_play_against` | `String` | 599 (30.6%) |  |
| `xg_set_play_against` | `String` | 599 (30.6%) |  |
| `xgot_against` | `String` | 599 (30.6%) |  |
| `shots_conceded` | `String` | 564 (28.8%) |  |
| `sot_conceded` | `String` | 564 (28.8%) |  |
| `shots_inside_box_against` | `String` | 565 (28.9%) |  |
| `shots_outside_box_against` | `String` | 565 (28.9%) |  |
| `big_chances_conceded` | `String` | 565 (28.9%) |  |
| `big_chances_missed_against` | `String` | 565 (28.9%) |  |
| `touches_in_opposition_box_against` | `String` | 565 (28.9%) |  |
| `corners_against` | `String` | 564 (28.8%) |  |
| `accurate_passes_against` | `String` | 565 (28.9%) |  |
| `accurate_passes_pct_against` | `String` | 565 (28.9%) |  |
| `accurate_long_balls_against` | `String` | 565 (28.9%) |  |
| `accurate_long_balls_pct_against` | `String` | 565 (28.9%) |  |
| `accurate_crosses_against` | `String` | 565 (28.9%) |  |
| `accurate_crosses_pct_against` | `String` | 565 (28.9%) |  |
| `tackles_won_against` | `String` | 574 (29.3%) |  |
| `tackles_won_pct_against` | `String` | 1,045 (53.4%) |  |
| `interceptions_against` | `String` | 565 (28.9%) |  |
| `blocks_against` | `String` | 569 (29.1%) |  |
| `clearances_against` | `String` | 565 (28.9%) |  |
| `duels_won_against` | `String` | 569 (29.1%) |  |
| `aerial_duels_won_against` | `String` | 565 (28.9%) |  |
| `aerial_duels_won_pct_against` | `String` | 565 (28.9%) |  |
| `ground_duels_won_against` | `String` | 565 (28.9%) |  |
| `ground_duels_won_pct_against` | `String` | 566 (28.9%) |  |
| `fouls_committed_against` | `String` | 565 (28.9%) |  |
| `offsides_against` | `String` | 565 (28.9%) |  |
| `yellow_cards_against` | `String` | 567 (29.0%) |  |
| `red_cards_against` | `String` | 568 (29.0%) |  |
| `keeper_saves_against` | `String` | 565 (28.9%) |  |
| `successful_dribbles_against` | `String` | 565 (28.9%) |  |
| `successful_dribbles_pct_against` | `String` | 565 (28.9%) |  |
| `kickoff_raw` | `String` | 44 (2.2%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 44 (2.2%) |  |
| `result` | `String` | 490 (25.1%) |  |
| `points` | `Int64` | 490 (25.1%) |  |
| `clean_sheet` | `Boolean` | 490 (25.1%) |  |
| `venue` | `String` | 0 (0.0%) | H or A. |
| `travel_distance_km` | `String` | 1,860 (95.1%) |  |
| `weather_description` | `String` | 1,884 (96.3%) |  |
| `temperature_c` | `String` | 1,860 (95.1%) |  |
| `wind_speed` | `String` | 1,860 (95.1%) |  |
| `pitch_condition` | `String` | 1,860 (95.1%) |  |
| `is_local_derby` | `Boolean` | 1,082 (55.3%) |  |
| `is_neutral_ground` | `Boolean` | 1,082 (55.3%) |  |
| `lineup_status` | `String` | 1,082 (55.3%) |  |
| `strength` | `Float64` | 1,031 (52.7%) |  |
| `strength_overall_home` | `Float64` | 0 (0.0%) |  |
| `strength_overall_away` | `Float64` | 0 (0.0%) |  |
| `strength_attack_home` | `Float64` | 1,031 (52.7%) |  |
| `strength_attack_away` | `Float64` | 1,031 (52.7%) |  |
| `strength_defence_home` | `Float64` | 1,031 (52.7%) |  |
| `strength_defence_away` | `Float64` | 1,031 (52.7%) |  |
| `home_shot_model_xg` | `Float64` | 1,196 (61.1%) |  |
| `away_shot_model_xg` | `Float64` | 1,196 (61.1%) |  |
| `incident_timing_coverage` | `String` | 1,196 (61.1%) |  |
| `unlocated_card_count` | `Int64` | 1,196 (61.1%) |  |
| `quarantined_incident_count` | `Int64` | 1,196 (61.1%) |  |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `fixtures`

Rows: **231**. Columns: **12**.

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

