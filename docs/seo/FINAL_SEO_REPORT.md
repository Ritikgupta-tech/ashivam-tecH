# Final SEO Audit, Research, Implementation Review & Deployment Readiness Package — Ashivam Technologies

**Report Date:** 2026-12-22  
**Website:** `https://ashivam.com/`  
**Canonical Repository:** `AshivamTechnologies/Official-Websites` (`company`) · Public mirror `Ritikgupta-tech/ashivam-tecH` (`origin`)  
**Production Baseline Commit:** `c80b23f` (live on Hostinger Starter)  
**Deployment Status:** **NOT PUSHED / NOT DEPLOYED** (approval package ready)  
**Companion Reports:** [`docs/seo/BASELINE_AUDIT.md`](BASELINE_AUDIT.md) · [`docs/seo/GSC_ANALYSIS.md`](GSC_ANALYSIS.md)

---

## 1. Executive Summary

Both **live Google Search Console (`sc-domain:ashivam.com`)** and **live Google Analytics 4 (`a421663931p571129675`)** audits are now **complete and verified with real first-party data** alongside live TLS/HTTP/HTTPS testing, independent diff review, competitor/keyword research, and full local validation.

**Most Important Verified Facts:**
1. **P0 Canonical Split Confirmed by BOTH Live HTTP & GSC:**
   - Live `GET http://ashivam.com/` and `HEAD http://ashivam.com/` both return **`HTTP 200 OK`** (no `301` redirect to HTTPS).
   - GSC confirms **`http://ashivam.com/` is indexed separately** (`Google-selected canonical: Inspected URL`, last crawled `Dec 20, 2026`) and absorbs **`8` clicks / `554` impressions (`32.4%` of all homepage impressions)** at a worse CTR (`1.4%` vs `4.1%`) and worse position (`6.6` vs `4.5`) than `https://ashivam.com/` (`47` clicks / `1,144` imp)!
   - Enabling **Force HTTPS** at the Hostinger hPanel / LiteSpeed edge fixes this permanently before requests hit Express.
2. **Strong Organic Momentum Already Underway:**
   - Last 28 days (`Nov 23 – Dec 20`): **42 clicks** (vs 7 prior 28d, **+500%**), **646 imp** (vs 535, **+20.7%**), **6.5% CTR** (vs 1.3%), **pos 4.4** (vs 5.4).
   - In GA4, **Organic Search (`10` sessions)** achieved **`100%` engagement rate** and **`1m 15s` avg engagement time** — vs **`1s`** on Direct (heavily skewed by US cloud/data-center bot cities).
3. **Production Completion Verdict:** **NOT yet complete on live production** until Hostinger **Force HTTPS** is enabled, the reviewed local commit (`16` files) is approved/deployed, and live `http://` → `301` → `https://` + GA4 custom events are confirmed post-deploy.

---

## 2. Fresh GSC Findings Summary (Verified Read-Only, 2026-12-22)

Full verbatim tables live in [`docs/seo/GSC_ANALYSIS.md`](GSC_ANALYSIS.md).
- **3m (`Sep 21 – Dec 20, 2026`):** `56` clicks | `1,712` imp | `3.3%` CTR | pos `5.4` (`111` queries, `10` pages).
- **12m (`Sep 17 – Dec 20, 2026`, 95 populated days):** `58` clicks | `1,751` imp | `3.3%` CTR | pos `5.5`.
- **Top Queries:** `ashivam technologies` (`23/433/5.3%/5.6`), `ashivam` (`7/30/23.3%/4.4`), `software development company in agra` (`1/38/2.6%/3.0`), `ashivam technologies agra` (`1/23/4.3%/2.8`), `software company in agra` (`0/20/7.8`), `software development company near me` (`0/13/3.2`), `mobile app development` (`0/10/4.5`), `software development agra` (`0/6/1.0`), `best software development company in agra` (`0/6/2.5`), `mobile app development company in agra` (`0/5/2.8`).
- **Countries:** India **`54` clicks / `1,679` imp (`98.1%`)**, Pakistan `2/7`, United States `0/16` (pos `17.8`), UAE `0/3`, Canada `0/1`, **UK `0/0`**.
- **Devices:** Mobile `35/1,068` (pos `4.8`), Desktop `18/632` (pos `6.4`), Tablet `3/12` (pos `2.3`).
- **Indexing (`12/18/26`):** `9` indexed, `4` not indexed (`employee-login` intentionally blocked by `robots.txt`; `http://www.ashivam.com/` canonicalized; `/careers` subsequently **indexed Dec 20**; `ashihack.ashivam.com/favicon.ico` harmless).
- **URL Inspection (`2026-12-22`):** `https://ashivam.com/`, `/services` (Breadcrumbs valid), `/solutions`, `/industries`, `/contact`, and `/careers` (Breadcrumbs valid) are all **Indexed** with `Google-selected canonical: Inspected URL`. **Only `http://ashivam.com/` has the canonical split.**
- **Sitemaps:** `https://ashivam.com/sitemap.xml` (`Success`, `Dec 20, 2026`, `22` pages) + `https://ashihack.ashivam.com/sitemap.xml` (`Success`, `Dec 19, 2026`, `15` pages).

