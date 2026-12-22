# AutoVerse — Evaluation Submission Checklist

| Field | Status / Value |
| --- | --- |
| Project Name | AutoVerse — Smart Automobile Discovery & Comparison Platform |
| Tagline | Discover. Compare. Drive. |
| Developer Name | Rajatpal38252 (`rajatpal38252@gmail.com`) |
| Technology Stack | MongoDB, Express.js, React.js, Node.js (MERN) |
| GitHub Repository Link | **BLOCKED — Pending authenticated GitHub remote URL** |
| Live Frontend URL (Vercel) | **BLOCKED — Pending Vercel deployment** |
| Live Backend API URL (Render) | **BLOCKED — Pending Render deployment** |
| MongoDB Atlas Database | **BLOCKED — Pending `MONGODB_URI` connection string** |
| Local Automated Tests | **PASS** — Server: 17/17 passed; Client: 10/10 passed |
| ESLint Checks | **PASS** — 0 errors, 0 warnings on server & client |
| Production Build (`vite build`) | **PASS** — Built cleanly into `client/dist` |

## Required User Actions to Complete Live Submission

1. **Create GitHub repository** named `autoverse-mern` and provide the remote URL (or push via authenticated Git).
2. **Create MongoDB Atlas M0 cluster** and supply `MONGODB_URI` to run `npm run seed` and `npm run seed:admin`.
3. **Deploy backend on Render** (`server/` root or `render.yaml`) with `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`.
4. **Deploy frontend on Vercel** (`client/` root) with `VITE_API_URL` pointing to the Render `/api/v1` URL.
5. **Update `README.md`** with the verified live deployment links and genuine screenshots from the hosted app, then commit and push.

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for exact step-by-step commands.
