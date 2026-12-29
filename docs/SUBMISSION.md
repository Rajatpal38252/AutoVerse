# AutoVerse — Evaluation Submission Checklist

| Field | Status / Value |
| --- | --- |
| Project Name | AutoVerse — Smart Automobile Discovery & Comparison Platform |
| Tagline | Discover. Compare. Drive. |
| Developer Name | Rajatpal38252 (`rajatpal38252@gmail.com`) |
| Technology Stack | MongoDB, Express.js, React.js, Node.js (MERN) |
| GitHub Repository Link | **PASS** — [https://github.com/Rajatpal38252/AutoVerse](https://github.com/Rajatpal38252/AutoVerse) |
| Live Frontend URL (Vercel) | **PASS** — [https://auto-verse-five.vercel.app/](https://auto-verse-five.vercel.app/) |
| Live Backend API URL (Render) | **BLOCKED — Pending Render deployment** |
| MongoDB Atlas Database | **BLOCKED — Pending `MONGODB_URI` connection string** |
| Local Automated Tests | **PASS** — Server: 17/17 passed; Client: 10/10 passed |
| ESLint Checks | **PASS** — 0 errors, 0 warnings on server & client |
| Production Build (`vite build`) | **PASS** — Built cleanly into `client/dist` |

## Remaining User Actions for Full Live MERN Stack

1. **Create MongoDB Atlas M0 cluster** and supply `MONGODB_URI` to run `npm run seed` and `npm run seed:admin`.
2. **Deploy backend on Render** (`server/` root or `render.yaml`) with `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL=https://auto-verse-five.vercel.app`.
3. **Add `VITE_API_URL` on Vercel** pointing to `https://<your-render-service>.onrender.com/api/v1` and redeploy Vercel.
4. **Update `README.md`** with the live Render API link once deployed, commit, and push.

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for exact step-by-step commands.
