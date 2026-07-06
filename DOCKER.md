# Running PizzaCraft with Docker

PizzaCraft is shipped as two containers wired together by `docker-compose.yml`:

| Service    | Image base       | Host URL                       |
|------------|------------------|--------------------------------|
| `frontend` | nginx (static)   | http://localhost:5173          |
| `backend`  | node:22-alpine   | http://localhost:5000/api      |

MongoDB runs on **MongoDB Atlas** (cloud), so there is no database container —
the backend connects using `MONGO_URI` from `backend/.env`.

## Prerequisites

- Docker Desktop (or Docker Engine + Compose v2)
- A populated `backend/.env` file (already included; see `backend/.env.example`)

## Start

From the project root:

```bash
docker compose up --build
```

Then open **http://localhost:5173**.

Default admin login (created automatically on first start):

- Email: the `ADMIN_EMAIL` from `backend/.env`
- Password: `Admin@123`

## Stop

```bash
docker compose down
```

## How it fits together

- The React app is built with Vite and served as static files by nginx.
- nginx proxies `/api/*` calls to the `backend` container.
- The browser's Socket.IO client connects directly to `http://localhost:5000`,
  which is why the backend port is exposed to the host.
- `CLIENT_URL` is set to `http://localhost:5173` in `docker-compose.yml` so the
  backend's CORS / Socket.IO origin matches the frontend — this overrides the
  value in `backend/.env`.

## Notes / configuration

- **Ports** are mapped in `docker-compose.yml` (`5173:80` and `5000:5000`).
  If you change the frontend host port, also update `CLIENT_URL` to match.
- `NODE_ENV` is kept at `development` (from `backend/.env`) so the auth cookie is
  not marked `secure` and login works over plain HTTP on `localhost`. To run
  behind HTTPS in production, set `NODE_ENV=production`.
- To run detached: `docker compose up --build -d`. View logs with
  `docker compose logs -f`.
