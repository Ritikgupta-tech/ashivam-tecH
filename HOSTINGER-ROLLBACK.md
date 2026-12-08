# Hostinger Migration Rollback Procedure

Follow these non-destructive recovery steps if the Hostinger Node.js Web App migration encounters live issues after user-approved cutover.

---

## 1. Emergency Recovery for Live `ashivam.com`
1. **If Static Frontend + Render Split Backup Exists:**
   - Re-enable static serving in `public_html/` from your pre-migration `backup-public_html-YYYYMMDD.zip` archive.
   - Restore `.htaccess` and verify DNS points cleanly without modifying `MX`, `SPF`, `DKIM`, or `DMARC` TXT records.
   - Keep Render (`ashivam-backend`) online until Hostinger migration acceptance passes (`Section 12`).
2. **If Reverting a Broken Web App Release Inside Hostinger:**
   - Open Hostinger **hPanel -> Websites -> Manage -> Deployments / Apps**.
   - Switch deployment history back to the prior verified Git commit / release or disable failing HTTP Proxy port rules (`Proxy port 3000` causes `503` if no Node listener is active!).
   - Inspect `stderr.log` / Hostinger runtime logs before re-triggering build.
3. **Hostinger Starter NPROC Spike (`503 Too Many Processes`):**
   - Open **hPanel -> Hosting -> Resource Usage** and click **Stop running processes** to clear orphaned processes.
   - Disable duplicate PHP workers or excess Cron frequency, restart the single Web App cleanly, and confirm `DB_MAX_POOL_SIZE=5` & `OUTBOX_WORKER_MODE=cron`.

---

## 2. Database & Cron Safety During Rollback
- **Never run database drops, collection resets, or `seed` scripts during rollback.**
- Disable the Hostinger Cron Job (`run-outbox-cron.js`) temporarily if inspecting delivery issues; pending `OutboxJob` rows persist safely in MongoDB Atlas until Cron resumes cleanly without duplicates.

---

## 3. Git Rollback (Local / Repository)
- Inspect changes before any commit with `git status` and `git diff`.
- After commit/push, revert safely via `git revert <commit>` (never force-push `main`).
