# AutoVerse — System Architecture

## 1. High-Level MERN Architecture

AutoVerse follows a decoupled three-tier client–server architecture:

```mermaid
flowchart LR
    U["User Browser (Desktop / Tablet / Mobile)"]
    FE["React 18 + Vite SPA (Vercel)"]
    API["Express.js REST API /api/v1 (Render)"]
    DB[("MongoDB Atlas (Mongoose ODM)")]

    U -->|HTTPS| FE
    FE -->|Axios + JWT Bearer / Cookie| API
    API -->|Mongoose ODM Queries| DB
```

## 2. Backend Layering (`server/src/`)

| Layer | Responsibility | Key Files |
| --- | --- | --- |
| Entry & App | Security middleware, CORS, compression, JSON parsing, route mounting | `server.js`, `app.js` |
| Configuration | Environment validation & MongoDB connection lifecycle | `config/env.js`, `config/db.js` |
| Middleware | JWT auth guard, RBAC, validation handler, NoSQL sanitizer, rate limiting, centralized error handler | `middleware/*.js` |
| Routes | Versioned REST endpoints under `/api/v1/*` | `routes/*.js` |
| Validators | Declarative `express-validator` schemas per endpoint | `validators/*.js` |
| Controllers | Request orchestration, authorization checks, response formatting | `controllers/*.js` |
| Services | Pure business logic (deterministic rule-based recommender) | `services/recommendationService.js` |
| Models | Mongoose schemas, indexes, hooks, and instance/static methods | `models/*.js` |

## 3. Frontend Layering (`client/src/`)

| Layer | Responsibility | Key Files |
| --- | --- | --- |
| Routing & Guards | Public, Protected User, and Admin routes | `App.jsx`, `routes/ProtectedRoute.jsx` |
| Layouts | Consistent navigation shells for public, user workspace, and admin console | `layouts/*.jsx` |
| State Context | Theme (`dark`/`light`), Authentication & Favourites, Comparison Tray (max 3) | `context/*.jsx` |
| API Layer | Axios instance with Bearer token injection and typed API groups | `services/api.js` |
| UI Components | Reusable logo, cards, skeletons, rating, charts, confirmation dialogs | `components/*.jsx` |
| Pages | 23 functional application views covering discovery, comparison, quiz, user & admin flows | `pages/**/*.jsx` |

## 4. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    participant C as React Client
    participant A as Express /api/v1/auth
    participant M as Protect / Authorize Middleware
    participant DB as MongoDB Atlas

    C->>A: POST /auth/register or /auth/login
    A->>DB: Lookup user & verify bcrypt hash
    DB-->>A: User document (passwordHash excluded in response)
    A-->>C: 200/201 + JWT token + HttpOnly cookie
    C->>M: Request protected endpoint with Bearer JWT
    M->>M: Verify signature & expiration
    M->>DB: Confirm user exists & isActive === true
    M-->>C: Allow or 401/403 JSON error
```

## 5. Security Controls

- **Password hashing**: `bcryptjs` with salt rounds = 12.
- **NoSQL Injection Mitigation**: Recursive request sanitizer removes `$`-prefixed keys, dot-notation keys, and prototype pollution vectors (`__proto__`, `constructor`, `prototype`).
- **Headers & CORS**: `helmet` headers + allowlist-restricted production CORS.
- **Rate Limiting**: General API limit (`RATE_LIMIT_MAX` per window) and tighter authentication limiter (30 requests / 15 min).
- **Least Privilege**: Role checks (`authorize('admin')`) run exclusively on the backend before executing privileged operations.
- **Self-Lockout Guard**: Admins cannot demote or deactivate their own active account.
