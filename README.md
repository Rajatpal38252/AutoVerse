<div align="center">
  <img src="./client/public/favicon.svg" alt="AutoVerse Logo" width="76" height="76" />
  <h1>AutoVerse</h1>
  <p><strong>Discover. Compare. Drive.</strong></p>
  <p>Smart Automobile Discovery and Comparison Platform built with the MERN Stack</p>
</div>

---

## Deployment & Repository Links

| Resource | Status / Link |
| --- | --- |
| **Live Deployment (Frontend)** | [https://auto-verse-five.vercel.app](https://auto-verse-five.vercel.app/) *(Vercel Production — `client/` Vite SPA)* |
| **Backend API (Render)** | [https://autoverse-api-t38y.onrender.com](https://autoverse-api-t38y.onrender.com) *(Render Free Web Service, Singapore)* |
| **API Health Check** | [https://autoverse-api-t38y.onrender.com/api/v1/health](https://autoverse-api-t38y.onrender.com/api/v1/health) *(`database: "connected"`)* |
| **GitHub Repository** | [Rajatpal38252/AutoVerse](https://github.com/Rajatpal38252/AutoVerse) |

> **Verified Live Catalog**: Connected to MongoDB Atlas (`Immortal` Free M0 cluster, dedicated `autoverse` database) seeded idempotently with **42 vehicles** (**14 featured**) across **10 brands** and **5 powertrain types**. Note: Render's free tier may take up to ~50 seconds to wake after periods of inactivity.

---

## Project Overview

AutoVerse is a full-stack automobile discovery, comparison, and recommendation platform created for **Full Stack Development (FSD) Training** evaluation. It replaces fragmented brochures with structured specifications stored in MongoDB, normalized side-by-side comparisons (up to 3 vehicles), and a transparent rule-based finder quiz.

### Problem Statement & Objectives

- Eliminate inconsistent vehicle specification formats (e.g., comparing EV km range directly against ICE km/l mileage).
- Deliver genuine end-to-end MERN persistence with JWT authentication, `bcryptjs` hashing, and backend-enforced RBAC.
- Offer responsive discovery with server-side search, multi-facet filtering, sorting, and shareable URL pagination.
- Provide an administrative console powered by live MongoDB aggregations and charts.

---

## Core Features

- **Vehicle Discovery Engine (`/explore`)**: Search, brand/body/fuel/transmission/price/horsepower/seats/EV filters, sorting, pagination, URL-synced query parameters, loading skeletons, and empty states.
- **Vehicle Details (`/cars/:id`)**: Full INR pricing notice, normalized specs, conditional EV/ICE rows, safety/tech/comfort features, user ratings & reviews, garage/compare actions, and related models.
- **Side-by-Side Comparison Engine (`/compare`)**: Compare 2 or 3 vehicles simultaneously, highlight differing specs, separate EV vs. ICE efficiency rows, interactive Recharts charts, and save history to MongoDB. No arbitrary "overall winner" scores.
- **Rule-Based Recommendation Quiz (`/recommend`)**: Transparent deterministic scoring algorithm (100-point weighted rules — **not AI**) displaying match %, reasons, and trade-offs.
- **User Workspace (`/dashboard`, `/garage`, `/comparisons`, `/my-reviews`, `/settings`)**: Saved favourites, comparison history, personal review CRUD, and appearance/discovery preferences.
- **Admin Console (`/admin`, `/admin/vehicles`, `/admin/brands`, `/admin/users`, `/admin/reviews`)**: Real-time MongoDB analytics & Recharts charts, vehicle CRUD, brand management with referential safeguards, user role/status controls, and review moderation.
- **Design System**: Dark (`#080B12`) & light mode toggle, `Space Grotesk` headings, `Inter` body text, original SVG brand mark, accessible contrast, and responsive layouts.

---

## Technology Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS 3, React Router DOM 6, Axios, Lucide React, Recharts, React Hook Form, React Hot Toast, Context API, Framer Motion.
- **Backend**: Node.js 20+, Express.js 4, Mongoose 8, JWT, bcryptjs, Helmet, CORS, Express Rate Limit, Express Validator, Compression, Cookie Parser, Morgan, dotenv.
- **Database**: MongoDB Atlas (7 normalized collections with unique & compound indexes).
- **Testing & Quality**: Vitest, React Testing Library, Supertest, ESLint 9, Prettier, GitHub Actions CI.
- **Deployment Ready**: Vercel (`client/vercel.json`) + Render (`render.yaml`) + MongoDB Atlas.

---

## System Architecture

```mermaid
flowchart LR
    U["Browser (Desktop / Mobile)"]
    FE["React + Vite SPA (Vercel)"]
    API["Express REST API /api/v1 (Render)"]
    DB[("MongoDB Atlas (Mongoose)")]

    U -->|HTTPS| FE
    FE -->|Axios + JWT| API
    API -->|ODM Queries| DB
```

---

## Database Collections

1. **Users** (`name`, `email` unique, `passwordHash`, `role`, `isActive`, `avatar`, `preferences`)
2. **Brands** (`name` unique, `slug` unique, `country`, `foundedYear`, `description`, `website`)
3. **Vehicles** (`brandId`, `model`, `slug` unique, `variant`, `year`, `price`, `specifications`, `features`, `bodyType`, `fuelType`, `featured`, `ratingAverage`, `ratingCount`)
4. **Reviews** (`userId`, `vehicleId` — compound unique, `rating`, `title`, `comment`, `moderationStatus`)
5. **Favourites** (`userId`, `vehicleId` — compound unique)
6. **Comparisons** (`userId`, `vehicleIds` [2–3], `label`)
7. **ContactMessages** (`name`, `email`, `subject`, `message`, `status`)

---

## Folder Structure

```text
autoverse/
├── client/                  # React + Vite frontend
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/      # Logo, Navbar, Footer, VehicleCard, Charts, Modals
│   │   ├── context/         # ThemeContext, AuthContext, CompareContext
│   │   ├── layouts/         # MainLayout, DashboardLayout, AdminLayout
│   │   ├── pages/           # 23 public, user, and admin pages
│   │   ├── routes/          # ProtectedRoute & AdminRoute guards
│   │   ├── services/api.js  # Axios client & versioned API helpers
│   │   ├── tests/           # Vitest + RTL tests
│   │   └── utils/           # INR/spec/error formatters
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── server/                  # Express + Mongoose backend
│   ├── scripts/             # Idempotent seed & env-based admin init
│   ├── src/
│   │   ├── config/          # Env validation & MongoDB connection
│   │   ├── controllers/     # REST controllers
│   │   ├── middleware/      # Auth, RBAC, sanitize, rate limit, error handler
│   │   ├── models/          # 7 Mongoose schemas
│   │   ├── routes/          # /api/v1/* Express routers
│   │   ├── services/        # Deterministic recommendation algorithm
│   │   ├── tests/           # Vitest + Supertest API & security tests
│   │   ├── utils/           # ApiError, asyncHandler, JWT helpers
│   │   └── validators/      # express-validator rules
│   ├── .env.example
│   └── package.json
├── docs/                    # Academic evaluation documentation
├── .github/workflows/ci.yml # Automated lint, test, and build CI
├── render.yaml              # Render deployment blueprint
└── package.json             # Root monorepo scripts
```

---

## Local Setup & Installation

### Prerequisites

- Node.js `>= 20.0.0`
- npm `>= 10.0.0`
- MongoDB Atlas URI (or local MongoDB instance)

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy templates and fill in real local/Atlas values (never commit `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Key server variables:
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Strong random string (32+ characters)
- `CLIENT_URL` — Allowed frontend origin (e.g., `http://localhost:5173`)

Key client variables:
- `VITE_API_URL` — Backend API URL including `/api/v1` (e.g., `http://localhost:5000/api/v1`)

### 3. Seed Database (42 Vehicles, 10 Brands)

The seed script is **idempotent** (safe to re-run without duplicates):

```bash
npm run seed
```

### 4. Initialize Administrator Account (No Hardcoded Passwords)

```powershell
# PowerShell
$env:ADMIN_EMAIL="admin@autoverse.example"
$env:ADMIN_PASSWORD="StrongPassword123!"
npm run seed:admin
```

```bash
# macOS / Linux
ADMIN_EMAIL="admin@autoverse.example" ADMIN_PASSWORD="StrongPassword123!" npm run seed:admin
```

### 5. Run Development Servers

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/v1/health`

---

## Testing, Linting & Production Build

```bash
npm test      # Runs Vitest on server (17 tests) and client (10 tests)
npm run lint  # ESLint checks on server and client
npm run build # Builds production Vite bundle to client/dist
```

Actual latest run summary:
- Server tests: **17/17 passed** (`recommendation`, `api.health`, `auth.security`)
- Client tests: **14/14 passed** (`formatters`, `api.config`, `components`)
- ESLint: **0 errors, 0 warnings**
- Production build: **Succeeded** (`client/dist`)
- Live API checks: `/health` (`200`, `database: connected`), `/vehicles` (`42`, `14` featured), `/brands` (`10`), `/vehicles?fuelType=Electric&sort=power_desc` (`10` EVs), `/recommendations` (`rule-based`, `42` evaluated), RBAC guards (`/admin/stats` & `/favourites` return `401` unauthenticated), CORS preflight & GET headers verified for `https://auto-verse-five.vercel.app`.

---

## API Overview (`/api/v1`)

Full endpoint schemas and query params are documented in [`docs/API_DOCUMENTATION.md`](./docs/API_DOCUMENTATION.md):

- `GET /health`
- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `GET /users/me`, `PATCH /users/me`
- `GET /vehicles`, `GET /vehicles/summary`, `GET /vehicles/:id`, `POST /vehicles`, `PATCH /vehicles/:id`, `DELETE /vehicles/:id`
- `GET /brands`, `GET /brands/:id`, `POST /brands`, `PATCH /brands/:id`, `DELETE /brands/:id`
- `GET /vehicles/:id/reviews`, `POST /vehicles/:id/reviews`, `GET /reviews/mine`, `PATCH /reviews/:id`, `DELETE /reviews/:id`
- `GET /favourites`, `POST /favourites`, `DELETE /favourites/:vehicleId`
- `GET /comparisons`, `POST /comparisons`, `DELETE /comparisons/:id`
- `POST /recommendations`
- `GET /admin/stats`, `GET /admin/users`, `PATCH /admin/users/:id`, `GET /admin/reviews`, `PATCH /admin/reviews/:id`, `GET /admin/messages`
- `POST /contact`

---

## Academic Evaluation Documentation

- [`docs/PROJECT_REPORT.md`](./docs/PROJECT_REPORT.md) — Abstract, scope, requirements, challenges & solutions
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Layering, auth sequence diagram, security controls
- [`docs/DATABASE_SCHEMA.md`](./docs/DATABASE_SCHEMA.md) — ERD, indexes, integrity safeguards
- [`docs/API_DOCUMENTATION.md`](./docs/API_DOCUMENTATION.md) — Complete versioned REST API reference
- [`docs/TEST_REPORT.md`](./docs/TEST_REPORT.md) — Executed test & build results
- [`docs/DEPLOYMENT_GUIDE.md`](./docs/DEPLOYMENT_GUIDE.md) — Atlas, Render & Vercel setup steps
- [`docs/DEMO_SCRIPT.md`](./docs/DEMO_SCRIPT.md) — 5-minute live evaluation script
- [`docs/VIVA_QUESTIONS.md`](./docs/VIVA_QUESTIONS.md) — 32 project-specific viva Q&A
- [`docs/DEVELOPMENT_LOG.md`](./docs/DEVELOPMENT_LOG.md) — Phase-by-phase build log
- [`docs/SUBMISSION.md`](./docs/SUBMISSION.md) — Final institutional checklist

---

## Image Attribution & Data Disclaimer

- Illustrative automotive photography referenced in seed records is attributed to [Unsplash](https://unsplash.com) under the Unsplash License.
- INR ex-showroom prices and technical specification values in seed data are illustrative estimates for academic demonstration and should be verified locally before making purchasing decisions.

## License

Licensed under the [MIT License](./LICENSE).
