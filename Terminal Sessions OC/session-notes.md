# Session notes: CS313 weeks 11-18 build

Updated: 2026-11-30 (checkpoint requested at ~90%)
Repo: `/home/ndrw/Documents/My Repo/scholars-run-api-main/`
Instructions: `/home/ndrw/Documents/My Repo/OPENCODE_CS313_Weeks11-18_Instructions.md`
Backup dir: `/home/ndrw/scholars-backup/`
Audit worktree: `/home/ndrw/scholars-backup/audit-wt/`

## Current state

Main worktree:
- Branch: `feature/auth`
- HEAD: `e2491b1`
- No upstream; not pushed.
- Dirty; no staged files.
- Modified: `.env.example`, `package.json`, `src/app.js`, `src/config/database.js`, `src/config/env.js`, `src/config/game-info.js`, `src/controllers/results.controller.js`, `src/errors/constraint-map.js`, `src/models/index.js`, `src/routes/index.js`.
- Untracked: `Terminal Sessions OC/`, `db/migrations/20261130000001-add-password-to-users.js`, `db/migrations/20261130000004-add-user-id-to-session-players.js`, `db/seeders/20261130000002-seed-users.js`, `db/seeders/20261130000003-demo-passwords.js`, auth controller/routes/service/validator.

Audit worktree:
- Branch: `fix/audit-cleanup`
- HEAD: `3dacec2`, ahead of `origin/main` by 4, clean.
- Commits:
  - `99c7e42 chore: fill in author and developer metadata`
  - `f84efa8 fix: read HUB_API_KEY in results controller`
  - `3dacec2 fix: track executed seeders with Sequelize storage`

Other git facts:
- `feature/auth` is 3 commits ahead of `main` (`81c7430`): `2fe16d6`, `4fb7471`, `e2491b1`.
- 16 non-merge commits; 15 typed; 1 untyped: `f7f509c Initial commit`, already on `origin/main`.
- Only PR #1 merged. No push, no new PR, no merge.
- Workflow SHA-256 official: `3924b1e05452b99a4e59f2f1d28cf2d6b401721b5ddac38e5246f8016454637c`.

## Differences from the earlier notes

- Audit branch advanced from `f84efa8` to `3dacec2`; now ahead 4, not 3.
- Main worktree now also modifies `src/config/database.js` (seederStorage test).
- Main worktree now has untracked `Terminal Sessions OC/` (this notes folder).
- Real check improved from 28 passed/21 failed to 29 passed/20 failed because D now passes.
- `~/scholars-backup/SESSION-NOTES.md` does not exist. Equivalent copies:
  - `/home/ndrw/Documents/My Repo/SESSION-NOTES.md`
  - `/home/ndrw/scholars-backup/audit-notes.md`
  - `/home/ndrw/Documents/My Repo/scholars-run-api-main/Terminal Sessions OC/session-notes.md`

## D: seed twice — DONE

Change:
- Added `seederStorage: 'sequelize'` to `src/config/database.js` in main worktree and audit worktree.
- Audit commit: `3dacec2 fix: track executed seeders with Sequelize storage`.

Verification:
- Printed DB name before use: `scholars_run_api_check`.
- `DB_NAME=scholars_run_api_check npm run check` -> D passes:
  - "Seeding a second time changes nothing" is green.
- `DB_NAME=scholars_run_api_check npm run db:reset` still works: wipes, migrates, seeds all 13 seeders.
- Nothing relies on seeders re-running:
  - `tests/setup/global-setup.js` wipes before `db:seed:all`.
  - `scripts/ci-check.js` wipes before both seed runs (lines 420, 470).
  - `db:reset` wipes before seed.
  - Standalone `db:seed:all` now skips already-recorded seeders, which is the intended behavior.
- Logs: `~/scholars-backup/check-seederstorage.log`, `~/scholars-backup/db-reset-seederstorage.log`.

## F: /results — read-only analysis, NO CODE CHANGED

Exact conditions in `scripts/ci-check.js` section F (lines 268-303):

