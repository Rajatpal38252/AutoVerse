# AutoVerse — 32 Project-Specific Viva Questions & Answers

## Architecture & MERN Stack

1. **Why did you choose the MERN stack for AutoVerse?**
   Full JavaScript ES6+ uniformity across client, server, and database layer simplifies validation, reduces context switching, and supports rapid REST API iteration with Mongoose schema modeling.

2. **How is the repository organized?**
   It uses a clean monorepo with `client/` (React 18 + Vite + Tailwind), `server/` (Express + Mongoose), `docs/` (academic & technical docs), `.github/workflows/` (CI), and root-level helper scripts in `package.json`.

3. **Why did you separate `app.js` and `server.js` on the backend?**
   Separating Express app creation (`app.js`) from database connection and `app.listen` (`server.js`) allows Supertest to import the app directly in automated tests without starting duplicate server listeners.

4. **How do React Context providers divide state responsibilities?**
   `ThemeContext` manages dark/light mode, `AuthContext` manages the user session and favourite IDs, and `CompareContext` tracks the 2–3 selected vehicles for side-by-side comparison.

5. **Why did you choose Vite instead of Create React App?**
   CRA is deprecated. Vite offers instant ES-module dev startup, fast HMR, native Vitest integration, and optimized Rollup production builds.

## Database & Mongoose

6. **What collections exist in AutoVerse's MongoDB database?**
   Seven collections: `users`, `brands`, `vehicles`, `reviews`, `favourites`, `comparisons`, and `contactmessages`.

7. **Why use ObjectId references instead of embedding vehicles inside brands?**
   Vehicles are queried, filtered, sorted, paginated, reviewed, and compared independently. Referencing `brandId` avoids document bloat and keeps brand metadata normalized.

8. **What compound unique indexes did you create and why?**
   `reviews` enforces `{ userId: 1, vehicleId: 1 }` (unique) so each user writes at most one review per car. `favourites` enforces `{ userId: 1, vehicleId: 1 }` (unique) to prevent duplicate garage entries.

9. **How do you ensure data integrity when deleting a Brand?**
   `deleteBrand` counts referencing vehicles first; if any exist, it returns `409 Conflict` instead of leaving orphaned `brandId` references.

10. **What happens when a Vehicle is deleted?**
    `deleteVehicle` cascades deletion using `Promise.all` to remove related `Review`, `Favourite`, and `Comparison` records alongside the vehicle document.

11. **How are vehicle average ratings kept accurate?**
    `Review.recalculateVehicleRating(vehicleId)` runs a MongoDB `$match` + `$group` aggregation over `approved` reviews whenever a review is created, edited, moderated, or deleted.

12. **What makes `scripts/seed.js` idempotent?**
    Each brand and vehicle has a deterministic unique `slug`. The seed script checks for an existing document by slug and updates it in place rather than inserting duplicates on repeated runs.

## Authentication & Security

13. **How are passwords stored securely?**
    Plaintext passwords are never stored. `User.hashPassword` hashes passwords with `bcryptjs` using 12 salt rounds, and `passwordHash` has `select: false` plus JSON transform deletion so it never leaks in API responses.

14. **How do you enforce Role-Based Access Control (RBAC)?**
    Backend middleware `protect` verifies the JWT and loads the active user; `authorize('admin')` rejects non-admins with `403 Forbidden`. Frontend route guards improve UX, but actual security is enforced on the server.

15. **How does the server accept JWTs?**
    `extractToken` reads either the `Authorization: Bearer <token>` header or the `autoverse_token` HttpOnly cookie, supporting both cross-origin SPA hosting and REST clients.

16. **How do you protect against NoSQL injection?**
    `middleware/sanitize.js` recursively strips object keys beginning with `$`, containing `.`, or matching `__proto__`/`constructor`/`prototype`, and `express-validator` validates expected types.

17. **What security headers and rate limits are enabled?**
    `helmet` sets protective HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`, etc.). `express-rate-limit` caps general API traffic and enforces a stricter limiter on `/auth/register` and `/auth/login`.

18. **How are CORS restrictions configured for production?**
    In production, Express only allows origins listed in `CLIENT_URL`, blocking arbitrary cross-origin callers while allowing `http://localhost:*` in local development.

19. **Why does `initAdmin.js` refuse to run without environment variables?**
    Hardcoding admin credentials inside source code creates a severe security vulnerability. Requiring `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the runtime environment follows twelve-factor security practices.

20. **What prevents an admin from accidentally locking themselves out?**
    `updateAdminUser` compares `req.params.id` with `req.user._id` and blocks removing your own `admin` role or setting `isActive` to `false`.

## Core Application Logic

21. **How does server-side filtering and pagination work on `/api/v1/vehicles`?**
    The controller dynamically constructs a MongoDB filter object from query parameters (`brand`, `bodyType`, `fuelType`, `minPrice`, `maxPrice`, `minHp`, `seats`, `electric`, `featured`, `search`), maps `sort` against an allowlist, and applies `skip`/`limit` with metadata (`total`, `totalPages`).

22. **Why sync Explore filters with URL query parameters?**
    Using React Router's `useSearchParams` makes every filtered catalog view bookmarkable, refresh-safe, and shareable with another person.

23. **How does the comparison engine avoid misleading metrics?**
    EV driving range (`km`) and battery capacity (`kWh`) are never merged into ICE fuel economy (`km/l`). The comparator shows conditional separate rows, highlights differing specs, and avoids inventing an arbitrary "overall winner" score.

24. **Why is the recommendation engine rule-based instead of calling an external AI API?**
    Rule-based scoring avoids paid external API keys, guarantees deterministic explainable results (`matchPercentage`, explicit `reasons`, and `tradeOffs`), and never misrepresents simple logic as artificial intelligence.

25. **How does `scoreVehicle` handle missing specifications?**
    Optional fields use safe null checks (`mileageKmpl`, `electricRangeKm`, `safetyRating`, `bootSpaceLiters`) so vehicles lacking an inapplicable metric (e.g., displacement on an EV) never cause `NaN` scores or crashes.

26. **How are vehicle images handled when external CDNs fail or go offline?**
    The `<VehicleImage />` component listens to `onError` and switches to a styled automotive SVG fallback card showing the vehicle name.

## Testing, CI/CD & Deployment

27. **What testing libraries did you use?**
    `Vitest` as the test runner for both packages, `Supertest` for Express HTTP/security assertions, and `React Testing Library` + `jsdom` for frontend component and formatter tests.

28. **What does the GitHub Actions workflow verify?**
    `.github/workflows/ci.yml` runs on pushes/PRs to `main`, executing `npm ci`, ESLint, and Vitest on the server, and `npm ci`, ESLint, Vitest, and `vite build` on the client.

29. **Why does `client/vercel.json` include a rewrite rule?**
    Single-Page Applications handle routing client-side. Rewriting `/(.*)` to `/index.html` ensures refreshing deep links like `/cars/bmw-i4-edrive40-m-sport-2025` loads the React app instead of returning a static 404.

30. **Why must `VITE_API_URL` be configured before Vercel builds?**
    Vite statically replaces `import.meta.env.VITE_API_URL` at build time rather than reading runtime Node environment variables.

31. **What does `GET /api/v1/health` return?**
    API status, `NODE_ENV`, live Mongoose connection state (`connected`/`disconnected`), uptime in seconds, and ISO timestamp — used by Render for automated health monitoring.

32. **How do you prevent secrets from leaking into Git history?**
    `.gitignore` excludes all `.env` files, only placeholder `.env.example` templates are committed, and MongoDB/JWT/Admin credentials are supplied via environment settings at runtime.
