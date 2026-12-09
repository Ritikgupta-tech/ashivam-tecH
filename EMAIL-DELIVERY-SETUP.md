# Email Delivery, Outbox Cron & Verification Reference

**Mandated Official Company Email:** `ashivamtechnologies@gmail.com` (`MANDATED_COMPANY_NOTIFICATION_EMAIL` in [env.js](file:///backend/src/config/env.js))
**Primary Email Transport:** SMTP via Nodemailer (`EMAIL_PROVIDER=smtp`)
**Hostinger Worker Mode:** `OUTBOX_WORKER_MODE=cron` via one-shot processor [run-outbox-cron.js](file:///backend/src/scripts/run-outbox-cron.js)

---

## 1. Company Email Policy Verification

Codebase scan across `src/`, `backend/src/`, `public/`, and `index.html` confirms:
- Active application notifications, headers, JSON-LD metadata, legal notices, and fallbacks use **`ashivamtechnologies@gmail.com`** exclusively.
- Legacy unauthorized patterns (`ritik95061@gmail.com`, `teamashivam@gmail.com`, `@ashivam.com`, `@ashivamtechnologies.com`) appear ONLY inside security normalization guard regexes (`LEGACY_UNAUTHORIZED_COMPANY_EMAIL_RE` in [env.js](file:///backend/src/config/env.js) and [email.service.js](file:///backend/src/modules/notification/email.service.js)) and historical/manual seed utilities (`reset-admin-password.js`, `seed-test-employee.js`, `verify-all-email-flows.js`, excluded from production package by [package-hostinger.mjs](file:///scripts/package-hostinger.mjs)).

---

## 2. Outbox Architecture & Hostinger Cron Setup

1. **HTTP Request Path (`OUTBOX_WORKER_MODE=cron`):** Enqueues `OutboxJob` records in MongoDB without spawning permanent background `setInterval` timers.
2. **One-Shot Cron Script ([run-outbox-cron.js](file:///backend/src/scripts/run-outbox-cron.js)):**
   - Loads `.env` from `hbuilds/config/.env`, repo `.env`, or `backend/.env`.
   - Enforces IPv4 DNS resolution (`dns.setDefaultResultOrder("ipv4first")`).
   - Atomically leases up to `--batch-size=20` / `--max-jobs=50` within `--max-ms=45000` using fencing tokens (`findOneAndUpdate`) and transitions exhausted jobs (`maxAttempts=5`) to `dead_letter`.
   - Cleanly closes Mongoose connections on completion, `SIGINT`, and `SIGTERM`.

---

## 3. SMTP Transport Configuration Checklist (Hostinger Runtime)

Live SMTP delivery requires configuring valid SMTP credentials in Hostinger hPanel and inside the private `.env` loaded by Cron (`hbuilds/config/.env` / `.env` outside `public_html`):

| Variable | Value / Guidance |
| :--- | :--- |
| `EMAIL_PROVIDER` | `smtp` |
| `SMTP_HOST` | `smtp.gmail.com` or `smtp-relay.brevo.com` |
| `SMTP_PORT` | `465` (`SMTP_SECURE=true`) or `587` (`SMTP_SECURE=false`) |
| `SMTP_USER` | Verified SMTP account username |
| `SMTP_PASS` | App Password / SMTP secret (configured privately in Hostinger) |
| `SMTP_FROM` | `Ashivam Technologies <ashivamtechnologies@gmail.com>` |
| `COMPANY_NOTIFICATION_EMAIL` | `ashivamtechnologies@gmail.com` |
| `OUTBOX_WORKER_MODE` | `cron` |

**Verification Status:**
- Controlled mocked SMTP, template rendering, CRLF header sanitization, retry/dead-letter transitions, and company recipient enforcement: **`VERIFIED`** via backend tests (`smtp-production-migration.test.js`, `email.test.js`, `email-workflows.test.js`, `all-email-workflows-e2e.test.js`).
- Live external SMTP inbox delivery using real production credentials: **`BLOCKED` locally** (production SMTP credentials reside strictly in Hostinger environment settings and were not pulled or simulated with fake secrets). Run `npm --prefix backend run verify:smtp` on Hostinger or with staging SMTP credentials to verify live handshake.