Top level (with `X-Hub-Key`):
- Status 200.
- `game` is a string exactly equal to the `/game-info` slug (`scholars-run`).
- `generated_at` passes `Date.parse` (ISO date/time).
- `results` is an array.

Each game:
- `session_code` matches `^[1-9][0-9]{5}$` (six digits, no leading zero).
- `ended_at` passes `Date.parse`.
- `players` is a non-empty array.
- Each player has: `school_id` string, `nickname` string, `score` number, `completed` boolean.
- `podium` is an array; every podium item has `rank` 1 to 3.

`?since=`:
- `GET /results?since=2999-01-01T00:00:00Z` with key must answer 200 and `results` must be an empty array.
- `GET /results?since=not-a-date` must answer 400 with `{ error: { code, message } }`.

Completed-players line:
- It finds a game in the current `/results` response with at least 3 players where `completed === true`.
- This check runs against the seeded database before the Postman collection. It is not satisfied by a game played later in the collection; line J handles that with `?since=`.
- Current README rule says every closed game reports `completed: false`, `rank: null`, `podium: []` because no answers are stored.
- Therefore M3 gameplay alone will NOT make this line pass. It needs a seeded CLOSED game with 3+ players that `/results` reports as completed, which conflicts with the current README rule unless that rule is changed or the results logic uses stored answers. This needs the student's decision.

Current code:
- `src/controllers/results.controller.js` reads `HUB_API_KEY` (uncommitted in main, committed on audit branch).
- `src/services/results.service.js` still returns the Week 11 array shape: `code`, `status`, `completed`, `rank`, `podium`; no top-level wrapper, no players, no `since` handling.
- Do not change until the student decides.

## .env.example and src/config/env.js — local-only, do not commit

Current uncommitted local changes:
- `.env.example`: `DB_PORT=5433`, `DB_PASSWORD=` (empty).
- `src/config/env.js`: removed `DB_PASSWORD` from `REQUIRED`.

Recommendation:
- `DB_PORT=5433` is this machine's local Postgres port; not for everyone. Do not commit.
- Empty `DB_PASSWORD` and removing it from REQUIRED are local-only; not for everyone. Do not commit.
- `.env.example` should keep the generic default (`DB_PORT=5432`) and a placeholder password (`DB_PASSWORD=change-me`).
- `src/config/env.js` should keep `DB_PASSWORD` required unless the whole team deliberately uses passwordless local Postgres.
- Local `.env` is ignored; JWT secret length 64, JWT_EXPIRES_IN 1h, CORS_ORIGINS 1 entry, HUB key present. No values printed.

## Author and developer values — awaiting student confirmation

- `package.json` author: `Mark Andrew C. Catamora <markandrewcondacatamora@gmail.com>`
- `src/config/game-info.js` developer: `aizen-cmyk`

Nothing pushed. If the student says either is wrong, fix with `git commit --amend` on the audit branch.

## H register 409 — cause identified, NOT fixed

Request made against `DB_NAME=scholars_run_api_check`, port 3105:
```
POST /api/v1/auth/register
{"school_id":"2099-9901","full_name":"Check Account","email":"check.account@cs313.test","password":"Check-Pass-2026","role":"ADMIN"}
```

Full response:
```
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8
Content-Length: 94

{"error":{"code":"CONFLICT","message":"That change conflicts with data that already exists."}}
```

Matching ci-check H conditions:
- Lines 322-330: uses `CHECK_ID = '2099-9901'`, posts the body above, expects status 201.
- Lines 347-355: looks for that account in `users`; it is absent, so that line also fails.

Cause:
- `db/seeders/20261130000002-seed-users.js` inserts explicit `user_id` 1, 2, 3.
- That does not advance `users_user_id_seq`: `last_value=1`, `is_called=true`, so the next auto ID is 2.
- `users` already contains user_id 2, so the insert violates `users_pkey`.
- `users_pkey` is not in `src/errors/constraint-map.js`, so the handler returns generic 409 `CONFLICT`.
- The account is not inserted, so login and `/auth/me` also fail.
- Do not change auth/seed code until the student decides (likely a new seeder/migration or sequence fix, preserving R6).

