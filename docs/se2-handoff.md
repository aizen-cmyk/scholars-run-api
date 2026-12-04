# SWE 2 Handoff

## Overview
This project is a CS313 Scholars Run backend API built with Node.js, Express, and Sequelize. It spans Weeks 11-18 of the course.

## Current State
- M1 (Accounts, passwords, tokens): Complete - register/login/me endpoints with bcrypt hashing and JWT tokens
- M2 (Question bank): Complete - levels CRUD, questions nested under levels, choices
- M3 (Gameplay): In progress - session management, answer submission, leaderboard
- M4 (Tests): In progress - Jest unit tests with 60%+ coverage
- M5 (Docs/Deployment): In progress - OpenAPI docs, Render deployment
- M6 (Portfolio): Pending - final test report PDF

## Handoff Notes
- Database migrations live in `db/migrations/`
- Seeders live in `db/seeders/`
- Auth scaffold: `src/models/user.js`, `src/services/auth.service.js`, `src/controllers/auth.controller.js`, `src/routes/auth.routes.js`
- Question bank: `src/models/level.js`, `src/models/question.js`, `src/models/choice.js`, corresponding repositories, services, controllers, routes, validators
- Gameplay: `src/models/session.js`, `src/models/answer.js`, `src/services/session.service.js`, `src/controllers/session.controller.js`, `src/routes/session.routes.js`
- Key sequence collision fix: `2099-9901` user_id collision resolved by adding sequence advance in demo-passwords seeder
- CORS + helmet middleware configured in `src/app.js`
- OpenAPI 3 docs at `/openapi.json`, Swagger at `/docs/`

## Known Issues
- `sequelize-cli` should be moved from `devDependencies` to `dependencies` for Render builds
- Push to origin blocked by 403 - need fork and remote URL change
- Live API on Render needs database running

## Next Milestones
- M4: Add Jest tests for 60%+ line coverage
- M5: Finalize OpenAPI docs, deploy to Render
- M6: Generate Test Report PDF with build evidence