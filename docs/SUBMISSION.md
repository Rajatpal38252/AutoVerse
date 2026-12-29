# AutoVerse — Evaluation Submission Checklist

| Field | Status / Value |
| --- | --- |
| Project Name | AutoVerse — Smart Automobile Discovery & Comparison Platform |
| Tagline | Discover. Compare. Drive. |
| Developer Name | Rajatpal38252 (`218914224+Rajatpal38252@users.noreply.github.com`) |
| Technology Stack | MongoDB Atlas, Express.js, React.js, Node.js (MERN) |
| GitHub Repository Link | **PASS** — [https://github.com/Rajatpal38252/AutoVerse](https://github.com/Rajatpal38252/AutoVerse) |
| Live Frontend URL (Vercel) | **PASS** — [https://auto-verse-five.vercel.app/](https://auto-verse-five.vercel.app/) |
| Live Backend API URL (Render) | **PASS** — [https://autoverse-api-t38y.onrender.com](https://autoverse-api-t38y.onrender.com) |
| API Health Check URL | **PASS** — [https://autoverse-api-t38y.onrender.com/api/v1/health](https://autoverse-api-t38y.onrender.com/api/v1/health) (`database: "connected"`) |
| MongoDB Atlas Database | **PASS** — `Immortal` Free M0 (`ap-south-1`), dedicated `autoverse` DB (`autoverse_app` user, `readWrite` on `autoverse`) |
| Seeded Records | **PASS** — `42` vehicles (`14` featured), `10` brands; idempotent re-run verified (`0` created, `10`/`42` updated) |
| Local Automated Tests | **PASS** — Server: `17/17` passed; Client: `14/14` passed (`31/31` total) |
| ESLint & Build | **PASS** — `0` errors/warnings on server & client; Vite production build succeeded |
| Git Commit History | **PASS** — `70+` meaningful commits on `main` (exceeds 50-commit minimum) |

## Verified Production Architecture

- **Frontend:** Vercel Production (`auto-verse`, `client/` root, Vite SPA, `VITE_API_URL=https://autoverse-api-t38y.onrender.com/api/v1`).
- **Backend:** Render Free Web Service (`autoverse-api`, Singapore, `server/` root, `npm ci` / `npm start`, health check `/api/v1/health`, `Auto-Deploy: On Commit`).
- **Database:** MongoDB Atlas Free M0 (`Immortal`, AWS Mumbai `ap-south-1`, dedicated `autoverse` database).

## Notes & Known Limitations

- Render Free tier spins down after inactivity; cold starts can take up to ~50 seconds (handled cleanly with loading hints, `60s` Axios timeout, and Retry buttons).
- Prices and specifications in seed data are illustrative INR values for academic demonstration.
- To initialize your personal administrator account on production, run `npm run seed:admin` locally inside `server/` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` set as environment variables (never hardcoded or committed).
