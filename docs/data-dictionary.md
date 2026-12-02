# Data Dictionary

| Table | Column | Type | Rules |
|-------|--------|------|-------|
| users | user_id | INTEGER | PK, auto-increment |
| users | school_id | STRING(9) | UNIQUE, format `2099-XXXX` |
| users | full_name | STRING(100) | NOT NULL |
| users | email | STRING(150) | UNIQUE, valid email |
| users | role | ENUM('player', 'host') | NOT NULL, default 'player' |
| users | password_hash | STRING(60) | bcrypt hash, nullable before M1 |
| users | created_at | DATETIME | NOT NULL, default now |
| users | updated_at | DATETIME | NOT NULL, default now |
| levels | level_id | INTEGER | PK, auto-increment |
| levels | level_number | INTEGER | UNIQUE, check >= 1 |
| levels | name | STRING(100) | NOT NULL |
| levels | pass_score | INTEGER | check between 0-100, default 70 |
| levels | picture | STRING(500) | nullable URL |
| levels | created_at | DATETIME | NOT NULL, default now |
| levels | updated_at | DATETIME | NOT NULL, default now |
| questions | question_id | INTEGER | PK, auto-increment |
| questions | level_id | INTEGER | FK → levels, nullable (legacy) |
| questions | prompt | TEXT | NOT NULL |
| questions | explanation | TEXT | nullable |
| questions | position | INTEGER | default 0 |
| questions | time_limit | INTEGER | check 5-300, default 20 |
| questions | base_points | INTEGER | check 1-10000, default 1000 |
| questions | created_at | DATETIME | NOT NULL, default now |
| questions | updated_at | DATETIME | NOT NULL, default now |
| question_choices | choice_id | INTEGER | PK, auto-increment |
| question_choices | question_id | INTEGER | FK → questions |
| question_choices | choice_text | STRING(255) | NOT NULL |
| question_choices | choice_order | INTEGER | NOT NULL |
| question_choices | is_correct | BOOLEAN | NOT NULL |
| question_choices | created_at | DATETIME | NOT NULL, default now |
| question_choices | updated_at | DATETIME | NOT NULL, default now |
| session_players | session_player_id | INTEGER | PK, auto-increment |
| session_players | session_id | INTEGER | FK → tournament_sessions |
| session_players | player_id | INTEGER | FK → users |
| session_players | nickname | STRING(100) | nullable |
| session_players | score | INTEGER | NOT NULL, default 0 |
| session_players | last_seen_at | DATETIME | nullable |
| tournament_sessions | session_id | INTEGER | PK, auto-increment |
| tournament_sessions | host_id | INTEGER | FK → users |
| tournament_sessions | code | STRING(6) | UNIQUE, format `^[1-9][0-9]{5}$` |
| tournament_sessions | status | ENUM('LOBBY', 'RUNNING', 'CLOSED') | NOT NULL |
| tournament_sessions | max_players | INTEGER | check 2-10 |
| tournament_sessions | started_at | DATETIME | nullable |
| tournament_sessions | ended_at | DATETIME | nullable |
| tournament_sessions | question_started_at | DATETIME | nullable |
| tournament_sessions | current_position | INTEGER | NOT NULL, default 0 |
| answers | id | INTEGER | PK, auto-increment |
| answers | player_id | INTEGER | FK → users |
| answers | question_id | INTEGER | FK → questions |
| answers | choice_id | INTEGER | FK → question_choices |
| answers | is_correct | BOOLEAN | NOT NULL |
| answers | answered_at | DATETIME | NOT NULL, default now |
| answers | created_at | DATETIME | NOT NULL, default now |
| answers | updated_at | DATETIME | NOT NULL, default now |
| runs | run_id | INTEGER | PK, auto-increment |
| runs | session_id | INTEGER | FK → tournament_sessions |
| runs | started_at | DATETIME | nullable |
| runs | ended_at | DATETIME | nullable |
| run_locations | run_location_id | INTEGER | PK, auto-increment |
| run_locations | run_id | INTEGER | FK → runs |
| run_locations | location_id | INTEGER | FK → locations |
| run_locations | order_index | INTEGER | NOT NULL |
| run_locations | completed | BOOLEAN | NOT NULL, default false |
| run_locations | completed_at | DATETIME | nullable |
| locations | location_id | INTEGER | PK, auto-increment |
| locations | name | STRING(100) | NOT NULL |
| locations | energy_reward | INTEGER | NOT NULL, default 0 |
| locations | created_at | DATETIME | NOT NULL, default now |
| locations | updated_at | DATETIME | NOT NULL, default now |
| hosts | host_id | INTEGER | PK, auto-increment |
| hosts | user_id | INTEGER | FK → users, UNIQUE |
| hosts | created_at | DATETIME | NOT NULL, default now |
| hosts | updated_at | DATETIME | NOT NULL, default now |
| players | player_id | INTEGER | PK, auto-increment |
| players | name | STRING(100) | NOT NULL |
| players | created_at | DATETIME | NOT NULL, default now |
| players | updated_at | DATETIME | NOT NULL, default now |
| location_routes | route_id | INTEGER | PK, auto-increment |
| location_routes | location_id | INTEGER | FK → locations |
| location_routes | destination_level_id | INTEGER | FK → levels |
| location_routes | estimated_energy | INTEGER | NOT NULL |
| location_routes | created_at | DATETIME | NOT NULL, default now |
| location_routes | updated_at | DATETIME | NOT NULL, default now |