## Setup (Section 3) status from the repo

Done:
- `feature/auth` branch exists.
- Weeks 12-18 kit installed in commit `4fb7471`.
- Kit files, auth scaffold, tests scaffold, docs scaffold, render.yaml exist.
- Server starts; `/health` 200 with database up; `/game-info` 200.
- Dependencies present: bcryptjs, jsonwebtoken, multer, cors, helmet, swagger-ui-express, yaml; jest and supertest in devDependencies.
- `.env` has required keys; `.env` ignored; `.env.example` has JWT/CORS placeholders.
- `src/config/env.js` requires JWT_SECRET and CORS_ORIGINS.
- `.gitignore` has coverage and uploads rules.
- `docs/development-journey.md` skeleton exists.
- `docs/ci-check-lines.md` H-O note exists.
- Kit-install commit exists: `4fb7471 chore: install the Weeks 12-18 kit`.

Not done / incomplete:
- `sequelize-cli` is in `devDependencies`; Section 3 requires `dependencies`.
- `feature/auth` is not pushed and has no upstream; Setup step 11 push is incomplete.
- Working tree is dirty; Setup expects a clean status after the kit commit.
- Journey header still has `Student: [your name]`; hours/evidence placeholders remain.
- Actions A-G cannot be verified until push; local check A-G mostly green.
- Historical step 4 collision list and step 6 Week 11 re-apply cannot be verified from the repo alone.

## Next steps

1. Stop and wait for the student's F decision: whether to add the top-level wrapper, how `?since=` should behave, and how to resolve the completed-players rule.
2. Wait for the student's H decision before touching auth/seed code.
3. Wait for author/developer confirmation. If wrong, amend `99c7e42` (nothing pushed).
4. Do not commit `.env.example` DB_PORT 5433, empty DB_PASSWORD, or the env.js DB_PASSWORD removal.
5. Before merging main into `feature/auth`, restore `src/controllers/results.controller.js` in the main worktree because the same fix is on the audit branch.
6. Setup fix later: move `sequelize-cli` to dependencies; push `feature/auth` only after approval.
7. Keep using only `DB_NAME=scholars_run_api_check` for destructive checks.
8. No push, no merge, no force-push, no branch switch while the main worktree is dirty.

## Latest report snapshot (checkpoint)

### Differences from the earlier notes

- Audit branch advanced from `f84efa8` to `3dacec2`; now ahead of `origin/main` by 4, clean.
- Main worktree now also modifies `src/config/database.js`.
- Main worktree now has untracked `Terminal Sessions OC/`.
- Check improved from 28 passed/21 failed to 29 passed/20 failed because D now passes.
- `~/scholars-backup/SESSION-NOTES.md` is absent; copies are in this file, `/home/ndrw/Documents/My Repo/SESSION-NOTES.md`, and `~/scholars-backup/audit-notes.md`.

### D result

- Added `seederStorage: 'sequelize'` to `src/config/database.js` in both worktrees.
- `DB_NAME=scholars_run_api_check npm run check` -> D green.
- `DB_NAME=scholars_run_api_check npm run db:reset` -> wipe, migrate, seed all 13 seeders, success.
- Nothing relies on re-running seeders: Jest global setup, `ci-check.js`, and `db:reset` all wipe first.
- Audit commit: `3dacec2 fix: track executed seeders with Sequelize storage`.

### F exact conditions (read-only; no code changed)

Top level:
- Status 200 with `X-Hub-Key`.
- `game` exactly equals the `/game-info` slug (`scholars-run`).
- `generated_at` parses as a date/time.
- `results` is an array.

Each game:
- `session_code` matches `^[1-9][0-9]{5}$`.
- `ended_at` parses as a date/time.
- `players` is a non-empty array.
- Each player has `school_id` string, `nickname` string, `score` number, `completed` boolean.
- `podium` is an array; each podium `rank` is 1 to 3.

