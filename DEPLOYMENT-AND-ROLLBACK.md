# Deployment & Rollback Guide (Hostinger Production)

**Target:** `https://ashivam.com`
**Active Hostinger Stage:** `deploys/hostinger-stage`
**Start Command:** `npm start`
**Runtime:** Node.js (`>= 22.0.0`, live verified on Hostinger `26.14.0`, port `3000`, `SERVE_FRONTEND=true`, `OUTBOX_WORKER_MODE=cron`)

---

## 1. Pre-Deployment Verification Checklist

Before merging any feature branch into `main`:
1. Confirm [ci.yml](file:///.github/workflows/ci.yml) passes completely (`frontend-and-assets`, `backend-verify`, `cross-browser-e2e`, `docker-build-verify`).
2. Confirm zero high/critical production vulnerabilities (`npm audit --omit=dev --audit-level=high` and `npm --prefix backend audit --omit=dev --audit-level=high`).
3. Confirm required GitHub Actions secrets (`HOSTINGER_SSH_HOST`, `HOSTINGER_SSH_USER`, `HOSTINGER_SSH_KEY`, optional `HOSTINGER_API_TOKEN` + `HOSTINGER_ACCOUNT_USERNAME`) are present in repository Environment `production`.
4. Confirm `UPLOAD_ROOT` points to persistent storage (`deploys/shared/uploads`) outside `deploys/hostinger-stage`.

---

## 2. Deployment Procedure

### Automated Path (GitHub Actions -> Hostinger)
Merging or pushing to `main` triggers [deploy-hostinger.yml](file:///.github/workflows/deploy-hostinger.yml):
1. Runs full frontend + backend test suite and `npm run build` (`scripts/hostinger-build.mjs`).
2. Packages clean `hostinger-release.tar.gz` (compiled `dist/`, `backend/src`, lockfiles, `scripts/hostinger-build.mjs`; excludes tests, `.env*`, and temporary logs).
3. Uploads and extracts into `deploys/releases/<sha>`, installs production dependencies (`npm ci --omit=dev`), archives `deploys/hostinger-stage` to `deploys/backups/pre-<sha>.tar.gz`, symlinks persistent `deploys/shared/uploads`, and swaps `deploys/hostinger-stage`.
4. Restarts Hostinger Node.js Worker (via Hostinger Developer API or SSH fallback) and runs post-deploy smoke verification across `/api/v1/health`, `/`, `/logo-symbol.png`, `/favicon.svg`, and `/assets/projects/tripora-reserve/hero.webp`.

### Manual SSH Deployment / Verification Commands
```bash
npm ci && npm --prefix backend ci --omit=dev
npm run build
# Start command expected by Hostinger Node.js Worker:
npm start
```

---

## 3. Rollback Procedure

### Automated Rollback (Built-In on Smoke Failure)
If post-deploy smoke checks return any non-`200` status in `deploy-hostinger.yml`, the workflow automatically extracts `deploys/backups/pre-<git-sha>.tar.gz` back into `deploys/hostinger-stage` and fails loudly.

### On-Demand Rollback via GitHub Actions
Trigger `workflow_dispatch` on [deploy-hostinger.yml](file:///.github/workflows/deploy-hostinger.yml) with input `rollback_backup` set to the target archive inside `deploys/backups/` (e.g. `pre-<previous-sha>.tar.gz`).

### Manual SSH Emergency Rollback
```bash
ls -lt deploys/backups/
tar -xzf deploys/backups/pre-<previous-sha>.tar.gz -C deploys/hostinger-stage
# Trigger Node.js Worker restart in Hostinger hPanel or via Developer API
```
