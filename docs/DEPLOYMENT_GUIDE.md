# AutoVerse — Deployment Guide

## Recommended Production Stack (Free Tier Friendly)

- **Database**: MongoDB Atlas (M0 free shared cluster)
- **Backend**: Render Web Service (`render.yaml` provided)
- **Frontend**: Vercel Static SPA (`client/vercel.json` provided)

> Verify current free-tier quotas and pricing on MongoDB Atlas, Render, and Vercel before provisioning.

---

## Step 1: Configure MongoDB Atlas

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Create a database user with a strong random password under **Database Access**.
3. Under **Network Access**, allow connections from your Render egress IPs (or `0.0.0.0/0` temporarily for evaluation).
4. Copy the connection string and set the database name to `autoverse`:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/autoverse?retryWrites=true&w=majority
   ```

## Step 2: Seed Database & Initialize Administrator

Run locally against your Atlas URI (never commit `.env`):

```bash
cd server
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET
npm run seed
```

Initialize the admin account using environment variables:

```powershell
# PowerShell
$env:ADMIN_EMAIL="admin@yourdomain.com"
$env:ADMIN_PASSWORD="ReplaceWithStrongPassword123!"
npm run seed:admin
```

```bash
# macOS / Linux
ADMIN_EMAIL="admin@yourdomain.com" ADMIN_PASSWORD="ReplaceWithStrongPassword123!" npm run seed:admin
```

## Step 3: Deploy Backend to Render

1. Push this repository to GitHub (`autoverse-mern`).
2. Create a new **Web Service** on [Render](https://render.com) connected to your repo (or use **Blueprint** pointing to `render.yaml`).
3. Root directory: `server`
4. Build command: `npm ci`
5. Start command: `npm start`
6. Health check path: `/api/v1/health`
7. Set environment variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<strong-random-32+-char-string>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
8. Verify `https://<your-render-app>.onrender.com/api/v1/health` returns `{ "success": true, "data": { "database": "connected" } }`.

## Step 4: Deploy Frontend to Vercel

1. Import the GitHub repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to `client`.
3. Framework Preset: **Vite**.
4. Build command: `npm run build` | Output directory: `dist`.
5. Environment variables:
   - `VITE_API_URL=https://<your-render-app>.onrender.com/api/v1`
   - `VITE_APP_NAME=AutoVerse`
   - `VITE_APP_URL=https://<your-vercel-app>.vercel.app`
6. Redeploy after adding env variables so Vite injects `VITE_API_URL` at build time.
7. Confirm `CLIENT_URL` on Render matches the exact Vercel URL (no trailing slash).

## Step 5: Post-Deployment Verification

- Test registration, login, logout, and page reload session persistence.
- Browse `/explore` and confirm vehicles load from MongoDB Atlas.
- Add vehicles to Compare, verify charts, and save comparison history.
- Save a favourite car to My Garage and reload.
- Submit a review and verify vehicle rating recalculates.
- Log in as admin, verify `/admin` analytics charts match database counts, and test CRUD.
- Update `README.md` with the verified live URLs, commit, and push.
