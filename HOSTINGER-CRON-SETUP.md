# Hostinger Cron Setup — Standalone Outbox Email Processor

Because Hostinger Managed Node.js hosting sleeps idle containers and prohibits permanent `5`-second background polling workers, background email delivery has been separated into:
1. **Web Application (`backend/src/server.js` with `OUTBOX_WORKER_MODE=cron`):** Enqueues `OutboxJob` records in MongoDB and responds cleanly without blocking HTTP handlers or spawning background `setInterval` timers.
2. **One-Shot Cron Processor (`backend/src/scripts/run-outbox-cron.js`):** Connects, claims bounded batches atomically via fencing locks, sends due/retryable emails, disconnects cleanly, and exits.

---

## 1. Hostinger hPanel Cron Configuration

Navigate in Hostinger **hPanel -> Advanced -> Cron Jobs -> Create a New Cron Job**:
- **Type:** Select **`Node.js`** (so Hostinger invokes `/opt/alt/alt-nodejs22/root/bin/node` matching your Web App Node version).
- **Command to Run:** Full official Hostinger command format pointing to your Web App build (`hbuilds`) directory and private UI-managed `.env`:
  `/opt/alt/alt-nodejs22/root/bin/node --env-file=/home/<HOSTINGER_USER>/domains/ashivam.com/hbuilds/config/.env /home/<HOSTINGER_USER>/domains/ashivam.com/hbuilds/current/nodejs/backend/src/scripts/run-outbox-cron.js`
  *(Note: `run-outbox-cron.js` also auto-loads `../../../../config/.env` as a built-in fallback. Uses only 1 Cron Job slot.)*
- **Timezone & Limits:** Hostinger Cron runs in **UTC**, enforces a **30-minute maximum execution duration**, and requires checking your Starter hPanel UI for the exact permitted minimum frequency (every `1` min `* * * * *` vs `*/5 * * * *`). Because NPROC is shared across Web App + Cron, verify minimum acceptable cadence (`*/5 * * * *` or `* * * * *`) to prevent concurrent NPROC saturation.

---

## 2. Critical Hostinger Cron Environment Requirement

Per Hostinger official documentation, **Node.js Cron Jobs do NOT automatically inherit environment variables set in the Web App dashboard**.
- `run-outbox-cron.js` explicitly loads `.env` from both repository root (`./.env`) and `backend/.env` (`dotenv.config`).
- **Action Required Before Enabling Cron:** Create a restricted `.env` file (`chmod 600`) inside your private application directory (NEVER inside `public_html/`) containing at minimum `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL=https://ashivam.com`, `SMTP_*` / `BREVO_API_KEY`, and `COMPANY_NOTIFICATION_EMAIL=ashivamtechnologies@gmail.com`.

---

## 3. Built-In Concurrency & Failure Safeguards

1. **Atomic Lease & Fencing (`OutboxJob`):** Concurrent overlapping Cron invocations cannot double-send the same email (`findOneAndUpdate` checks `status` + `fencingToken`).
2. **Crash / Timeout Recovery:** If an earlier run hits Hostinger's Cron cap before updating status, its `5`-minute `leaseExpiresAt` expires automatically and the next Cron run reclaims and completes it.
3. **Bounded Batch & Runtime Deadline:** Stops cleanly after `--max-jobs=50` or `--max-ms=45000` (45 seconds) cleanly closing Mongoose before process exit.
4. **Dead-Letter Limit:** Failed attempts back off exponentially (`2^attempts * 2000ms`, capped at `60s`) up to `maxAttempts` (`5`), then move cleanly to `"dead_letter"` without infinite retries.
5. **Graceful Signal Handling:** Intercepts `SIGINT`/`SIGTERM` and closes MongoDB connections cleanly.
