# Development journey: Scholar's Run API

Student: [your name] · Section: 3-1 · Group: Team C3

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens (Week 12, branch feature/auth)

- Dates worked: Nov 30, 2026 · Time spent: [hours]
- Goal: Install the Weeks 12-18 kit and add JWT login with bcrypt password hashing so accounts can register, log in, and read their own profile.
- What I built:
  - Installed kit files: `src/middlewares/current-user.js`, `src/errors/app-error.js`, `src/models/user.js`, `src/repositories/user.repository.js`, `src/security/token.js`, `src/security/password.js`, `src/validators/list.validator.js`, `src/utils/paginate.js`, `src/routes/docs.routes.js`, `src/docs/openapi.yaml`, `scripts/ci-check.js`, `scripts/create-admin.js`, `scripts/db-wipe.js`, `scripts/make-api-reference.js`, `scripts/make-data-dictionary.js`, `render.yaml`, `tests/`, `uploads/`, `docs/` templates.
  - Updated `.env`, `.env.example`, `src/config/env.js` with `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGINS`.
  - Updated `src/config/database.js` to support `DATABASE_URL` (Render).
  - Added `start:render` script to `package.json`.
  - Updated `.gitignore` to exclude `coverage/` and `uploads/*/*`.
- Evidence: PR link pending · commit hashes pending
- Problem I hit: [in your own words]
- How I solved it: [in your own words]
- Decision I made and why: Used `scholars-run-api` as the database name. JWT secret is 64 hex characters generated with `crypto.randomBytes`, never committed.
- Changes to my design set: none (Week 11 baseline kept as-is)
- What I would explain to a classmate: [in your own words]
- AI tools: OpenCode was used to read the kit files, install dependencies, update `.env`, `.env.example`, `src/config/env.js`, `src/config/database.js`, `package.json`, `.gitignore`, and draft this journey entry.

## M2 · The question bank

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