`?since=`:
- `?since=2999-01-01T00:00:00Z` -> 200 with empty `results`.
- `?since=not-a-date` -> 400 with `{ error: { code, message } }`.

Completed-players line:
- Needs a game already in the seeded `/results` with at least 3 players where `completed === true`.
- It runs before the Postman collection, so a later game does not satisfy it.
- M3 gameplay alone will not pass it; it needs a seeded CLOSED game with 3+ completed players, conflicting with the current README rule unless changed. Waiting for the student's decision.

### `.env.example` and `src/config/env.js`

- `DB_PORT=5433` is local-only; not for everyone.
- Empty `DB_PASSWORD` and removing `DB_PASSWORD` from `REQUIRED` are local-only; not for everyone.
- Keep `.env.example` at `DB_PORT=5432` and `DB_PASSWORD=change-me`; keep `DB_PASSWORD` required unless the team deliberately uses passwordless Postgres.

### Author and developer

- `package.json` author: `Mark Andrew C. Catamora <markandrewcondacatamora@gmail.com>`
- `src/config/game-info.js` developer: `aizen-cmyk`
- Nothing pushed; amend `99c7e42` if either is wrong.

### H register 409

Request:
```http
POST /api/v1/auth/register
{"school_id":"2099-9901","full_name":"Check Account","email":"check.account@cs313.test","password":"Check-Pass-2026","role":"ADMIN"}
```

Response:
```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8
Content-Length: 94

{"error":{"code":"CONFLICT","message":"That change conflicts with data that already exists."}}
```

Matching check condition: `scripts/ci-check.js:330` expects 201; `scripts/ci-check.js:352` then expects the account in `users`.

Cause: `seed-users` inserts explicit `user_id` 1, 2, 3 without advancing `users_user_id_seq`. The sequence is `last_value=1, is_called=true`, so the next auto ID is 2, which already exists. The insert violates `users_pkey`; that constraint is not mapped in `constraint-map.js`, so the handler returns generic 409 `CONFLICT`. No row is inserted. Not fixed.

### Section 3 Setup

Done:
- `feature/auth` exists; kit installed in `4fb7471`.
- Server starts; `/health` 200 with database up; `/game-info` 200.
- Required packages present except `sequelize-cli` placement; jest/supertest installed.
- `.env` has required keys and is ignored; `.env.example` has JWT/CORS placeholders.
- `.gitignore` has coverage/uploads rules.
- Journey skeleton and `docs/ci-check-lines.md` exist.

Not done:
- `sequelize-cli` is in `devDependencies`; Section 3 requires `dependencies`.
- `feature/auth` is not pushed and has no upstream.
- Working tree is dirty; Setup expects clean status after the kit commit.
- Journey header still has `Student: [your name]` and placeholder hours/evidence.
- Actions A-G cannot be verified until push.

### Latest real scorecard

`DB_NAME=scholars_run_api_check npm run check` -> **29 passed, 20 failed**

| Line | Result | One-line reason |
|---|---|---|
| A | GREEN | package.json and README filled |
| B | GREEN | env/node_modules not tracked; `.env.example` complete; official workflow |
| C | GREEN | migrations run/undo/redo; tables; users; UNIQUE with `user_id` |
| D | GREEN | seed loads; every table has rows; second seeding changes nothing |
| E | GREEN | health, game-info, JSON 404 |
| F | RED | missing top-level wrapper; no seeded completed game; `?since=` rules missing |
| G | GREEN | 16 commits, local, 15/16 typed |
| H | RED | register 409 from sequence collision; hash/login/me fail |
| I | RED | 34 requests (needs 45); collection fails with 401s |
| J | RED | no game ended during the collection |
| K | RED | no Jest test script |
| L | GREEN | CORS allow-list works |
| M | RED | OpenAPI 404; 0 operations; Swagger 404 |
| N | RED | no `Live API:` line |
| O | RED | missing docs/data dictionary/API reference; placeholders; missing diagrams |

Waiting for the F and H decisions. No push or merge will happen.