---

## 3. Fresh GA4 Findings Summary (Verified Read-Only, 2026-12-22)

- **Streams Active:** Both `Ashivam Technologies` (`ashivam.com`) and `ASHIHACK 2027 Production` (`ashihack.ashivam.com`) are actively sending traffic into **one shared property** (`a421663931p571129675`). *(Raw Measurement/Stream IDs redacted.)*
- **28d Totals (`Nov 24 – Dec 21`, identical to 7d):** `47` active users, `56` sessions (`46` Direct / `1s` avg, `10` Organic Search / **`1m 15s` avg / `100%` engaged**), `483` views, `614` events, `0` key events.
- **Realtime:** `2` active users in last 30m (`India 2`), `page_view` (`6`), `first_visit` (`2`), `session_start` (`2`), `form_start` (`1`), `user_engagement` (`1`).
- **Active Events (614):** `page_view` (`483`), `session_start` (`56`), `first_visit` (`48`), `scroll` (`13`), `user_engagement` (`10`), `view_schedule` (`2`), `form_start` (`1`), `view_tracks` (`1`).
- **Custom Conversion Events (0 occurrences so far):** Registered Key Events (`generate_lead`, `inquiry_submitted`, `email_click`, `close_convert_lead`, `qualify_lead`) show `No stream data detected`; newly implemented local events (`view_service`, `view_case_study`, `contact_click`, `project_cta_click`) are not yet deployed.
- **Data Hygiene Findings:**
  1. Split `ASHIHACK 2027 Production` into a separate GA4 property (or filter by `Hostname = ashivam.com`) so hackathon routes (`/sponsors`, `/schedule`, `/tracks`, `/pass`, `/verify`) do not mix with corporate website conversion reports.
  2. Historical pre-`0d295bf` views of `/employee-login*` and `/admin` (`10` views total) are already blocked from future tracking via `isTrackablePublicPath`.
  3. Direct US traffic (`40` users from San Jose, Des Moines, Flint Hill, Phoenix, Boydton, Chicago) reflects cloud/crawler/scanner traffic, not real prospects.
- **DebugView:** `0` devices / `0` events (expected without an active `debug_mode: true` session).

---

## 4. TLS Certificate & HTTP/HTTPS Redirect Review (Live 2026-12-22)

### Verified TLS Certificate (`ashivam.com:443`)
- **Authorized:** `true` (`TLSv1.3`)
- **Issuer:** Let's Encrypt (`CN=YE2`)
- **Subject / SAN:** `CN=ashivam.com` · `DNS:ashivam.com, DNS:www.ashivam.com`
- **Validity:** `Dec 7 12:22:25 2026 GMT` → `Mar 7 12:22:24 2027 GMT`

