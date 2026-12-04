# CS 313 Check Lines — H to O (read from ci-check.js)

This note lists the exact condition for each check line that the CI runs.
Source: `scripts/ci-check.js` (read-only; never edit it or `.github/workflows/check.yml`).

## H — Accounts (Week 12)

- POST /auth/register answers 201, without the password or its hash in the body.
- A new account is always a PLAYER, even when the body asks for ADMIN (only fields with rules via `matchedData` are taken).
- Registering a taken school_id answers 409 (map the UNIQUE constraint in `constraint-map.js`).
- A weak password (e.g. `"abc"`) answers 400 (add a length rule).
- The password is stored as a bcrypt hash (`$2b$10$...`), never plain text.
- A wrong password and an unknown school_id get the same 401 with the same code and message (enumeration protection — timing is equalized by comparing against a dummy hash when the account doesn't exist).
- POST /auth/login answers 200 with a JWT (`token` field, 3 parts separated by `.`), no password/hash in the body.
- GET /auth/me with the token answers 200 with the account (includes school_id, no password/hash).
- No token, a changed token, and the Week 11 `X-Demo-User` header all answer 401 with the error format.

## I — Postman collection (Week 12+)

- ONE exported Collection v2.1 JSON file in `postman/`.
- At least 30 requests (Week 12) / 45 requests (Week 13+).
- Every request has `pm.test(...)` assertions (assert status AND `error.code`).
- Runs on a fresh database after `db:reset` via newman, 0 failures.
- The collection plays a whole game to the end: `/results` lists it with at least one player who `completed: true` (line J).

## J — Gameplay (Week 13+)

- The collection closes a game with at least one completed player.
- `/results?since=` returns only games that ended after the given date.
- A wrong `?since=` value answers 400.

## K — Automated tests (Week 14)

- `npm test` runs Jest and every test passes (0 failures).
- At least 15 tests.
- Unit tests use `jest.mock(...)` (repositories mocked, services tested in isolation).
- HTTP tests use `supertest` (`request(app)`).
- Coverage runs at least 60% of lines in `src/`.
- Test database is `<DB_NAME>_test` (never your own data).
- `afterAll(() => sequelize.close())` in every DB test file.

## L — CORS (Week 14)

- An origin listed in `CORS_ORIGINS` gets `Access-Control-Allow-Origin` matching that origin.
- An unlisted origin gets no `Access-Control-Allow-Origin` header (never `"*"`).
- Checked via OPTIONS preflight on `/health`.

## M — API documentation (Week 15)

- GET /openapi.json answers an OpenAPI 3 document (starts with `3.`, has `info.title`).
- At least 15 operations, each with a `summary` and `responses`.
- GET /docs/ shows Swagger UI (200, contains "swagger").
- Authorize with a real token, try a protected endpoint.

## N — Live API (Week 15)

- README has a line: `Live API: https://<name>.onrender.com/api/v1`
- The live `/health` answers with `"database": "up"` (free Render service may take ~1 minute to wake).
- The live `/game-info` developer matches the repository owner ("is this build").
- Render deployed from `render.yaml` (no secret values), migrations on start, first admin from environment variables, no seed data live.

## G — Git history (all weeks)

- Commits were made with Git on your own computer, not on the GitHub website (no `noreply@github.com` or `GitHub` committer, except merge commits from PRs).
- At least 5 of your own commits.
- 80%+ of commit messages start with a type: `feat(...)`, `fix(...)`, `chore(...)`, `docs(...)`, `test(...)`, `refactor(...)`, `style(...)`.
- One branch and one PR per milestone, merged into `main` only after the branch's check run finished and you approve.

## How line G recognizes web commits

`git log --format=%H%x09%an%x09%cn%x09%ce%x09%P%x09%s` is parsed. A commit is "made on the website" if:
- committer email is `noreply@github.com` OR committer is `GitHub`
- AND the subject is NOT a merge commit (`Merge pull request #N`)

Web uploads and web-editor edits score 0 on criterion 6 (override O1).

## How lines I and J run the Postman collection

1. `db:reset` runs (`db-wipe.js` + `db:migrate` + `db:seed:all`).
2. `npx newman@6 run <collection.json> --env-var "baseUrl=http://localhost:3099/api/v1" --env-var "hubKey=$HUB_API_KEY"` with `--reporters cli,json`.
3. Line I checks: at least 30/45 requests, every request has assertions, 0 failures.
4. Line J checks `/results?since=<collection-start-time>` with the Hub key and finds a game with `completed: true` players.

## What "is this build" means for line N

The check reads your README `Live API:` URL, curls `/game-info`, and compares the `developer` field to the GitHub repository owner (from `GITHUB_REPOSITORY_OWNER`). They must match — the live API must be YOUR build, not someone else's.
