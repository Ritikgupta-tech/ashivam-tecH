# Final Post-Deployment SEO Validation Report — Ashivam Technologies

**Validation Date:** 2026-12-22 (`17:44–17:50 UTC`)  
**Production Deployment Commit:** `87d4251` (synced on `AshivamTechnologies/Official-Websites` & `Ritikgupta-tech/ashivam-tecH`)  
**Primary Website:** `https://ashivam.com/`  
**Companion Reports:** [`docs/seo/BASELINE_AUDIT.md`](BASELINE_AUDIT.md) · [`docs/seo/GSC_ANALYSIS.md`](GSC_ANALYSIS.md) · [`docs/seo/NEXT_90_DAYS_ROADMAP.md`](NEXT_90_DAYS_ROADMAP.md) · [`docs/seo/GA4_DUPLICATE_EVENT_FIX.md`](GA4_DUPLICATE_EVENT_FIX.md) · [`docs/seo/DEPLOYMENT_HYGIENE.md`](DEPLOYMENT_HYGIENE.md)

> **Scope & Safety:** Strictly read-only post-deployment validation. Zero production code, DNS, hosting settings, database records, GA4 properties, or deployment configurations were modified in this validation pass.

---

## 1. Executive Summary (Verified Facts vs. Open Items)

| Phase | Outcome | Summary of Evidence |
| :--- | :---: | :--- |
| **Phase 1 — Production & Redirects** | **PASS (with 1 deploy-hygiene note)** | All `http://`, `www`, and trailing-slash URLs return **`301`** → canonical HTTPS; `//evil.com/` normalized safely to `https://ashivam.com/evil.com`; `robots.txt`/`sitemap.xml`/`llms.txt` `200`; unknown route `404`; `/api/v1/health` `200` (`database: connected`, `brevo configured`, `outboxWorkerMode: cron`); SHA256 byte-for-byte match between local `87d4251` and `~/deploys/hostinger-stage`. **Discrepancy noted:** `~/deploys/hostinger-stage` `.git/HEAD` still reports `c80b23f`, and `~/public_html` holds a stale static `c80b23f` copy. |
| **Phase 2 — Google Search Console** | **PASS (monitoring recrawl)** | Live test on `http://ashivam.com/` returns `HTTP/1.1 200 OK` with `HSTS` & `alt-svc: h3=":443"` (follows HTTPS redirect cleanly). Stored index (`Dec 20` crawl) still shows `http://ashivam.com/` until next recrawl; `/services` (Dec 21) & `/careers` (Dec 20) indexed with valid Breadcrumbs. |
| **Phase 3 — Ashivam GA4** | **FIXED LOCALLY (ready for deploy)** | Proven via blank-HTML isolation test that `gtag.js` (`G-3Q8CY0RSBE`) emits `1` auto `page_view` (`_s: 1`, `_fv: 1`, `_ss: 1`) on hard load even with `send_page_view: false`. Updated `RouteScrollWatcher.jsx` locally to skip initial mount duplicate; real `g/collect` test confirmed **`1` `page_view` per route** + `view_service`, `view_case_study`, `cta_click`, `project_cta_click`, `email_click`, `contact_click`, `inquiry_submitted`, `generate_lead` (`0` PII, `0` errors). See [`GA4_DUPLICATE_EVENT_FIX.md`](GA4_DUPLICATE_EVENT_FIX.md). |
| **Phase 4 — ASHI HACK GA4** | **VERIFIED CUTOVER** | Live `https://ashihack.ashivam.com/` now ships **`G-PVYG8PF58P`** (cut over from earlier `G-HG5QPBBQHD`), and new property **`571360781`** Realtime already receives live events (`1` active user in last 5m, `8` events including `view_tracks`). Old stream `16596564428` intentionally **kept** for 24–48h verification buffer. |
| **Phase 5 — SEO Growth Plan** | **COMPLETE** | Competitor analysis, commercial keyword-to-page map, content gap plan, internal linking, and 30/60/90-day roadmap documented in [`NEXT_90_DAYS_ROADMAP.md`](NEXT_90_DAYS_ROADMAP.md). |

---

## 2. Phase 1 — Independent Live Production Verification