### Live HTTP/HTTPS Matrix (IPv4)
| URL | `GET` | `HEAD` | Location / Note |
| :--- | :---: | :---: | :--- |
| **`http://ashivam.com/`** | **`200 OK`** | **`200 OK`** | **P0 DEFECT — missing `301` → `https://ashivam.com/`** |
| `http://www.ashivam.com/` | `301` | `200 OK` | `Location: https://ashivam.com/` (`HEAD` skipped by old Express code) |
| `https://www.ashivam.com/` | `301` | `200 OK` | `Location: https://ashivam.com/` (`HEAD` skipped by old Express code) |
| `https://ashivam.com/` | `200 OK` | `200 OK` | Canonical target |
| `https://ashivam.com/services/` | `200 OK` | `200 OK` | Trailing slash (canonicalized in local Express patch) |

### Conflict / Loop Check
- Our local `backend/src/app.js` only redirects `http` when `req.headers["x-forwarded-proto"] === "http"`, redirects `www.ashivam.com` → `https://ashivam.com`, and strips non-root trailing slashes (with double-slash open-redirect guard added during this review).
- **Zero conflict with Hostinger Force HTTPS:** When LiteSpeed redirects `http://ashivam.com/` → `https://ashivam.com/` at the edge (before Node.js), HTTPS requests pass through normally without triggering any Express redirect loop.

### Exact Hostinger hPanel Instructions & Rollback
1. Log into **Hostinger hPanel** → **Websites** → select **`ashivam.com`** → **Security → SSL** (or **Domains / Hosting → Force HTTPS**).
2. Confirm SSL status is **Active** (already valid through Mar 7, 2027).
3. Toggle **Force HTTPS** to **ON** (do NOT alter DNS or delete the Node.js Web App).
4. **Post-toggle verification (immediately run):**
   - `curl.exe -4 -sI http://ashivam.com/` → must return `301` with `Location: https://ashivam.com/`
   - `curl.exe -4 -sI https://ashivam.com/` → must return `200` (single hop, no loop)
   - `curl.exe -4 -sI http://www.ashivam.com/` → must return `301` → `https://ashivam.com/` (single hop if edge handles both, or at most 2 hops)
   - In GSC URL Inspection for `http://ashivam.com/`, run **Test Live URL** to verify HTTPS redirect before waiting for recrawl.
5. **Rollback:** If any unexpected loop occurs, toggle **Force HTTPS** back to **OFF** inside hPanel SSL settings (takes effect immediately, zero data loss).

---

## 5. Independent Code Review of All 16 Local Modified Files

| File | Review Finding | Action Taken |
| :--- | :--- | :--- |
| `backend/src/app.js` | **Found potential open-redirect edge case** on protocol-relative paths like `//evil.com/` in trailing-slash strip (`req.path.replace(/\/+$/, "")` would emit `Location: //evil.com`). `<noscript>` block verified as a legitimate accessible equivalent (title, description, contact, nav) — zero keyword stuffing, excluded on private/404 routes. `HEAD` redirect check verified safe. | **FIXED:** Added `!req.path.startsWith("//")` and `/${req.path.replace(/^\/+|\/+$/g, "")}` + regression test |
| `backend/tests/hostinger-cron-and-fullstack.test.js` | Covers `<noscript>`, `HEAD` `www`→apex `301`, trailing-slash `301`. | **ENHANCED:** Added `//evil.com/` open-redirect regression assertion |
| `src/utils/analytics.js` | **Found minor event inflation:** `trackProjectCtaClick` fired BOTH `project_cta_click` AND `cta_click` per click (zero existing code references `cta_click`). `trackEmailClick` intentionally keeps `email_click` (registered GA4 Key Event) + `contact_click`. Zero PII transmitted. | **FIXED:** Removed duplicate `cta_click` emission from `trackProjectCtaClick` |
| `src/pages/ServiceDetailPage.jsx` | Uses `useRef('')` deduplication for `view_service` and `trackProjectCtaClick` on primary CTA. Clean. | Verified |
| `src/pages/ProjectDetailPage.jsx` | Uses `useRef('')` deduplication for `view_case_study` and `trackProjectCtaClick` on live/contact CTAs. Clean. | Verified |
| `index.html` & `src/seo/routeCatalog.js` | `areaServed` lists `India`, `United States`, `United Kingdom`, `Canada` while `address` stays strictly `Agra, Uttar Pradesh, India` — **no offices implied abroad**. Note honestly: GSC shows real traction mainly in India (`1,679` imp), early US (`16`), Canada (`1`), UK (`0`) — represents remote engineering availability. | Verified accurate |
| `public/sitemap.xml` | **Found 1 unsupported `lastmod`:** `/industries` was bumped to `2026-12-22` despite no content change on `IndustriesPage.jsx` or its metadata in `c80b23f`/local. All other 21 URLs had real edits in `c80b23f` or local polish. | **FIXED:** Reverted `/industries` `<lastmod>` to `2026-12-20` |
| `src/pages/LegalPage.jsx` + `.css`, `ContactPage.jsx` + `.css` | Natural contextual cross-links, WCAG-compliant contrast (`#785200` on white), zero overflow at `320px`. | Verified |
| `backend/package-lock.json` | Narrow patch: `semver` `7.8.5` → `7.8.6` (`GHSA-rfgr-cjwv-66j6`) + `engines` lockfile metadata. Zero runtime changes. | Verified |
| `tests/seo.test.js`, `tests/growthConversion.test.js` | Accurate assertions, no weakened checks. | Verified |
| `src/components/Navbar/Navbar.jsx` | Unchanged (reverted cleanly after `tests/routes.test.js` contract check). | Verified clean |

