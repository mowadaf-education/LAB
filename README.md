<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/9137fe80-1a36-40c2-be63-979b26259c24

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy (Google Cloud Run)

The repository includes a multi-stage `Dockerfile` (`node:20-slim`) and a GitHub Actions workflow (`.github/workflows/deploy.yml`) targeting Cloud Run on port `3000`.

### Required Runtime Environment Variables

Set these on the Cloud Run service:

- `GEMINI_API_KEY` — Server-side Gemini API key fallback
- `AI_KEY_ENCRYPTION_SECRET` — 32+ character secret used for AES-256-GCM encryption of per-user Gemini API keys (must match Cloud Functions if deployed)
- `SESSION_SECRET` *(optional)* — 32+ character secret for signing/encrypting `HttpOnly` session cookies (`mekhbari_session`); falls back to `AI_KEY_ENCRYPTION_SECRET` if unset
- `APP_URL` — Public base URL of the deployed Cloud Run service (e.g. `https://ais-pre-taasz6avz63v2tmlffkref-711250098837.europe-west2.run.app`)
- `CORS_ORIGIN` — Allowed frontend origin(s) for `/api/*` requests (comma-separated if multiple)

### Required GitHub Repository Configuration

- **Secrets**:
  - `GCP_SA_KEY` — JSON key for a Google Cloud service account with Cloud Run Developer, Cloud Build Editor, Artifact Registry Writer, and Service Account User roles
  - `VITE_RECAPTCHA_SITE_KEY` *(optional)* — Public reCAPTCHA Enterprise site key if overriding `firebase-applet-config.json`
- **Variables**:
  - `GCP_CLOUD_RUN_SERVICE` — Target Cloud Run service name (the deploy job is skipped if unset)
  - `GCP_REGION` *(optional, defaults to `europe-west2`)* — Target Google Cloud region
  - `VITE_API_BASE_URL` *(optional, defaults to live Cloud Run URL)* — Backend API origin baked into static Vite builds

### First Manual Deploy (`gcloud`)

```bash
gcloud run deploy lab-education-dz \
  --source . \
  --region europe-west2 \
  --port 3000 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,APP_URL=https://YOUR_SERVICE_URL,CORS_ORIGIN=https://YOUR_SERVICE_URL" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest,AI_KEY_ENCRYPTION_SECRET=AI_KEY_ENCRYPTION_SECRET:latest"
```

## Deploy (GitHub Pages)

The repository includes `.github/workflows/pages.yml`, which automatically builds the static client bundle (`npm run build:pages`) and deploys `dist/` to GitHub Pages whenever changes are pushed to `main` (or triggered manually via **Actions → Deploy to GitHub Pages → Run workflow**).

1. Open your GitHub repository **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push your latest code to the `main` branch so the workflow builds and publishes the updated site.