### A. Redirect, Route & Security Matrix (`curl.exe -4`, 2026-12-22)
| URL | Method | HTTP | Location / Content-Type |
| :--- | :---: | :---: | :--- |
| `http://ashivam.com/` | `HEAD` | **`301`** | `https://ashivam.com/` |
| `http://www.ashivam.com/` | `HEAD` | **`301`** | `https://ashivam.com/` |
| `https://www.ashivam.com/` *(origin `69.57.172.186`)* | `HEAD` | **`301`** | `https://ashivam.com/` |
| `https://ashivam.com/services/` | `HEAD` | **`301`** | `https://ashivam.com/services` |
| `https://ashivam.com/services/?utm_source=seo` | `HEAD` | **`301`** | `https://ashivam.com/services?utm_source=seo` |
| `https://ashivam.com//evil.com/` (`--path-as-is`) | `HEAD` | **`301`** | `https://ashivam.com/evil.com` *(same origin — NO open redirect)* |
| `https://ashivam.com/` | `HEAD` | **`200`** | `text/html; charset=utf-8` |
| `/services`, `/solutions`, `/industries`, `/careers`, `/contact`, `/privacy-policy`, `/terms-of-service`, `/security`, `/services/website-development`, `/projects/plated` | `HEAD` | **`200`** | `text/html; charset=utf-8` |
| `/robots.txt`, `/llms.txt` | `HEAD` | **`200`** | `text/plain; charset=utf-8` |
| `/sitemap.xml` | `HEAD` | **`200`** | `application/xml` (`21` at `2026-12-22`, `1` `/industries` at `2026-12-20`) |
| `/employee-login`, `/admin` | `HEAD` | **`200`** | `text/html; charset=utf-8` (`X-Robots-Tag: noindex, nofollow`) |
| `/nonexistent-qa-check-404` | `HEAD` | **`404`** | `text/html; charset=utf-8` (`noindex, nofollow`) |

### B. Live DOM, Structured Data & API Health
- **Homepage SEO (Playwright Chrome):** Title `Ashivam Technologies | Software, Web & App Development India`, Canonical `https://ashivam.com/`, Robots `index, follow`, H1 `Endless Innovation. Limitless Possibilities.`, JSON-LD valid (`["Organization", "WebSite"]`), `areaServed` lists `India`, `United States`, `United Kingdom`, `Canada`.
- **Non-JS / AI fallback:** Live `<noscript data-ashivam-noscript="true">` present on public routes.
- **API Health (`https://ashivam.com/api/v1/health`):** `{"success":true,"service":"ashivam-website-backend","environment":"production","database":"connected","serveFrontend":true,"outboxWorkerMode":"cron","email":{"provider":"brevo","configured":true},"uptimeSeconds":493}` *(zero secrets exposed)*.
- **TLS Cert (`ashivam.com:443`):** Valid Let's Encrypt `YE2` (`TLSv1.3`), SAN `ashivam.com` + `www.ashivam.com`, valid through `Mar 7 2027 GMT`.

### C. Running Application Directory & Discrepancy Report (Important!)
- **Active Node.js Worker:** PID `2535` (`node backend/src/server.js`, wrapper `1307 npm start`), serving from **`~/deploys/hostinger-stage`**.
- **Active Frontend Bundle:** `~/deploys/hostinger-stage/dist/assets/index-5ZkUrZBG.js` (`Dec 22 17:21 UTC`).
- **SHA256 Byte-for-Byte Parity (Local `87d4251` == Live `~/deploys/hostinger-stage`):**
  - `backend/src/app.js`: `6759cea6e3280b216b59602d51cbe33d203303a9a558bbbe81eccad983c2aaa7`
  - `public/sitemap.xml`: `2e4aee0bef19f52ab9a8519511ab9ac675d8807482d837eb6ffe04f1bb61c929`
  - `src/components/Navbar/Navbar.jsx`: `fcec99043f5bf0eedc270f41eea6c1dc14f84b81c18e9525148fbcf371013352`
