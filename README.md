# CreatorMarket

CreatorMarket is a work-in-progress marketplace for creators and brands exploring equity partnerships. This repository is a development scaffold: public pages, auth screens, an Express API, SQL schema files, and an ML scoring service. It is not a certified production service, and it does not publish prices, customer results, or compliance attestations.

If you are new to the repo, start here. Older files such as `PROJECT_SUMMARY.md`, `ARCHITECTURE.md`, and `DEPLOYMENT_GUIDE.md` describe an intended future system and include claims that the current code does not support.

## What is in the repo

```
creatormarket/
├── frontend/          Vite + React 18 web app
├── backend/           Express API (canonical entry: backend/src/server.js)
├── ml-service/        FastAPI matching/scoring service
├── backend/db/        Postgres/Supabase SQL files
├── docs/              API, deployment notes, and docs/AUDIT-2026-12.md
└── .github/workflows/ CI plus older manual-only workflows
```

The frontend is a **web** app. Ignore leftover React Native screens under `frontend/src/screens` unless you are deliberately cleaning them up.

The backend has more than one Express file. Use `backend/src/server.js`. `backend/server.js` re-exports that app and starts it when run directly. Do not use `backend/app.js` or `backend/dev-server.js` for new work.

## Prerequisites

- Node.js 20+
- npm
- Python 3.11+ for the ML service
- A Supabase project, or local development without one (the API will use a mock database client)

Redis is optional for the current local API path.

## First-time setup

```bash
git clone https://github.com/abmccull/creatormarket.git
cd creatormarket

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp ml-service/.env.example ml-service/.env
```

Edit the env files with local values. Do not commit `.env` files.

### Backend env that actually matters

`backend/src/server.js` reads:

- `JWT_SECRET` — required outside tests
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_KEY` or `SUPABASE_SERVICE_ROLE_KEY`
- `PORT` — default `3000`
- `CORS_ORIGIN` — comma-separated origins; local default includes `http://localhost:5173`

If Supabase values are missing, development uses a mock client. Production refuses to start without them.

### Frontend env

Vite only exposes `VITE_*` variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_URL=http://localhost:3000`

### Install

```bash
cd backend && npm ci
cd ../frontend && npm ci
cd ../ml-service && python3 -m pip install -r requirements.txt
```

## Run locally

Use three terminals.

**API** (http://localhost:3000):

```bash
cd backend
npm run dev
```

Health check: `GET http://localhost:3000/health`  
API root: `GET http://localhost:3000/api`

**Web app** (http://localhost:5173):

```bash
cd frontend
npm run dev
```

**ML service** (http://localhost:8001):

```bash
cd ml-service
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

The ML process loads large models from `requirements.txt`. The schema tests do not need those models.

## Database

SQL lives in `backend/db/`:

1. `001_schema.sql`
2. `002_rls_policies.sql`
3. `003_functions.sql`
4. `004_seed_data.sql` — local sample data only

`npm run db:migrate` and `npm run db:seed` do **not** execute SQL. They print the files to apply and refuse to run when `NODE_ENV=production`. Apply the files yourself with the Supabase SQL editor or `psql` against a local database.

Never run seed data or migrations against production from this repo.

## Useful commands

### Backend

```bash
cd backend
npm run dev          # nodemon src/server.js
npm start            # node src/server.js
npm run lint
npm run type-check   # JavaScript syntax check
npm test             # Jest suite in tests/core
```

### Frontend

```bash
cd frontend
npm run dev
npm run lint         # live Vite app paths
npm run type-check   # live Vite app tsconfig
npm test             # Vitest
npm run build
```

### ML service

```bash
cd ml-service
python -m pytest tests/test_schemas.py -q
```

## Current API surface

Canonical backend routes are mounted at `/api/v1`:

- `/api/v1/auth` — signup, login, logout, refresh, password reset
- `/api/v1/users` — authenticated profile routes
- `/api/v1/matches` — authenticated match routes
- `/api/v1/search`
- `/api/v1/admin` — admin role required
- `/api/v1/integrations` — third-party integration stubs

Treat these as scaffold endpoints. Confirm behavior against the route files before building a client.

## Frontend routes

Public:

- `/`, `/about`, `/features`, `/pricing`, `/contact`
- `/how-it-works`, `/for-creators`, `/for-brands`

Auth:

- `/auth/login`, `/auth/signup`, `/auth/forgot-password`, `/auth/reset-password`

Signed-in placeholders:

- `/dashboard`, `/discovery`, `/matches`, `/chat`, `/profile`, `/settings`, `/agreements`, `/onboarding`

Pricing, metrics, and contact details on public pages are marked `[PLACEHOLDER: ...]` until real values exist.

## Tests and CI

Pull requests and pushes to `main`/`develop` run `.github/workflows/ci.yml`:

- backend install, lint, typecheck, test
- frontend install, lint, typecheck, test, build
- ML schema tests

Older workflows in `.github/workflows/` are manual (`workflow_dispatch`) only. Do not treat them as the merge check, and do not use them to deploy.

The maintained automated tests are:

- `backend/tests/core/*.test.js`
- `frontend/src/**/*.test.ts(x)`
- `ml-service/tests/test_schemas.py`

## Project conventions for new work

- Keep secrets in env files. Never commit keys.
- Keep match scores on the schema’s 0–100 scale.
- Do not invent prices, reviews, statistics, or customer claims. Use `[PLACEHOLDER: ...]` until a real source exists.
- Prefer `backend/src/` and the live Vite pages under `frontend/src/pages`, `routes`, `layouts`, and `lib`.
- Read `docs/AUDIT-2026-12.md` before changing CI, auth, or dependencies.

## Known limits

- Signed-in product pages are stubs.
- Frontend TypeScript models and SQL column names are not fully aligned.
- Several npm advisories remain because the fix is a major upgrade.
- Tracked files `Shopify Plus Recharge Accounts.xlsx`, `deck.pptx`, and `Creator_Brand_Equity_Partnership_Marketplace_PRD.zip` are still in git. Do not add more office/zip artifacts.

## License

No root license file is present in this repository. Backend package metadata lists MIT; confirm licensing with the repository owner before reuse.
