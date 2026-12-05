# FPL master datasets — data dictionary

Generated `2026-12-05T11:01:15Z`.

Source: public [`olbauday/FPL-Core-Insights`](https://github.com/olbauday/FPL-Core-Insights).

Missing values are null, never filled with zero. `player_id` is season-scoped;
`player_code` and `team_code` are stable. FPL points live on `player_gw`;
`player_match` is the football grain.

## `player_match`

Rows: **23,294**. Columns: **114**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `match_id` | `String` | 0 (0.0%) | Stable match identifier from the source repo. |
| `minutes` | `Float64` | 62 (0.3%) | Minutes played (Opta/match layer). Missing is unknown, not zero. |
| `goals` | `Float64` | 2,205 (9.5%) |  |
| `assists` | `Float64` | 2,283 (9.8%) |  |
| `total_shots` | `Float64` | 4,954 (21.3%) |  |
| `xg` | `Float64` | 5,195 (22.3%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `xa` | `Float64` | 4,057 (17.4%) | Opta expected assists. |
| `shots_on_target` | `Float64` | 4,954 (21.3%) |  |
| `successful_dribbles` | `String` | 7,924 (34.0%) |  |
| `big_chances_missed` | `String` | 8,252 (35.4%) |  |
| `touches_opposition_box` | `Float64` | 2,613 (11.2%) |  |
| `touches` | `Float64` | 1,881 (8.1%) |  |
| `accurate_passes` | `Float64` | 2,285 (9.8%) |  |
| `accurate_passes_percent` | `Float64` | 2,380 (10.2%) |  |
| `chances_created` | `Float64` | 2,265 (9.7%) |  |
| `final_third_passes` | `Float64` | 3,411 (14.6%) |  |
| `accurate_crosses` | `Float64` | 5,365 (23.0%) |  |
| `accurate_crosses_percent` | `Float64` | 5,400 (23.2%) |  |
| `accurate_long_balls` | `Float64` | 4,136 (17.8%) |  |
| `accurate_long_balls_percent` | `Float64` | 4,171 (17.9%) |  |
| `tackles_won` | `Float64` | 1,881 (8.1%) |  |
| `interceptions` | `Float64` | 1,881 (8.1%) |  |
| `recoveries` | `Float64` | 1,881 (8.1%) |  |
| `blocks` | `Float64` | 2,613 (11.2%) |  |
| `clearances` | `Float64` | 1,881 (8.1%) |  |
| `headed_clearances` | `Float64` | 6,033 (25.9%) |  |
| `dribbled_past` | `Float64` | 2,613 (11.2%) |  |
| `duels_won` | `Float64` | 2,927 (12.6%) |  |
| `duels_lost` | `Float64` | 2,972 (12.8%) |  |
| `ground_duels_won` | `Float64` | 2,684 (11.5%) |  |
| `ground_duels_won_percent` | `Float64` | 2,684 (11.5%) |  |
| `aerial_duels_won` | `Float64` | 2,225 (9.6%) |  |
| `aerial_duels_won_percent` | `Float64` | 4,058 (17.4%) |  |
| `was_fouled` | `Float64` | 5,236 (22.5%) |  |
| `fouls_committed` | `Float64` | 1,881 (8.1%) |  |
| `saves` | `Float64` | 7,520 (32.3%) |  |
| `goals_conceded` | `Float64` | 7,520 (32.3%) |  |
| `xgot_faced` | `String` | 7,901 (33.9%) |  |
| `goals_prevented` | `String` | 7,901 (33.9%) |  |
| `sweeper_actions` | `Float64` | 7,848 (33.7%) |  |
| `gk_accurate_passes` | `Float64` | 7,848 (33.7%) |  |
| `gk_accurate_long_balls` | `Float64` | 7,852 (33.7%) |  |
| `dispossessed` | `String` | 2,598 (11.2%) |  |
| `high_claim` | `Float64` | 7,848 (33.7%) |  |
| `saves_inside_box` | `Float64` | 7,848 (33.7%) |  |
| `offsides` | `String` | 8,252 (35.4%) |  |
| `successful_dribbles_percent` | `String` | 7,959 (34.2%) |  |
| `tackles_won_percent` | `String` | 7,959 (34.2%) |  |
| `xgot` | `Float64` | 6,695 (28.7%) |  |
| `tackles` | `String` | 7,924 (34.0%) |  |
| `start_min` | `Int64` | 1,928 (8.3%) |  |
| `finish_min` | `Int64` | 1,928 (8.3%) |  |
| `team_goals_conceded` | `Int64` | 314 (1.3%) |  |
| `penalties_scored` | `Float64` | 46 (0.2%) |  |
| `penalties_missed` | `Int64` | 21 (0.1%) |  |
| `top_speed` | `String` | 16,506 (70.9%) |  |
| `distance_covered` | `String` | 16,506 (70.9%) |  |
| `walking_distance` | `String` | 20,509 (88.0%) |  |
| `running_distance` | `String` | 16,506 (70.9%) |  |
| `sprinting_distance` | `String` | 16,681 (71.6%) |  |
| `number_of_sprints` | `String` | 16,852 (72.3%) |  |
| `defensive_contributions` | `String` | 8,454 (36.3%) |  |
| `player_code` | `Int64` | 0 (0.0%) | Stable cross-season player identity. |
| `web_name` | `String` | 0 (0.0%) |  |
| `position` | `String` | 0 (0.0%) |  |
| `team_code` | `Int64` | 0 (0.0%) | Stable club code (teams.code), not season id. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `competition` | `String` | 0 (0.0%) | Tournament folder name. Dashboard filters; ingest keeps every competition. |
| `home_team` | `Int64` | 1,875 (8.0%) |  |
| `away_team` | `Int64` | 2,235 (9.6%) |  |
| `home_score` | `Float64` | 0 (0.0%) |  |
| `away_score` | `Float64` | 0 (0.0%) |  |
| `finished` | `Boolean` | 0 (0.0%) |  |
| `kickoff_raw` | `String` | 749 (3.2%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `match_gw` | `Int64` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 749 (3.2%) |  |
| `is_home` | `Boolean` | 1,875 (8.0%) | True if the row's team/player is the home side. |
| `opponent_code` | `Int64` | 4,279 (18.4%) | Opponent club code. |
| `team_goals_for` | `Float64` | 253 (1.1%) |  |
| `team_goals_against` | `Float64` | 253 (1.1%) |  |
| `venue` | `String` | 0 (0.0%) | H or A. |
| `result` | `String` | 253 (1.1%) |  |
| `started` | `Boolean` | 9,794 (42.0%) |  |
| `formation` | `String` | 9,794 (42.0%) |  |
| `lineup_status` | `String` | 9,794 (42.0%) |  |
| `lineup_team_code` | `Int64` | 9,794 (42.0%) |  |
| `rating` | `Float64` | 10,717 (46.0%) |  |
| `yellow_cards` | `Float64` | 10,478 (45.0%) |  |
| `red_cards` | `Float64` | 10,478 (45.0%) |  |
| `np_xg` | `Float64` | 15,277 (65.6%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `set_piece_xg` | `Float64` | 15,277 (65.6%) | Shot-model xG on set-piece situations. |
| `open_play_xg` | `Float64` | 15,277 (65.6%) | Shot-model xG on open-play situations. |
| `penalty_shots` | `UInt32` | 15,277 (65.6%) |  |
| `own_goals` | `Float64` | 1,042 (4.5%) |  |
| `season` | `String` | 0 (0.0%) | Season folder name (YYYY-YYYY). |
| `corners` | `String` | 23,294 (100.0%) |  |
| `fpl_points` | `Float64` | 1,042 (4.5%) | FPL gameweek points attached for convenience. Authoritative series is player_gw. Do not sum on DGW rows. |
| `bonus` | `Float64` | 1,042 (4.5%) |  |
| `bps` | `Float64` | 1,042 (4.5%) |  |
| `now_cost` | `Float64` | 1,042 (4.5%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 1,042 (4.5%) |  |
| `form` | `Float64` | 1,042 (4.5%) |  |
| `penalties_order` | `String` | 20,859 (89.5%) |  |
| `direct_freekicks_order` | `String` | 20,700 (88.9%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 19,826 (85.1%) |  |
| `status` | `String` | 1,042 (4.5%) |  |
| `gw_match_index` | `Int64` | 0 (0.0%) | 1-based index of this match within the player's GW. |
| `gw_match_count` | `UInt32` | 0 (0.0%) | Player-match rows for this player in the GW (all competitions). |
| `is_dgw` | `Boolean` | 0 (0.0%) | True when the player has 2+ Premier League matches in this GW. |
| `source_commit` | `String` | 0 (0.0%) | Git SHA of olbauday/FPL-Core-Insights at ingest. |
| `ingested_at_utc` | `String` | 0 (0.0%) | UTC timestamp of this pipeline run. |
| `source_files` | `String` | 0 (0.0%) | Source files contributing to the row (truncated list). |

## `player_gw`

Rows: **38,600**. Columns: **52**.

| Column | Dtype | Nulls | Notes |
|---|---|---:|---|
| `player_id` | `Int64` | 0 (0.0%) | Season-scoped FPL player id. Do not join across seasons. |
| `gw` | `Int64` | 0 (0.0%) | FPL gameweek from the GW folder number (includes 0 for pre-season). |
| `web_name` | `String` | 0 (0.0%) |  |
| `status` | `String` | 0 (0.0%) |  |
| `news` | `String` | 25,322 (65.6%) |  |
| `now_cost` | `Float64` | 0 (0.0%) | FPL price in £m as a decimal (e.g. 7.0). Do not divide by 10. |
| `selected_by_percent` | `Float64` | 0 (0.0%) |  |
| `form` | `Float64` | 0 (0.0%) |  |
| `event_points` | `Int64` | 0 (0.0%) |  |
| `total_points` | `Int64` | 0 (0.0%) |  |
| `bonus` | `Float64` | 0 (0.0%) |  |
| `bps` | `Float64` | 0 (0.0%) |  |
| `points_per_game` | `String` | 6,016 (15.6%) |  |
| `ep_next` | `Float64` | 1 (0.0%) |  |
| `ep_this` | `Float64` | 0 (0.0%) |  |
| `transfers_in_event` | `Int64` | 0 (0.0%) |  |
| `transfers_out_event` | `Int64` | 0 (0.0%) |  |
| `corners_and_indirect_freekicks_order` | `String` | 35,218 (91.2%) |  |
| `direct_freekicks_order` | `String` | 36,015 (93.3%) |  |
| `penalties_order` | `String` | 36,111 (93.6%) |  |
| `set_piece_threat` | `String` | 38,600 (100.0%) |  |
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
| `goals_for` | `Float64` | 538 (27.9%) |  |
| `goals_against` | `Float64` | 538 (27.9%) |  |
| `elo` | `Float64` | 1,002 (52.0%) |  |
| `possession` | `Float64` | 618 (32.1%) |  |
| `xg` | `Float64` | 619 (32.1%) | Opta/match-layer expected goals. Distinct from FPL expected_goals and shot-model xG. |
| `np_xg` | `Float64` | 653 (33.9%) | Non-penalty xG from FPL-Core shots (situation != penalty) joined on match_id + player_id. Serving fills gaps with xG − 0.79 × penalties_scored when the shot join is null. |
| `xg_open_play` | `String` | 647 (33.6%) |  |
| `xg_set_play` | `String` | 647 (33.6%) |  |
| `xgot` | `Float64` | 647 (33.6%) |  |
| `total_shots` | `String` | 612 (31.7%) |  |
| `shots_on_target` | `String` | 612 (31.7%) |  |
| `shots_inside_box` | `String` | 613 (31.8%) |  |
| `shots_outside_box` | `String` | 613 (31.8%) |  |
| `big_chances` | `String` | 613 (31.8%) |  |
| `big_chances_missed` | `String` | 613 (31.8%) |  |
| `touches_in_opposition_box` | `String` | 613 (31.8%) |  |
| `corners` | `String` | 612 (31.7%) |  |
| `accurate_passes` | `String` | 613 (31.8%) |  |
| `accurate_passes_pct` | `String` | 613 (31.8%) |  |
| `accurate_long_balls` | `String` | 613 (31.8%) |  |
| `accurate_long_balls_pct` | `String` | 613 (31.8%) |  |
| `accurate_crosses` | `String` | 613 (31.8%) |  |
| `accurate_crosses_pct` | `String` | 613 (31.8%) |  |
| `tackles_won` | `String` | 622 (32.3%) |  |
| `tackles_won_pct` | `String` | 1,017 (52.7%) |  |
| `interceptions` | `String` | 613 (31.8%) |  |
| `blocks` | `String` | 617 (32.0%) |  |
| `clearances` | `String` | 613 (31.8%) |  |
| `duels_won` | `String` | 617 (32.0%) |  |
| `aerial_duels_won` | `String` | 613 (31.8%) |  |
| `aerial_duels_won_pct` | `String` | 613 (31.8%) |  |
| `ground_duels_won` | `String` | 613 (31.8%) |  |
| `ground_duels_won_pct` | `String` | 614 (31.8%) |  |
| `fouls_committed` | `String` | 613 (31.8%) |  |
| `offsides` | `String` | 613 (31.8%) |  |
| `yellow_cards` | `String` | 615 (31.9%) |  |
| `red_cards` | `String` | 616 (32.0%) |  |
| `keeper_saves` | `String` | 613 (31.8%) |  |
| `successful_dribbles` | `String` | 613 (31.8%) |  |
| `successful_dribbles_pct` | `String` | 613 (31.8%) |  |
| `possession_against` | `String` | 618 (32.1%) |  |
| `xga` | `Float64` | 619 (32.1%) | Expected goals against (opponent xG) on team_match. |
| `np_xg_against` | `String` | 653 (33.9%) |  |
| `xg_open_play_against` | `String` | 647 (33.6%) |  |
| `xg_set_play_against` | `String` | 647 (33.6%) |  |
| `xgot_against` | `String` | 647 (33.6%) |  |
| `shots_conceded` | `String` | 612 (31.7%) |  |
| `sot_conceded` | `String` | 612 (31.7%) |  |
| `shots_inside_box_against` | `String` | 613 (31.8%) |  |
| `shots_outside_box_against` | `String` | 613 (31.8%) |  |
| `big_chances_conceded` | `String` | 613 (31.8%) |  |
| `big_chances_missed_against` | `String` | 613 (31.8%) |  |
| `touches_in_opposition_box_against` | `String` | 613 (31.8%) |  |
| `corners_against` | `String` | 612 (31.7%) |  |
| `accurate_passes_against` | `String` | 613 (31.8%) |  |
| `accurate_passes_pct_against` | `String` | 613 (31.8%) |  |
| `accurate_long_balls_against` | `String` | 613 (31.8%) |  |
| `accurate_long_balls_pct_against` | `String` | 613 (31.8%) |  |
| `accurate_crosses_against` | `String` | 613 (31.8%) |  |
| `accurate_crosses_pct_against` | `String` | 613 (31.8%) |  |
| `tackles_won_against` | `String` | 622 (32.3%) |  |
| `tackles_won_pct_against` | `String` | 1,017 (52.7%) |  |
| `interceptions_against` | `String` | 613 (31.8%) |  |
| `blocks_against` | `String` | 617 (32.0%) |  |
| `clearances_against` | `String` | 613 (31.8%) |  |
| `duels_won_against` | `String` | 617 (32.0%) |  |
| `aerial_duels_won_against` | `String` | 613 (31.8%) |  |
| `aerial_duels_won_pct_against` | `String` | 613 (31.8%) |  |
| `ground_duels_won_against` | `String` | 613 (31.8%) |  |
| `ground_duels_won_pct_against` | `String` | 614 (31.8%) |  |
| `fouls_committed_against` | `String` | 613 (31.8%) |  |
| `offsides_against` | `String` | 613 (31.8%) |  |
| `yellow_cards_against` | `String` | 615 (31.9%) |  |
| `red_cards_against` | `String` | 616 (32.0%) |  |
| `keeper_saves_against` | `String` | 613 (31.8%) |  |
| `successful_dribbles_against` | `String` | 613 (31.8%) |  |
| `successful_dribbles_pct_against` | `String` | 613 (31.8%) |  |
| `kickoff_raw` | `String` | 44 (2.3%) |  |
| `tournament` | `String` | 0 (0.0%) |  |
| `kickoff_utc` | `String` | 44 (2.3%) |  |
| `result` | `String` | 538 (27.9%) |  |
| `points` | `Int64` | 538 (27.9%) |  |
| `clean_sheet` | `Boolean` | 538 (27.9%) |  |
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

Rows: **253**. Columns: **12**.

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