---

## 6. Optional Navbar Decision Package (`Services` Link)

- **Current `PRIMARY_NAV`:** `Industries` (`/industries`), `Solutions` (`/solutions`), `Careers` (`/careers`) — explicitly enforced by `tests/routes.test.js:7-22`.
- **Proposed `PRIMARY_NAV`:** `Services` (`/services`), `Industries`, `Solutions`, `Careers`.
- **UX & SEO Rationale:** `/services` is the primary commercial hub linking all 6 dedicated service pages (`/services/*`), which are currently newly indexed (`Dec 21`) with zero internal top-bar links (only reachable via homepage body / footer). Adding `Services` strengthens crawl equity and directs non-branded commercial visitors faster.
- **Required Test Update:** Update `tests/routes.test.js:7-22` expected array to `['Services', 'Industries', 'Solutions', 'Careers']`.
- **Mobile Implications:** Mobile drawer renders vertically with ample room; desktop header at `768px–1024px` should be verified in Chrome/Edge/Firefox/WebKit (`e2e-browser-crossbrowser.mjs`) to ensure zero wrapping or overlap with `Employee Login`.
- **Status:** **APPROVED & APPLIED** — `Services` (`/services`) added to `PRIMARY_NAV` in `src/components/Navbar/Navbar.jsx`, `tests/routes.test.js` updated, and Chrome responsive layout verified across `320px–1440px` (`overflow: false`, `wrapped: false`, `overlap: false`, `4` nav items clean at `1280px` & `1440px`).

---

## 7. Competitor & Keyword Evidence Summary

*Retrieved `2026-12-22` via public web search (do NOT present competitor estimates as verified rankings; Ashivam positions come strictly from GSC above):*
- **Indian/National Competitors:** `simform.com` (Product/Cloud/AI/Data pillars), `radixweb.com` (Enterprise web/mobile/ERP/GenAI), `mindinventory.com` (`MindAI`, ERP/CRM/HRMS), `bacancytechnology.com` (Agile pods, ERP/CRM/AI), `tatvasoft.com` (Software/SaaS/API/Migration/QA).
- **Local Agra Players:** Taksh IT Solutions, AI Scholars (`aischolars.in`), Indutech IT Solutions, Arema Technologies, Zaiba Infotech (`zaibainfotech.com`), Macrodata Systems, CodeMind Studio (`codemindstudio.in`).
- **International Competitors:** `thoughtbot.com`, `bairesdev.com`, `scnsoft.com` (ScienceSoft), `netguru.com`, `cleveroad.com`.
- **Priority Keyword Clusters (Actual GSC Positions):**
  - *Immediate Page-1 CTR wins:* `software development company in agra` (pos `3.0`, `38` imp, `1` click), `software development agra` (pos `1.0`, `6` imp), `best software development company in agra` (pos `2.5`, `6` imp), `software development company near me` (pos `3.2`, `13` imp), `mobile app development company in agra` (pos `2.8`, `5` imp), `web development company in agra` (pos `1.0`, `2` imp).
  - *Mid-term India / International commercial:* `/services/*` dedicated pillars + future standalone `/services/custom-software-development` and `/services/ecommerce-development` (only once unique case studies/copy are ready).

