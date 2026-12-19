# V2V Tech – Engagement Showcase & Photo Review Platform

Corporate engagement showcase for **V2V Tech – Vision To Value Technologies**, featuring Student Industrial Visits, Farmer Engagement, Bulk Buyers, MSME Interactions, and Customer Experiences with 95 evidence-linked reviews.

---

## Local Development

```bash
npm install
npx prisma generate
npm run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To regenerate the image manifest and thumbnails manually:

```bash
npm run manifest
```

To run automated tests and production build:

```bash
npm test
npm run build
```

---

## Hosting on Render (Step-by-Step)

A `render.yaml` Blueprint and `/api/health` endpoint are included for one-click or manual Render deployment.

### 1. Push Project to GitHub
Make sure your original photo folders (`students visit/`, `farmer review/`, `bulk buyer/`, `customer reveiw/`, `msme/`), `public/assets/v2v-logo.png`, `data/testimonials.json`, and `render.yaml` are committed:

```bash
git init
git add .
git commit -m "Initial V2V Tech Engagement Showcase"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

*(Note: `.env`, `node_modules/`, `.next/`, `public/v2v-thumbs/`, and `prisma/dev.db` are excluded via `.gitignore`; Render regenerates thumbnails and `data/image-manifest.json` automatically during `npm run build`.)*

### 2. Create Web Service on Render
- **Option A (Blueprint):** In Render Dashboard → **New +** → **Blueprint** → select your GitHub repository (Render reads `render.yaml` automatically).
- **Option B (Manual Web Service):** In Render Dashboard → **New +** → **Web Service** → connect your GitHub repository and use these exact settings:
  - **Runtime:** `Node`
  - **Build Command:** `npm ci && npx prisma generate && npm run build`
  - **Start Command:** `npm run start`
  - **Health Check Path:** `/api/health`

### 3. Environment Variables in Render
| Key | Value |
|---|---|
| `NODE_VERSION` | `20` |
| `NEXT_TELEMETRY_DISABLED` | `1` |
| `AUTH_SECRET` | Click **Generate** (32+ char random secret) |
| `DATABASE_URL` | `file:./dev.db` (or your Render PostgreSQL URL) |
| `ADMIN_EMAIL` | Your admin email |
| `ADMIN_PASSWORD` | Your strong admin password |

### 4. Optional: Persistent PostgreSQL on Render
If you want persistent user accounts and admin-uploaded photos across deploys:
1. Create a **PostgreSQL** database in Render.
2. Set `provider = "postgresql"` in `prisma/schema.prisma`.
3. Set `DATABASE_URL` in Render Web Service environment variables to your Render PostgreSQL **Internal Database URL**.
4. Update the Build Command to: `npm ci && npx prisma generate && npx prisma db push && npm run build`.
