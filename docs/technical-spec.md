# Technical Specification

## Overview
Scholar's Run is a backend API for a campus-based quiz survival and strategy tournament. Players join game sessions using join codes and answer questions to accumulate points.

## Architecture
- **Express.js** server with Sequelize ORM for PostgreSQL
- **JWT** for authentication tokens
- **bcryptjs** for password hashing
- **Helmet** and **CORS** for security
- **OpenAPI 3** documentation at `/openapi.json` and Swagger UI at `/docs/`

## Database Design
- PostgreSQL with Sequelize migrations
- Tables: users, levels, questions, question_choices, session_players, tournament_sessions, answers, runs, run_locations, locations, hosts
- Key constraints: unique school_id, unique email, unique (player_id, question_id) for answers, unique join codes

## API Contract
- All endpoints under `/api/v1`
- Auth endpoints: `/auth/register`, `/auth/login`, `/auth/me`
- Session endpoints: `/sessions`, `/sessions/:code`, `/sessions/:code/players`, `/sessions/:code/answers`, `/sessions/:code/leaderboard`
- Level/Question endpoints: `/levels`, `/levels/:id/questions`, `/levels/:levelId/questions/:questionId/choices`
- Results: `/results` (requires X-Hub-Key header)

## Security
- Passwords never stored in plain text (bcrypt with 10 rounds)
- JWT secrets should be 64-character hex strings
- CORS allow-list configured via CORS_ORIGINS env var
- X-Hub-Key required for `/results` endpoint

## Deployment
- Render.com deployment with `start:render` script
- Database SSL connection supported via DB_SSL env var
- `sequelize-cli` migrations and seeders for schema management