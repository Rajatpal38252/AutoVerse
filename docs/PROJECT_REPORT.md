# AutoVerse — Academic Project Report

## 1. Abstract

**AutoVerse** (*Discover. Compare. Drive.*) is a full-stack smart automobile discovery and comparison web application built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js). Designed for Full Stack Development (FSD) Training evaluation, AutoVerse enables guests, registered users, and administrators to explore structured vehicle catalogs, inspect normalized technical specifications, compare up to three vehicles side by side with interactive charts, save favourites in a personal garage, publish moderated community reviews, and receive transparent rule-based vehicle recommendations.

## 2. Problem Statement

Prospective car buyers frequently switch between fragmented manufacturer brochures, third-party blogs, and inconsistent specification tables that mix incomparable units (such as EV range vs. petrol mileage). Users need a single, responsive, data-driven platform that normalizes specifications, enforces transparent comparison rules without misleading scores, and persists personal shortlists securely.

## 3. Objectives

1. Design and build a clean, production-structured MERN Stack monorepo (`client/` and `server/`).
2. Model 7 interrelated MongoDB collections using Mongoose with validation, references, and compound unique indexes.
3. Implement secure JWT authentication, `bcryptjs` password hashing, and backend-enforced role-based access control (RBAC).
4. Provide server-side search, multi-facet filtering, sorting, and pagination synced with shareable URL query parameters.
5. Build a side-by-side 2–3 vehicle comparison engine with interactive Recharts visualizations.
6. Implement a transparent, deterministic rule-based vehicle recommendation quiz (explicitly avoiding misleading "AI" claims).
7. Deliver a complete administrative console with live MongoDB analytics, CRUD workflows, user controls, and review moderation.
8. Automate linting, testing, and production builds with GitHub Actions CI.

## 4. Scope

- **In Scope**: 23 frontend pages, versioned `/api/v1` REST APIs, 42-vehicle idempotent seed catalog across 10 brands, dark/light theme support, responsive layouts, automated Vitest/Supertest/RTL test suites, deployment configurations for Render & Vercel, and comprehensive academic documentation.
- **Out of Scope**: Real-time dealership pricing APIs, loan/EMI payment gateways, or live telematics/OBD vehicle feeds.

## 5. Functional Requirements

- **Guest**: Browse catalog, filter/sort/paginate, inspect vehicle specs, compare 2–3 cars, read approved reviews, take recommendation quiz, submit contact messages, register/login.
- **Registered User**: All guest actions plus persistent My Garage (favourites), saved comparison history, creating/editing/deleting personal reviews, profile & preference management, and dashboard overview.
- **Administrator**: Protected `/admin` console displaying real MongoDB aggregates/charts, full vehicle CRUD, brand management with deletion safeguards, user role/status management, and review moderation.

## 6. Non-Functional Requirements

- **Security**: Helmet HTTP headers, restricted CORS, rate limiting, `express-validator` validation, recursive NoSQL operator sanitizer, bcrypt hashing (12 salt rounds), no password hash exposure.
- **Reliability & Data Integrity**: Compound unique indexes prevent duplicate reviews/favourites; brand deletion blocked while vehicles reference it; vehicle deletion cascades references; rating aggregates auto-recalculate.
- **Usability & Accessibility**: Responsive mobile/tablet/desktop layouts, loading skeletons, empty states, confirmation dialogs before destructive operations, dark/light modes, clear contrast.
- **Maintainability**: Modular controller/service/validator separation, ESLint & Prettier configs, consistent API response envelope.

## 7. Rule-Based Recommendation Algorithm

Located in `server/src/services/recommendationService.js`, the engine scores every vehicle deterministically out of **100 points**:

| Factor | Weight | Scoring Rule |
| --- | --- | --- |
| Budget Fit | 30 pts | Full score inside range; partial credit within +15% above max or -20% below min |
| Body Type | 20 pts | Full score if vehicle matches selected body types |
| Fuel Type | 15 pts | Full score on exact match; partial credit (55%) for Hybrid when Electric selected |
| Seating Capacity | 15 pts | Full score if seats >= requested; partial credit if 1 seat short |
| Driving Style | 12 pts | Evaluates transmission/efficiency (city), power/range (highway), hp/0–100 (performance), safety/boot (family), AWD/4WD/SUV (offroad) |
| Priority Features | 8 pts | Proportional match against Safety, Efficiency, Technology, Performance, Comfort tags |

Each result returns `matchPercentage`, up to 4 human-readable `reasons`, and up to 3 honest `tradeOffs`.

## 8. Technical Challenges & Solutions

| Challenge | Solution |
| --- | --- |
| Comparing EVs and ICE cars accurately without misleading metrics | Separated ICE/Hybrid mileage (`km/l`) and EV range (`km`)/battery (`kWh`) into distinct conditional rows with an explicit explanatory notice. |
| Preventing NoSQL injection in Express 4 + Node 24 | Built a clean recursive sanitizer (`middleware/sanitize.js`) stripping `$`-keys, dot-keys, and prototype pollution vectors. |
| Maintaining accurate vehicle ratings after edits/moderation | Added a Mongoose static aggregation method (`Review.recalculateVehicleRating`) invoked on every create, update, moderate, and delete event. |
| Preventing broken external car images offline | Built `<VehicleImage />` with graceful `onError` fallback to an original automotive SVG placeholder card. |

## 9. Future Enhancements

- Refresh token rotation & email verification flow.
- MongoDB Atlas Search for typo-tolerant fuzzy autocomplete.
- Shareable read-only comparison PDF export.
- Multi-image gallery upload via Cloudinary / S3.
- Live E2E Playwright suite against deployed staging environments.
