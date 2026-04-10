# TaskFlow

## 1. Overview

TaskFlow is a lightweight task management application with a React frontend and a mock Express API.

What it does:

- Auth flow (register, login, current user restore)
- Projects listing and creation
- Project board grouped by task status
- Task create/edit/delete with priority, assignee, due date, and status
- Protected routes and explicit loading/error/empty states

Tech stack:

- Frontend: React, TypeScript, Vite, React Router, TanStack Query, MUI
- API: Express (mock, in-memory data)
- Infra: Docker Compose

## 2. Architecture Decisions

Why it is structured this way:

- `frontend/` holds the product surface and primary implementation focus.
- `backend/` is intentionally a minimal mock API to support end-to-end frontend behavior.
- Feature-oriented frontend folders keep route pages, hooks, and components grouped by domain.

Tradeoffs made:

- In-memory API data keeps setup simple but resets on restart.
- Tokens are mock bearer tokens (not signed JWTs with refresh workflow).
- Backend prioritizes API contract fidelity and fast iteration over production persistence concerns.

What was intentionally left out:

- Database persistence and migrations.
- RBAC beyond simple owner/member checks.
- Full test suite and CI pipeline.

## 3. Running Locally

Assume only Docker is installed.

```bash
git clone https://github.com/your-name/taskflow
cd taskflow
cp .env.example .env
docker compose up --build
```

App URLs:

- Frontend: http://localhost:3000
- API: http://localhost:4001

If local ports are occupied, update `.env` and re-run:

```env
API_HOST_PORT=4100
FRONTEND_HOST_PORT=3100
VITE_API_URL=http://localhost:4100
```

## 4. Running Migrations

No migrations are required in the current implementation.

The backend uses in-memory data only, so there is no migration command.

## 5. Test Credentials

Seed credentials:

- Email: test@example.com
- Password: password123

Additional seeded user:

- Email: alex@example.com
- Password: password123

## 6. API Reference

Base URL: `http://localhost:4001`

All protected endpoints require:

`Authorization: Bearer <token>`

### Auth

`POST /auth/register`

Request:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```

Response `201`:

```json
{
  "token": "<token>",
  "user": {
    "id": "uuid",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```

`POST /auth/login`

Request:

```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

Response `200`:

```json
{
  "token": "<token>",
  "user": {
    "id": "uuid",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```

`GET /auth/me`

Response `200`:

```json
{
  "user": {
    "id": "uuid",
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
```

### Projects

`GET /projects`

Response `200`:

```json
[
  {
    "id": "uuid",
    "name": "Website Redesign",
    "description": "Q2 project",
    "owner_id": "uuid",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z",
    "members": [
      { "id": "uuid", "name": "Test User", "email": "test@example.com" }
    ]
  }
]
```

`POST /projects`

Request:

```json
{
  "name": "Mobile App",
  "description": "Customer-facing app"
}
```

Response `201`:

```json
{
  "id": "uuid",
  "name": "Mobile App",
  "description": "Customer-facing app",
  "owner_id": "uuid",
  "created_at": "2026-01-01T00:00:00.000Z",
  "updated_at": "2026-01-01T00:00:00.000Z"
}
```

`GET /projects/:id`

Response `200`:

```json
{
  "id": "uuid",
  "name": "Website Redesign",
  "description": "Q2 project",
  "owner_id": "uuid",
  "created_at": "2026-01-01T00:00:00.000Z",
  "updated_at": "2026-01-01T00:00:00.000Z",
  "members": [
    { "id": "uuid", "name": "Test User", "email": "test@example.com" }
  ],
  "tasks": []
}
```

`PATCH /projects/:id`

Request:

```json
{
  "name": "Website Revamp",
  "description": "Updated scope"
}
```

Response `200`: updated project object.

`DELETE /projects/:id`

Response `204`: empty body.

### Tasks

`GET /projects/:id/tasks?status=todo&assignee=<user_id>`

Response `200`:

```json
[
  {
    "id": "uuid",
    "project_id": "uuid",
    "title": "Design landing page",
    "description": "Draft hero concepts",
    "status": "todo",
    "priority": "high",
    "assignee_id": "uuid",
    "due_date": "2026-01-15T00:00:00.000Z",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
]
```

`POST /projects/:id/tasks`

Request:

```json
{
  "title": "Implement auth page",
  "description": "Build login/register view",
  "status": "todo",
  "priority": "medium",
  "assignee_id": "uuid",
  "due_date": "2026-01-20T00:00:00.000Z"
}
```

Response `201`: created task object.

`PATCH /tasks/:id`

Request:

```json
{
  "status": "in_progress",
  "priority": "high"
}
```

Response `200`: updated task object.

`DELETE /tasks/:id`

Response `204`: empty body.

### Common Error Shapes

Validation `400`:

```json
{ "error": "validation failed", "fields": { "email": "is required" } }
```

Unauthenticated `401`:

```json
{ "error": "unauthorized" }
```

Forbidden `403`:

```json
{ "error": "forbidden" }
```

Not Found `404`:

```json
{ "error": "not found" }
```

## 7. What You'd Do With More Time

- Replace in-memory storage with a persistent relational store and add migrations.
- Add automated API and frontend integration tests (auth, project lifecycle, task board interactions).
- Add CI checks (lint, typecheck, test, build) and enforce branch protections.
- Improve task-board UX with keyboard drag/drop parity and richer filtering/sorting.
- Add observability basics (request logging, error tracking, and health checks).
