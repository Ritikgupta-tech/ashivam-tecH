# Hostinger Starter Shared Webhosting — Verified Capabilities & Platform Limitations

This document strictly distinguishes **verified facts** (from codebase + official Hostinger documentation), **account-level UI state requiring verification**, and **structural platform limitations**.

---

## 1. Account State Observed vs. Verification Required
- **Observed from User's Hostinger UI:** Plan = **Starter — Shared Webhosting**; Stack = **PHP 8.4**; GitHub connected to `main`; generic **Worker processes** executing `npm start` failed with `exec: npm: not found`; Proxy port `3000` (HTTP enabled, WebSocket disabled); **Apps** page shows `"No applications"`.
- **Root Cause:** `ashivam.com` is currently deployed as a PHP 8.4 website into `public_html` rather than a Node.js Web App, so the generic worker container lacks `npm` and port `3000` returns `503 Service Unavailable`.
- **Requires Operator Verification in hPanel:** Confirm whether your specific **Starter** account's `Websites -> Create site -> Web App` flow offers **Node.js 22** app provisioning and allows reassigning `ashivam.com` without hitting plan limits. *(AI agent has no authenticated Hostinger hPanel session.)*

---

## 2. Official Hostinger Shared/Web Hosting Limitations (Zero-Upgrade Reality)

1. **Starter Plan Process Limits (`NPROC` & Entry Processes):**
   - Hostinger documentation notes lower/Starter plans share tight NPROC limits (`~40–80`) across all websites, domain variants, and Cron tasks. Even with our single-process React+Express architecture, concurrent traffic spikes or extra sites under the same Starter account can cause `503` resource caps.
2. **Email Outbox Latency (`>= 1` to `5` Minutes):**
   - Because Hostinger Managed Node apps sleep when idle and prohibit permanent background polling loops, `OUTBOX_WORKER_MODE=cron` shifts email dispatch from ~5s polling to **Hostinger Cron Jobs** (`run-outbox-cron.js`). Actual email delivery delay depends on the minimum Cron frequency permitted in Starter hPanel (typically `* * * * *` 1 minute or `*/5 * * * *` 5 minutes). Password resets and employee invites will arrive after the next Cron tick rather than instantaneously.
3. **No Inbound WebSockets:**
   - Managed Shared/Web plans disable inbound WebSocket proxies (`WebSocket proxy disabled`). Current codebase audit confirms **0 active runtime WebSockets / Socket.IO / SSE streams** exist today (only marketing copy mentions WebSockets), so no live functionality is lost—any future realtime features on Starter must use HTTP polling instead of WebSockets.
4. **Ephemeral Filesystem Across App Rebuilds:**
   - Managed Web App redeployments replace runtime build directories cleanly. Uploaded resumes and compliance HR files require external S3-compatible object storage (`STORAGE_PROVIDER=s3`) to guarantee persistence across redeployments.
5. **120-Second Request Timeout:**
   - Hostinger forcefully terminates HTTP requests after `120` seconds (`server.requestTimeout` set safely to `90000`ms). File exports or uploads stay well within limits.
6. **External Managed Dependencies Remain External:**
   - **MongoDB Atlas** remains hosted externally (Starter Shared Webhosting provides MySQL only, not MongoDB).
   - **Transports & Object Storage:** External SMTP/Brevo API and S3-compatible storage remain external dependencies.
7. **Fallback If Starter Plan Blocks Node.js Web App UI:**
   - If Starter hPanel rejects `Websites -> Create site -> Web App` for Node.js, **zero-upgrade deployment cannot run Express inside Hostinger Shared PHP hosting**. The only viable no-upgrade compromise stays Option A (`hostinger-deployment/` in Hostinger `public_html` + free/existing Render backend) unless a Business/Cloud or KVM VPS plan is approved later.
