# PizzaCraft — Deployment Guide

**Architecture:** Frontend (React/Vite SPA) → **Vercel** · Backend (Express + Socket.IO API) → **Render** · Database → **MongoDB Atlas**.

Because the frontend and backend live on **different domains**, this app relies on cross-site cookies. The code has been configured for that (`SameSite=None; Secure` in production, `trust proxy`, per-origin CORS). Follow the env setup below or auth will silently fail.

---

## 1. Environment Variables

### Backend (Render)

| Variable | Required | Example / Notes |
|---|---|---|
| `NODE_ENV` | ✅ | `production` (enables secure cross-site cookies) |
| `PORT` | auto | Render injects this automatically — **do not set it manually** |
| `CLIENT_URL` | ✅ | Vercel URL, e.g. `https://pizzacraft.vercel.app`. Comma-separate to allow multiple origins (e.g. preview URLs) |
| `MONGO_URI` | ✅ | MongoDB Atlas SRV connection string |
| `JWT_SECRET` | ✅ | Long random string (Render can auto-generate via the blueprint) |
| `RAZORPAY_KEY_ID` | ✅ | Razorpay dashboard → API Keys |
| `RAZORPAY_SECRET` | ✅ | Razorpay dashboard → API Keys |
| `RESEND_API_KEY` | ✅ | Resend API key (see email caveat in §5) |
| `ADMIN_EMAIL` | ✅ | Seeds the master admin on startup (default password `Admin@123` — change after first login) |

### Frontend (Vercel) — set **before** building (Vite bakes these in at build time)

| Variable | Required | Example / Notes |
|---|---|---|
| `VITE_API_URL` | ✅ | Backend API base **including** `/api`, e.g. `https://pizzacraft-api.onrender.com/api` |
| `VITE_SOCKET_URL` | ✅ | Backend origin **without** `/api`, e.g. `https://pizzacraft-api.onrender.com` |

> Locally both frontends vars can be omitted — the app falls back to the Vite dev proxy (`/api`) and `localhost:5000`.

---

## 2. Deploy the Backend (Render)

1. Push this repo to GitHub.
2. Render → **New → Blueprint**, select the repo. It reads `render.yaml` (service `pizzacraft-api`, `rootDir: backend`, health check `/api/health`).
3. Fill in the env vars marked `sync: false` (see table above). Leave `CLIENT_URL` blank for now — you'll set it once Vercel gives you a URL.
4. Deploy. Confirm `GET https://<your-api>.onrender.com/api/health` returns `{ "success": true, ... }`.
5. On startup the logs should show the admin seed and `Socket.IO ready`.

> **Free plan note:** Render free web services spin down after ~15 min idle; the first request afterward is slow (cold start). Socket.IO reconnects handle this, but expect a delay.

---

## 3. Deploy the Frontend (Vercel)

1. Vercel → **New Project** → import the repo.
2. Set **Root Directory = `frontend`**. Vercel auto-detects Vite (`frontend/vercel.json` also pins build `vite build` / output `dist` and adds SPA rewrites so deep links like `/orders` don't 404).
3. Add env vars `VITE_API_URL` and `VITE_SOCKET_URL` (pointing at the Render URL from §2).
4. Deploy. Note the resulting URL (e.g. `https://pizzacraft.vercel.app`).

---

## 4. Wire the two together (CORS)

1. Go back to Render → set `CLIENT_URL` to the exact Vercel URL (no trailing slash). Add preview URLs comma-separated if you want previews to work.
2. Redeploy the backend (or let auto-deploy pick it up).
3. Update external dashboards:
   - **Razorpay** → add the Vercel domain to allowed domains.
   - **MongoDB Atlas** → Network Access → allow Render egress IPs (or `0.0.0.0/0` for the free tier).

---

## 5. Known caveat — transactional email (verification / password reset)

`backend/utils/email.js` currently:
- sends from `onboarding@resend.dev` (Resend's shared sender), and
- **only sends real emails to `ADMIN_EMAIL`** — for every other address it just logs a mock link and returns.

Combined with `middleware/auth.js` (which blocks unverified users when `NODE_ENV !== 'development'`), **non-admin users in production register but never receive a verification email, so they cannot verify and get locked out (403)**. Decide before launch:

- **Option A (recommended):** Verify a domain in Resend, change `FROM_EMAIL` to an address on that domain, and remove the `email !== ADMIN_EMAIL` mock gate in `email.js` (both `sendVerificationEmail` and `sendResetPasswordEmail`).
- **Option B:** Keep email admin-only and disable the email-verification requirement for signups (adjust the `isVerified` gate in `auth.js`).

This is an auth/product decision, so it was left unchanged here.

---

## 6. Pre-flight Checklist

**Code (already applied in this branch)**
- [x] Frontend `VITE_API_URL` / `VITE_SOCKET_URL` env-driven (no hardcoded `localhost`)
- [x] Backend cookies use `SameSite=None; Secure` in production + matching `clearCookie` on logout
- [x] `app.set('trust proxy', 1)` for Render's TLS proxy
- [x] Per-origin CORS with multi-origin `CLIENT_URL` support (API + Socket.IO)
- [x] `render.yaml`, `frontend/vercel.json`, `.env.example`, Node `engines` pinned
- [x] Frontend `npm run build` passes; backend syntax clean

**Before deploy**
- [ ] MongoDB Atlas cluster created, `MONGO_URI` ready, network access opened
- [ ] Razorpay live/test keys ready
- [ ] Resend email decision made (§5)
- [ ] Strong `JWT_SECRET` set; `ADMIN_EMAIL` chosen

**Deploy order**
- [ ] Backend to Render → `/api/health` green
- [ ] Frontend to Vercel with `VITE_*` vars → app loads
- [ ] Set Render `CLIENT_URL` to the Vercel URL → redeploy

**Post-deploy smoke test**
- [ ] Register / log in (verify the `token` cookie is set and persists across refresh)
- [ ] Log out clears the session
- [ ] Build a pizza → checkout → Razorpay flow → order created after payment
- [ ] Order status change reflects live via Socket.IO (admin + user)
- [ ] Admin dashboard loads; change master admin password
- [ ] Low-stock alert cron / inventory paths work

**Hardening (optional but recommended)**
- [ ] Rotate the default admin password
- [ ] Code-split the frontend bundle (currently ~900 kB / 271 kB gzip — a build warning, not a blocker)
- [ ] Restrict Atlas network access from `0.0.0.0/0` to Render IPs once known
