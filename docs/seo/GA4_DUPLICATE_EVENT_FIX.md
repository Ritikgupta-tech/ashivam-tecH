# GA4 Duplicate `page_view` Root Cause, Fix & Verification — Ashivam Technologies

**Date:** 2026-12-22  
**Property:** `a421663931p571129675` (`Ashivam Technologies`, `https://ashivam.com/`, `G-3Q8CY0RSBE`)  
**Status:** **Fixed & Verified Locally** (NOT pushed or deployed yet; awaiting approval)

---

## 1. Exact Root Cause (Proven by Controlled Isolation Experiment)

All references to `gtag`, `dataLayer`, `trackPageView`, `initAnalytics`, `send_page_view`, and `VITE_GA_ID` were audited across `src/`, `index.html`, `scripts/`, `backend/`, and `.github/`. Only one initialization path exists (`src/utils/analytics.js`, guarded by `window.__ashivamGaInitialized`), and only one manual page-view dispatcher exists (`src/components/RouteScrollWatcher.jsx`).

### Controlled Blank-HTML Isolation Test
Loading the live `https://www.googletagmanager.com/gtag/js?id=G-3Q8CY0RSBE` script on a minimal HTML page containing **ONLY**:
```js
gtag('js', new Date());
gtag('config', 'G-3Q8CY0RSBE', { send_page_view: false });
```
with **zero** manual `trackPageView()` calls produced:
- **Initial hard load:** `1` automatic `g/collect` hit (`_s: 1`, `en: "page_view"`, `_fv: "1"`, `_ss: "1"`, `ep.path: null`)
- **After `history.pushState({}, "", "/services")`:** **`0`** additional `page_view` hits (history-event page views remain disabled in GA4 Admin)

Therefore, the duplicate `page_view` on live `87d4251` occurred because:
1. Live `gtag.js` for `G-3Q8CY0RSBE` unconditionally emits **1** initial `page_view` (`_s: 1`, `_fv: 1`, `_ss: 1`) on every hard page load.
2. `RouteScrollWatcher.jsx` also dispatched a manual `trackPageView(location.pathname)` on initial mount (`_s: 2`, `_ee: 1`, `ep.path: "/"` / `"/contact"`), arriving ~5s later in GA4's batched `g/collect` queue.

---

## 2. Minimal Safe Fix Implemented Locally

**File:** `src/components/RouteScrollWatcher.jsx`
- Added `hasSkippedInitial = useRef(false)` alongside `lastTracked = useRef('')`.
- On initial hard mount (`!hasSkippedInitial.current`), marks `hasSkippedInitial.current = true` and `lastTracked.current = location.pathname` and returns **without** sending a second `page_view` (still executing `syncRobotsDirective(location.pathname)`).
- On every subsequent SPA route transition (`lastTracked.current !== location.pathname`), dispatches `trackPageView(location.pathname)` once (deferred one `requestAnimationFrame` so `document.title` updates first).
- Preserves React 18 `<StrictMode>` idempotency (`useRef` persists across double-invoked dev effects) and leaves `src/utils/analytics.js` untouched.

**Unit Test Added:** `tests/growthConversion.test.js` (`RouteScrollWatcher skips initial hard-load duplicate page_view while tracking SPA transitions`).

---

## 3. Before / After Evidence (`g/collect` Outbound Network Requests)

| Scenario | BEFORE (`87d4251` Live) | AFTER (Local Built `dist/` w/ Real `gtag.js`) |
| :--- | :--- | :--- |
| Hard load `/` (8s capture) | **`2` `page_view`** (`_s: 1` auto + `_s: 2` manual `ep.path=/`) | **`1` `page_view`** (`_s: 1` auto) |
| Hard load `/contact` (8s capture) | **`2` `page_view`** (`_s: 1` auto + `_s: 2` manual `ep.path=/contact`) | Verified fixed via same mount guard |
| Hard load `/projects/plated` (8s capture) | **`2` `page_view`** | **`1` `page_view`** + **`1` `view_case_study`** (`project: "plated"`) |
| SPA `/` → `/services` → `/services/website-development` → `/contact` | `2` on `/` + `1` each SPA | **`4` total `page_view`** (`/: 1`, `/services: 1`, `/services/website-development: 1`, `/contact: 1`) |
| Service & CTA events | `view_service`, `cta_click`, `email_click` | `cta_click` (`1`), `view_service` (`1`), `email_click` (`1`), `contact_click` (`1`, `channel: "email"`), `project_cta_click` (`1`) |
| Inquiry lead flow (mocked `POST 201`, zero live DB writes) | Untested live | `inquiry_started` (`1`), `form_start` (`1`), `inquiry_submitted` (`1`), **`generate_lead` (`1`)** |
| PII in outbound payloads | `0` matches | **`0` matches** (`piiHits: []`) |
| Page/console errors | `0` | **`0`** (`pageErrors: []`) |

*Note on `phone_click`:* No `tel:` link is currently rendered in the UI; `trackPhoneClick` remains unit-tested and emits `phone_click` + `contact_click` (`channel: "phone"`) if a phone CTA is added later.

*Note on `gtag` batching / GA4 DebugView:* Tests intercepted `g/collect` with `HTTP 204` locally to prevent polluting live production GA4 counts. After deploying this fix, perform one quick check in **GA4 DebugView** with a `debug_mode` session to confirm live ingestion displays exactly `1` `page_view` per initial load and SPA transition.

---

## 4. ASHI HACK 2027 Monitoring Status (Read-Only)

- **New dedicated property:** `571360781` (Stream ID `16607284434`, Measurement ID **`G-PVYG8PF58P`**)
- **Live check (`2026-12-22T18:17:42Z`):** `https://ashihack.ashivam.com/` returns `HTTP 200` and ships **`["G-PVYG8PF58P"]`** (`usesNewId: true`, `usesOldId: false`).
- **Realtime verified earlier (`17:50Z`):** New property `571360781` receiving events (`1` active user in last 5m, `8` events incl. `view_tracks`).
- **Old duplicate stream (`16596564428` inside `a421663931p571129675`):** **NOT deleted.** Continue monitoring for 24–48 hours; delete **only** after explicit owner approval confirming zero remaining hits on `16596564428`.
