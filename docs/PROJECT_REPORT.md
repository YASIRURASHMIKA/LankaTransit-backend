# LankaTransit – Project Report

## 1. System architecture (for the demonstration)

```
 Browser
    │  http://<computer>:8081
    ▼
 ┌─────────────────────────┐
 │ frontend container      │  nginx serves the built React app (static files)
 │ (nginx, port 80)        │  and forwards every /api/... request to the backend
 └───────────┬─────────────┘
             │ Docker network (service name "backend")
             ▼
 ┌─────────────────────────┐
 │ backend container       │  Node.js + Express REST API
 │ (port 3000)             │  JWT login, role checks, routes API
 └───────────┬─────────────┘
             │ Docker network (service name "mongodb")
             ▼
 ┌─────────────────────────┐
 │ mongodb container       │  MongoDB 7, data kept in the "mongodb_data" volume
 └─────────────────────────┘
```

* **React frontend**: pages Home, Login, Register, Dashboard, Profile, Find Routes, Manage Routes (admin).
* **Login flow**: the browser sends email + password → the backend checks the bcrypt hash → returns a JWT
  (valid 1 day) → the browser keeps it in localStorage and sends it as `Authorization: Bearer <token>`.
* **Every protected request**: the backend verifies the token signature and expiry, loads the user from MongoDB
  (so deleted users and changed roles take effect immediately), then checks the role if the route needs one.
* **Roles**: `passenger` (default), `admin`, `driver`. Only admins can add/edit/delete routes.

## 2. API summary

| Method | Endpoint | Access |
|---|---|---|
| GET | `/` | public – text "LankaTransit Backend is running!" |
| GET | `/api/health` | public – 200 only when MongoDB is connected (used by Docker) |
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| GET | `/api/auth/profile` | logged in |
| PUT | `/api/auth/profile` | logged in (change own name) |
| GET | `/api/auth/admin` | admin |
| GET | `/api/routes`, `/api/routes/:id` | public |
| POST / PUT / DELETE | `/api/routes`, `/api/routes/:id` | admin |

## 3. CI/CD workflow (`.github/workflows/ci.yml`)

1. **test job** (every push and pull request): checkout → Node 20 → `npm ci` → `npm test`,
   using a temporary MongoDB service container and a test-only JWT secret.
2. **build-and-publish job** (runs only if tests pass):
   builds the backend and frontend Docker images.
   On a *push* it also logs in to GHCR with the automatic `GITHUB_TOKEN` and publishes both images
   with the tags `latest` and the commit id. On a *pull request* it only builds (a check, no publishing).
3. No personal secrets are stored in the workflow. `GITHUB_TOKEN` is created by GitHub for each run.

## 4. Deploying at the university computer

```bash
# 1. In the folder that contains docker-compose.yml and Backend/.env
echo FRONTEND_PORT=8081 > .env          # only needed once (keeps the 8081 mapping)
docker compose pull                      # download the newest images from GHCR
docker compose up -d                     # (re)start with the new images
docker compose ps                        # all three should be "running" / "healthy"
```

Open `http://localhost:8081`. The first time, register a user, then make that user an admin:

```bash
docker compose exec backend node scripts/makeAdmin.js you@example.com
```

Existing users who registered with capital letters in their email: run once
`docker compose exec backend node scripts/migrateEmails.js`.

Do **not** use `docker compose down -v` – it deletes the database volume.

## 4b. Remaining limitations

* No live GPS / arrival times / alerts: there is no data source, so these are marked "planned" on the Home page.
* No rate limiting on login, no password reset, no email verification.
* JWT is stored in localStorage (simple, but readable by any script injected in the page).
* A token cannot be revoked before it expires (1 day), except by deleting the user.
* HTTP only – put a reverse proxy with HTTPS in front for a real deployment.
