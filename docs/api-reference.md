# API Reference

## Base URL
`https://scholars-run-api.onrender.com/api/v1`

## Authentication
Include a Bearer token in the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```
Tokens are obtained by logging in via `POST /auth/login`.

## Error Format
All errors return JSON:
```json
{ "error": { "code": "ERROR_CODE", "message": "Human readable message" } }
```

## Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Log in and get JWT token |
| `GET` | `/auth/me` | Get current user info (requires token) |

### Sessions

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/sessions` | Create a new game session (host only) |
| `GET` | `/sessions/:code` | Read session status |
| `PATCH` | `/sessions/:code` | Change session status (host only) |
| `POST` | `/sessions/:code/players` | Join a session as a player |
| `GET` | `/sessions/:code/players` | List players in a session |
| `POST` | `/sessions/:code/answers` | Submit an answer (player) |
| `GET` | `/sessions/:code/leaderboard` | View leaderboard (session must be CLOSED) |

### Levels

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/levels` | List all levels |
| `GET` | `/levels/:id` | Get a specific level |
| `POST` | `/levels` | Create a level (host only) |
| `PATCH` | `/levels/:id` | Update a level (host only) |
| `DELETE` | `/levels/:id` | Delete a level (host only) |

### Questions

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/levels/:levelId/questions` | List questions for a level |
| `POST` | `/levels/:levelId/questions` | Create a question (host only) |
| `PATCH` | `/levels/:levelId/questions/:questionId` | Update a question (host only) |
| `DELETE` | `/levels/:levelId/questions/:questionId` | Delete a question (host only) |
| `POST` | `/levels/:levelId/questions/:questionId/choices` | Create a choice (host only) |

### Results

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/results` | Get all closed games (requires X-Hub-Key) |
| `GET` | `/results?since=<iso-date>` | Get games ended after a date |

## Hub Contract

| Header | Description |
|--------|-------------|
| `X-Hub-Key` | Shared secret for accessing `/results` endpoint |

### `/results` Response Format
```json
{
  "game": "scholars-run",
  "generated_at": "2026-12-02T12:00:00Z",
  "results": [
    {
      "session_code": "123456",
      "ended_at": "2026-12-02T11:30:00Z",
      "players": [
        { "school_id": "2099-0001", "nickname": "Player1", "score": 100, "completed": true },
        { "school_id": "2099-0002", "nickname": "Player2", "score": 80, "completed": false }
      ],
      "podium": [
        { "rank": 1, "school_id": "2099-0001" },
        { "rank": 2, "school_id": "2099-0002" },
        { "rank": 3, "school_id": "2099-0003" }
      ]
    }
  ]
}
```