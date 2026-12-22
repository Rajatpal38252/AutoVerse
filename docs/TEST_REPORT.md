# AutoVerse — Test Report

All results below reflect **actual executed commands** recorded during development.

## Summary

| Suite | Tool | Files | Passed | Failed | Status |
| --- | --- | --- | --- | --- | --- |
| Backend Unit & API | Vitest + Supertest | 3 | 17 | 0 | PASS |
| Frontend Unit & Component | Vitest + React Testing Library | 2 | 10 | 0 | PASS |
| Backend Lint | ESLint 9 | `src`, `scripts` | 0 errors | 0 | PASS |
| Frontend Lint | ESLint 9 | `src` | 0 errors | 0 | PASS |
| Production Build | Vite 6 | `client/dist` | Built in 8.79s | 0 | PASS |

## 1. Executed Backend Tests (`npm test --prefix server`)

Command executed with `NODE_ENV=test` (outside sandbox so Supertest could bind ephemeral `127.0.0.1` ports):

- `src/tests/recommendation.test.js` (**3 passed**):
  - EV SUV scored highest for urban electric buyer under ₹20 Lakh with reasons & trade-offs.
  - 7-seat Hybrid MUV scored highest for family buyer.
  - Budget overshoot generates explicit trade-off text.
- `src/tests/api.health.test.js` (**3 passed**):
  - `GET /` returns AutoVerse API welcome payload.
  - `GET /api/v1/health` returns `200`, `status: "ok"`, and Helmet headers (`x-content-type-options: nosniff`, `x-frame-options`).
  - Unknown routes return `404` JSON envelope.
- `src/tests/auth.security.test.js` (**11 passed**):
  - Rejects invalid registration email/name/weak password (`400`).
  - Rejects login with missing password (`400`).
  - Blocks unauthenticated access to `/auth/me`, `/users/me`, `/favourites`, `/comparisons`, `/admin/stats`, `POST /vehicles`, `POST /brands` (`401`).
  - Rejects invalid Bearer JWT (`401`).
  - Signs and verifies JWT tokens.
  - Hashes and verifies passwords via `bcryptjs`.
  - Strips `passwordHash` in `User.toJSON()`.
  - Enforces RBAC (`authorize('admin')` returns `403` for `user`).
  - Sanitizes `$gt`, `$ne`, dot-keys, and trims whitespace.
  - Validates contact form payload (`400`).
  - `POST /api/v1/auth/logout` clears auth cookie (`200`).

## 2. Executed Frontend Tests (`npm test --prefix client`)

- `src/tests/formatters.test.js` (**4 passed**):
  - Indian Rupee formatting (`₹15,00,000`), Lakhs/Crores compact notation (`₹25.00 Lakh`, `₹1.42 Cr`).
  - Graceful `N/A` fallback for missing/null specs.
  - Structured validation & server error message extraction.
- `src/tests/components.test.jsx` (**6 passed**):
  - `Logo` renders wordmark and tagline.
  - `EmptyState` displays title and description.
  - `ConfirmDialog` fires confirm and cancel callbacks.
  - `StarRating` interactive selection callback.
  - `VehicleCard` displays brand, model, price, horsepower, and EV range.
  - `NotFoundPage` and `AboutPage` render cleanly.

## 3. Production Build (`npm run build --prefix client`)

- `dist/index.html` — `1.07 kB` (gzip `0.57 kB`)
- `dist/assets/index-CZEy-j8X.css` — `41.43 kB` (gzip `7.07 kB`)
- `dist/assets/index-wcXsX_PY.js` — `1,422.46 kB` (gzip `369.29 kB`)
- Note: Vite emitted an informational chunk-size advisory (`> 500 kB`) due to Recharts + Framer Motion bundled in the main chunk.

## 4. Not Yet Executed (Requires Live MongoDB Atlas & Deployment Credentials)

The following live integration tests are **PENDING** until MongoDB Atlas URI, Render backend, and Vercel frontend are provisioned:

- Full MongoDB CRUD round-trip against live Atlas cluster (seed, register, login, vehicle create/update/delete, brand delete guard, review rating aggregation).
- Cross-origin cookie/CORS verification between live Vercel and Render domains.
- Responsive visual screenshot verification from live deployed URLs.