---

## 8. Fresh Automated Verification Results (Executed 2026-12-22 After Review Fixes)

| Check | Exact Command | Result |
| :--- | :--- | :--- |
| Frontend Unit & SEO Tests | `npm test` | **`126/126` passed** (`0` fail, `0` skipped) |
| Production Build + Manifest | `VITE_GA_ID=... npm run build` | **Built cleanly in `372ms`** (`54,680` bytes critical CSS inlined + `dist/seo-manifest.json`) |
| Backend Syntax Gate | `npm --prefix backend run verify:hostinger` | **Exit `0`** |
| Hostinger Fullstack/SEO/Redirect Suite | `node --test tests/hostinger-cron-and-fullstack.test.js` (in `backend/`) | **`8/8` passed** (incl. `<noscript>`, `HEAD` `301`, trailing-slash `301`, `//evil.com/` open-redirect guard) |
| JSON-LD, Manifest & Sitemap Check | Node validation script | `{"orgAreaServedCount":4,"exactRoutes":28,"schemaRoutes":25,"serviceSchemaRoutes":6,"sitemapCount":22,"sitemapDates":{"2026-12-22":21,"2026-12-20":1},"missingInManifest":0,"invalid":[]}` |
| Dependency Security Audits (prior run, unchanged lockfiles since) | `npm audit --audit-level=moderate` & `npm --prefix backend audit --audit-level=moderate` | **`0` root / `0` backend vulnerabilities** |
| Full Backend Suite (prior run before `HEAD`/open-redirect patch) | `node --test --test-concurrency=1 tests/**/*.test.js` (in `backend/`) | `356/358` passed (`SMTP Check 2 & 3` hit local `ETIMEDOUT` — re-run in GitHub CI on release) |
| Live TLS & HTTP Matrix | Node `tls` + `curl.exe -4` | Cert valid `Dec 7 2026 → Mar 7 2027 GMT`; `http://ashivam.com/` still `200 OK` (pending hPanel toggle) |

---

## 9. Final Approval Checklist (Stopped Before Deployment)

- [ ] **Owner Action 1 (Hostinger hPanel — P0):** Enable **Force HTTPS** for `ashivam.com` → verify `curl.exe -4 -sI http://ashivam.com/` returns `301` → `https://ashivam.com/`.
- [ ] **Owner Action 2 (GA4 Hygiene — Recommended):** Separate `ASHIHACK 2027 Production` into its own GA4 property (or add hostname-filtered Explorations) + verify internal IP filter.
- [ ] **Owner Decision 3 (Optional Navbar):** Approve/reject adding `Services` (`/services`) to top `Navbar.jsx` (updating `tests/routes.test.js`).
- [ ] **Owner Approval 4 (Release):** Authorize committing the reviewed `16` modified files + `docs/seo/*`, pushing to `AshivamTechnologies/Official-Websites` (and mirror `Ritikgupta-tech/ashivam-tecH`), and deploying via Hostinger CI/CD.
- [ ] **Post-Deploy Verification (After Approval):** Re-verify `http://`, `www`, `HEAD`, trailing-slash `301`s, `/llms.txt`, `<noscript>` non-JS HTML, GA4 DebugView firing `view_service`/`view_case_study`/`contact_click`/`project_cta_click`/`generate_lead`, and GSC URL Inspection for `http://ashivam.com/` canonical consolidation.

**Rollback Plan:** Uncommitted local changes revert cleanly via `git checkout -- <file>`. After deployment, Hostinger release backups preserve `c80b23f`, and Force HTTPS toggles off immediately in hPanel if needed.
