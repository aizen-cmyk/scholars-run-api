# User Guide

## Getting Started

### Prerequisites
- Node.js 18+ installed
- PostgreSQL running (local or remote)
- `.env` file configured with database and JWT settings

### Installation
1. Install dependencies: `npm install`
2. Set up environment: copy `.env.example` to `.env` and fill in values
3. Create the database: `npx sequelize-cli db:create`
4. Run migrations: `npx sequelize-cli db:migrate`
5. Seed data: `npx sequelize-cli db:seed:all`
6. Start the server: `npm run dev`

### Creating a Game

1. **Host login**: POST `/auth/login` with `school_id: 2099-0001` and password `Demo-Password-2026`
2. **Create session**: POST `/sessions` with `max_players: 5`
3. **Join session**: POST `/sessions/:code/players` with `nickname: "Player1"`
4. **Start game**: PATCH `/sessions/:code` with `status: "RUNNING"`
5. **Answer questions**: POST `/sessions/:code/answers` with `choice_id`
6. **Close session**: PATCH `/sessions/:code` with `status: "CLOSED"`
7. **View leaderboard**: GET `/sessions/:code/leaderboard`

### API Examples

#### Register
```json
POST /auth/register
{
  "school_id": "2099-9901",
  "full_name": "Check Account",
  "email": "check@cs313.test",
  "password": "Check-Pass-2026"
}
```
Response: `201 { user, token }`

#### Login
```json
POST /auth/login
{
  "school_id": "2099-0001",
  "password": "Demo-Password-2026"
}
```
Response: `200 { token, token_type, expires_in, user }`

#### Join Session
```json
POST /sessions/123456/players
{
  "nickname": "Player1"
}
```
Response: `201 { player_id, nickname, score, session }`

#### Submit Answer
```json
POST /sessions/123456/answers
{
  "choice_id": 1
}
```
Response: `200 { isCorrect, currentPosition, sessionScore }`

## Configuration
Edit `.env` to customize:
- `JWT_SECRET` - 64-character hex string
- `JWT_EXPIRES_IN` - token expiry (e.g., `1h`)
- `CORS_ORIGINS` - comma-separated list of allowed origins
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `HUB_API_KEY` - for `/results` endpoint access