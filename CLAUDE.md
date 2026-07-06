# CLAUDE.md

PizzaCraft — a full-stack MERN pizza ordering platform with an interactive pizza builder, role-based auth, real-time order tracking (Socket.IO), Razorpay payments, and an admin dashboard with automated inventory alerts.

## Repo layout

This is a two-package monorepo with no root `package.json`. Each app is installed and run independently.

- `backend/` — Express + Mongoose API, Socket.IO server, cron jobs (ES modules, `"type": "module"`)
- `frontend/` — React 18 + Vite SPA, Redux Toolkit, Tailwind v4

## Commands

Run these from inside the respective package directory.

Backend (`cd backend`):
- `npm run dev` — start with nodemon (port 5000)
- `npm start` — start with node

Frontend (`cd frontend`):
- `npm run dev` — Vite dev server (port 5173)
- `npm run build` — production build
- `npm run preview` — preview the build

There is no test suite, linter, or formatter configured. `backend/check-admin.js`, `backend/test-query.js`, and `backend/seedPopularPizzas.js` are standalone scripts run directly with `node`.

## Architecture

### Backend (`backend/`)
Layered Express app. Request flow: `routes/ → middleware (protect/adminOnly) → controllers/ → models/`.

- `server.js` — entry. Wires middleware, mounts all `/api/*` routers, creates the HTTP + Socket.IO server, and on startup runs `connectDB()`, `seedAdmin()`, and `startStockAlertCron()`.
- `config/` — `db.js` (Mongo connection), `razorpay.js` (Razorpay client).
- `middleware/auth.js` — `protect` (reads JWT from `token` cookie or `Bearer` header) and `adminOnly` (checks `req.user.role === 'admin'`). Note: in `development`, unverified emails are allowed through `protect`.
- `middleware/` also has `errorHandler.js` and `rateLimiter.js` (`generalLimiter` applied globally).
- `models/` — Mongoose schemas: `User`, `Pizza`, `Cart`, `Order`, `Inventory`, `PopularPizza`. A `Pizza` references `Inventory` docs for `base`, `sauce`, `cheese`, `veggies[]`, `meats[]`.
- `socket/socket.js` — Socket.IO rooms: each user joins `user_<userId>`; admins join `admin`. The `io` instance is stored via `app.set('io', io)` and retrieved in controllers with `req.app.get('io')`.
- `utils/` — `email.js` (Resend transactional emails), `stockAlert.js` (node-cron job, low-stock email warnings), `seedAdmin.js`.

API namespaces (all under `/api`): `auth`, `inventory`, `pizzas`, `cart`, `payment`, `orders`, `admin`, `popular-pizzas`. Health check at `GET /api/health`.

### Frontend (`frontend/`)
React SPA. State in Redux Toolkit, server calls via a shared Axios instance, real-time updates via Socket.IO.

- `src/main.jsx` — entry. Wraps `<App>` in Redux `<Provider>`, `<BrowserRouter>`, and react-hot-toast `<Toaster>`.
- `src/App.jsx` — routing + the global Socket.IO effect. On auth it joins the user's room (and `admin` room if applicable) and dispatches Redux updates on `orderUpdate` / `orderStatusUpdate` / `adminOrderUpdate` / `newOrder` events.
- `src/api/axios.js` — Axios instance with `baseURL: '/api'` and `withCredentials: true`. Use this for all API calls.
- `src/redux/store.js` + `src/redux/slices/` — slices: `auth`, `cart`, `pizza`, `inventory`, `order`.
- `src/socket.js` — Socket.IO client (`autoConnect: false`); `connectSocket()` / `disconnectSocket()` helpers. URL is hardcoded to `http://localhost:5000`.
- `src/components/ProtectedRoute.jsx` — route guard; pass `adminOnly` for admin routes.
- `src/pages/` — split into `user/` and `admin/`; top-level files are auth pages.

The Vite dev server proxies `/api` → `http://localhost:5000` (see `vite.config.js`), so the frontend's relative `/api` base works in dev.

## Conventions

- **Backend is ES modules** — use `import`/`export`, always include the `.js` extension in relative imports.
- **Controllers** are `async (req, res, next)` and forward errors with `catch (error) { next(error); }`. JSON responses follow `{ success: boolean, message?, ...data }`.
- **Routes** apply `protect` and `adminOnly` as middleware in the route definition (e.g. `router.put('/admin/:id/status', protect, adminOnly, updateOrderStatus)`).
- **Redux slices** use `createAsyncThunk` calling the shared Axios `api`, fire `react-hot-toast` notifications inside `extraReducers`, and return `rejectWithValue(error.response?.data?.message || '...')` on failure.
- **Real-time updates**: when an action changes order state, emit to the relevant Socket.IO room(s) from the controller after persisting.

## Key flows

- **Auth**: JWT issued on login, stored in an httpOnly `token` cookie (also accepted as a `Bearer` header). Email verification + password reset via Resend.
- **Payment / order creation** (`controllers/paymentController.js`): `create-order` builds a Razorpay order from the cart; `verify` validates the HMAC-SHA256 signature, then **creates the Order, decrements `Inventory`, clears the cart, sends a confirmation email, and emits socket events** — orders are only created after payment is verified.
- **Order status**: admins update via `PUT /api/orders/admin/:id/status`; valid statuses are `Order Received`, `In Kitchen`, `Sent To Delivery`, `Delivered`. Each change appends to `statusHistory` and broadcasts to the user + admin rooms.

## Environment

Backend requires a `backend/.env` (see `backend/.env.example`): `PORT`, `NODE_ENV`, `CLIENT_URL`, `MONGO_URI`, `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_SECRET`, `RESEND_API_KEY`, `ADMIN_EMAIL`. On startup `seedAdmin()` creates a master admin from `ADMIN_EMAIL` (default password `Admin@123`).

## Gotchas

- The frontend Socket.IO URL (`src/socket.js`) is hardcoded to `localhost:5000` and is not driven by an env var.
- `server.js` defaults the CORS/Socket origin to `localhost:5174` when `CLIENT_URL` is unset, but the Vite dev server runs on `5173` — set `CLIENT_URL` to match.
- `frontend/src/` contains leftover Vite template files (`main.ts`, `counter.ts`, `style.css`, `assets/vite.svg`, `assets/typescript.svg`) that are unused — the real entry is `main.jsx`. Don't edit them; the app does not import them.