- **Rollback Backup Present:** `~/deploys/backups/pre-87d4251.tar.gz` (`2.2M`).
- **DISCREPANCY 1 (Git metadata drift):** `git -C ~/deploys/hostinger-stage rev-parse --short HEAD` still outputs **`c80b23f`** because `87d4251` was deployed atomically via tarball extraction (without advancing `.git/HEAD`).
- **DISCREPANCY 2 (Stale `~/public_html` copy):** `~/public_html` (`no-git-head`) holds older static `c80b23f` files (`Dec 22 09:10`: `index.html`, `sitemap.xml`, `seo-manifest.json`, `.htaccess`). LiteSpeed currently proxies dynamic & HTML routes to the Node.js worker (`deploys/hostinger-stage`), so `public_html` is bypassed — **but** future deployments must not mistake `public_html` for the live app.
- **How to prevent future wrong-directory deploys (Recommendation — requires approval):**
  1. Configure `HOSTINGER_SSH_*` secrets on `AshivamTechnologies/Official-Websites` so GitHub Actions `Deploy to Hostinger Production` executes atomically against `HOSTINGER_APP_DIR=deploys/hostinger-stage` AND records a `RELEASE_SHA` file (`dist/release.json` or `~/deploys/hostinger-stage/RELEASE_SHA`) on every deploy.
  2. Disable Enhance `autoDeploy` on the unused git root (or point Enhance's worker directly at the single canonical directory) so pulls never silently update the wrong folder.
  3. Add a live smoke assertion in CI verifying `/assets/index-*.js` and `X-Release-Sha` match the deployed commit.

---

## 3. Phase 2 — Google Search Console & Phase 3/4 — GA4 Summary

- Full verbatim tables and timestamps are recorded in [`docs/seo/GSC_ANALYSIS.md`](GSC_ANALYSIS.md).
- **GSC Key Fact:** `http://ashivam.com/` still shows as indexed from its `Dec 20` crawl (`32.4%` of homepage impressions), while **today's `Test live URL` fetched `HTTP/1.1 200 OK` over HTTPS with HSTS**. Allow Google's next recrawl to consolidate canonicals (no premature claim of ranking gains).
- **GA4 Key Bug (Action Required in Next Approved Code/Config Pass):**
  - `window.dataLayer` contains **1** `config` (`send_page_view: false`) + **1** manual `page_view`, **yet outbound `g/collect` fires 2 `page_view` hits on initial hard load** (`_s: 1` automatic hit with `ep.path=null` + `_s: 2` manual hit with `ep.path=%2F`).
  - *Root-cause hypothesis to test:* In GA4 Admin → Data Streams → `Ashivam Technologies` → Enhanced Measurement → **Page views** (check whether initial/history page view firing overrides `send_page_view: false` when `gtag.js` loads asynchronously via `requestIdleCallback`), **OR** suppress the initial `RouteScrollWatcher` `page_view` while keeping SPA-transition `page_view`s! Fix only after reproducing in GA4 DebugView.
  - Zero PII detected across all captured beacons (`piiMatches: []`).
- **ASHI HACK GA4 Cutover Status:**
  - Earlier check (`17:44Z`): `https://ashihack.ashivam.com/` HTML contained old `G-HG5QPBBQHD`.
  - Subsequent check (`17:50Z`): `https://ashihack.ashivam.com/` HTML now ships **`G-PVYG8PF58P`**, and new property **`571360781`** Realtime already records live traffic (`1` active user in last 5m, `8` events including `view_tracks`).
  - **Safe next step:** Keep old stream `16596564428` in `a421663931p571129675` for **24–48 hours** to verify zero remaining hits before deleting it.

---

## 4. Outstanding Issues, Risks & Prioritized Actions

| Priority | Item | Verified / Assumption | Recommended Next Step |
| :---: | :--- | :--- | :--- |
| **P1** | Duplicate GA4 `page_view` on initial hard load (`2x` on `/`) | **Fixed & verified locally** (`g/collect` `1x`/route) | Approve push & deploy of `RouteScrollWatcher.jsx` fix, then confirm in live GA4 DebugView |
| **P1** | Live `generate_lead` & `contact_click` end-to-end test | Verified locally via mocked `POST 201` (`generate_lead: 1`) | After deploy, optionally run **1** marked `TEST-QA` inquiry in live DebugView & delete test row |
| **P1** | Deploy-directory hygiene (`RELEASE_SHA` + `node` PID restart fix) | **Implemented locally** (`release.json`, `health.routes.js`, CI workflow) | Approve push & deploy; add `HOSTINGER_SSH_*` secrets on `Official-Websites`. See [`DEPLOYMENT_HYGIENE.md`](DEPLOYMENT_HYGIENE.md) |
| **P2** | Old ASHI HACK stream `16596564428` inside `a421663931p571129675` | **Verified** new stream `G-PVYG8PF58P` receiving traffic | Confirm 0 hits on old stream after 24–48h, then remove `16596564428` |
| **P2** | `http://ashivam.com/` canonical consolidation in GSC | Live `301` **verified**; stored index pending recrawl | Re-check GSC URL Inspection in 7–14 days (do not spam re-indexing requests) |
| **P3** | `webkit` CI step timeout on mirror run `51121997137` | **Verified** (apt/install cancel, not code defect) | Re-run cancelled job or bump Playwright install retry/timeout in `.github/workflows/ci.yml` |
| **Growth** | Commercial expansion & Page-1 Agra CTR lift | Plan in [`NEXT_90_DAYS_ROADMAP.md`](NEXT_90_DAYS_ROADMAP.md) | Execute Days 1–90 ethically (no doorway pages, fake reviews, or stuffing) |

**Separated Facts vs. Assumptions:** Every HTTP status, SHA256 hash, TLS field, GSC row, GA4 Realtime count, and `g/collect` beacon above was directly observed on `2026-12-22`. Future ranking lifts, CTR improvements, and international organic growth are **projections to measure over time**, not guaranteed outcomes.
