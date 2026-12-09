# Hostinger CI/CD & Automated Deployment Architecture

**Repository:** `AshivamTechnologies/Official-Websites`
**Production Domain:** `https://ashivam.com`
**Target Hostinger Stage Directory:** `deploys/hostinger-stage`
**Node.js Startup Command:** `npm start` (`node backend/src/server.js`)

---

## 1. Overview & Workflow Files

| Workflow File | Trigger | Status | Purpose |
| :--- | :--- | :--- | :--- |
| [ci.yml](file:///.github/workflows/ci.yml) | `push` (`main`, `feat/**`), `pull_request` (`main`), `workflow_dispatch` | `IMPLEMENTED` | Runs frontend tests (`122/122`), Vite build + `dist/` artifact verification, root & backend `npm audit`, full backend suite (`backend/tests`), Playwright Chromium/Firefox/WebKit cross-browser & responsive check, and Docker image build verification. |
| [deploy-hostinger.yml](file:///.github/workflows/deploy-hostinger.yml) | `push` (`main`), `workflow_dispatch` | `IMPLEMENTED` (awaiting GitHub secrets) | Runs pre-deploy quality gate (`npm test`, `npm --prefix backend test`, `npm run build`), builds clean tarball (`dist/`, `backend/src`, lockfiles — excluding `.env*`, tests, uploads), deploys to Hostinger via SSH with pre-deploy backup & shared `uploads/` preservation, attempts Hostinger Node.js restart, and runs `/api/v1/health` + asset smoke checks with automatic rollback on failure. |

---

## 2. Deployment Directory & Shared Persistent Storage Layout

On Hostinger, release replacement previously risked wiping local uploads under `deploys/hostinger-stage/uploads`.

1. **Application Configurable Root (`UPLOAD_ROOT` / `STORAGE_LOCAL_ROOT`):**
   - Configured via `env.uploadRootDir` in [env.js](file:///backend/src/config/env.js) and resolved via `getLocalUploadsRoot()` in [storage.service.js](file:///backend/src/services/storage.service.js) and `/uploads/media` static serving in [app.js](file:///backend/src/app.js).
2. **Remote Release Topology Used by `deploy-hostinger.yml`:**
   - Active Stage: `deploys/hostinger-stage`
   - Release Archives: `deploys/releases/<git-sha>` (latest 3 retained)
   - Rollback Snapshots: `deploys/backups/pre-<git-sha>.tar.gz` (latest 3 retained)
   - Persistent Uploads Directory: `deploys/shared/uploads` (`resumes/`, `employee-documents/`, `hr-documents/`, `media/`) symlinked cleanly into `$STAGE_SRC/uploads`.
   - Preserved Secrets: `.env` and `backend/.env` backed up outside stage swap and restored before symlink/activation.

---

## 3. Hostinger Worker Restart Mechanisms

1. **Preferred Official API Restart:** If `HOSTINGER_API_TOKEN` and `HOSTINGER_ACCOUNT_USERNAME` secrets are configured in GitHub Actions, [deploy-hostinger.yml](file:///.github/workflows/deploy-hostinger.yml) issues:
   - `POST https://developers.hostinger.com/api/hosting/v1/accounts/${HOSTINGER_ACCOUNT_USERNAME}/websites/${HOSTINGER_DOMAIN}/nodejs/server/restart`
2. **Custom SSH Restart Command Fallback:** If `HOSTINGER_RESTART_CMD` is configured, executes it over SSH cleanly.
3. **Graceful Warning Fallback:** If neither secret is supplied, files are safely staged into `deploys/hostinger-stage` and the workflow emits an explicit warning to trigger manual restart in hPanel (`Websites -> Manage -> Node.js`).

---

## 4. Required Manual GitHub Secrets & Variables (External Action Required)

Automated live deployment via GitHub Actions is `BLOCKED` until the repository owner configures these values under **GitHub -> Repository Settings -> Environments (`production`) / Secrets**:

| Name | Type | Purpose |
| :--- | :--- | :--- |
| `HOSTINGER_SSH_HOST` | Secret | SSH hostname / IP from Hostinger hPanel |
| `HOSTINGER_SSH_USER` | Secret | Hostinger SSH username (`uXXXXXXXXX`) |
| `HOSTINGER_SSH_KEY` | Secret | Dedicated SSH private key authorized in Hostinger hPanel |
| `HOSTINGER_SSH_PORT` | Secret (Optional) | Defaults to `65002` (standard Hostinger SSH port) |
| `HOSTINGER_APP_DIR` | Secret (Optional) | Defaults to `deploys/hostinger-stage` |
| `HOSTINGER_SHARED_UPLOADS_DIR` | Secret (Optional) | Defaults to `deploys/shared/uploads` |
| `HOSTINGER_API_TOKEN` | Secret (Optional) | Hostinger Developer API Bearer token for Node.js worker restart |
| `HOSTINGER_ACCOUNT_USERNAME` | Secret (Optional) | Hostinger account username required by the restart endpoint |
| `HOSTINGER_DOMAIN` | Secret (Optional) | Defaults to `ashivam.com` |
| `HOSTINGER_RESTART_CMD` | Secret (Optional) | Custom restart command if not using `HOSTINGER_API_TOKEN` |
| `PRODUCTION_URL` | Variable (Optional) | Smoke-check base URL, defaults to `https://ashivam.com` |
