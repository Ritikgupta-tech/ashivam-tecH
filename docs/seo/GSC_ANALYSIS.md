# Google Search Console & GA4 Post-Deployment Analysis — `sc-domain:ashivam.com`

**Latest Verification Date:** 2026-12-22 (`17:46–17:50 UTC`, post-deploy commit `87d4251`, Force HTTPS ON)  
**Verified Browser Origins:** `https://search.google.com`, `https://analytics.google.com`  
**GSC Property:** `sc-domain:ashivam.com` (`Search type: Web (text)`, `Last update: 3.5 hours ago`)  
**GA4 Properties:**
- **Corporate:** `a421663931p571129675` (`Ashivam Technologies`, `https://ashivam.com`)
- **Event Subdomain (NEW, separated):** `a421663931p571360781` (`ASHIHACK 2027 Production`, Stream ID `16607284434`, Measurement ID `G-PVYG8PF58P`, `https://ashihack.ashivam.com`)

> *Strictly read-only checks performed. Zero settings changed, zero sitemaps resubmitted, zero "Request indexing" clicks, and old ASHI HACK stream `16596564428` was NOT deleted.*

---

## 1. Post-Deploy GSC URL Inspection (`2026-12-22, 11:15–11:16 PM IST`)

| Inspected URL | Stored Index Status | User-Declared Canonical | Google-Selected Canonical | Stored Last Crawl | Live Test Result (`Test live URL`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`http://ashivam.com/`** | Indexed *(historical pre-fix split)* | `https://ashivam.com/` | `Inspected URL` (`http://`) | Dec 20, 2026 | **`Available to Google` · `HTTP/1.1 200 OK` (with `HSTS` & `alt-svc: h3=":443"`, `X-Robots-Tag: index, follow`, `X-Request-Id: 33cc7674-7ff2-4c38-8b53-34d2b3628a80`)** — Google followed/fetched the HTTPS target cleanly; canonical consolidation happens on next scheduled recrawl |
| `https://ashivam.com/` | Indexed | `https://ashivam.com/` | `Inspected URL` | Dec 17, 2026 | HTTPS verified (`Page is served over HTTPS`) |
| `https://ashivam.com/services` | Indexed | `https://ashivam.com/services` | `Inspected URL` | Dec 21, 2026 | HTTPS + Breadcrumbs (`1 valid item`) |
| `https://ashivam.com/solutions` | Indexed | `https://ashivam.com/solutions` | `Inspected URL` | Dec 10, 2026 | HTTPS |
| `https://ashivam.com/industries` | Indexed | `https://ashivam.com/industries` | `Inspected URL` | Dec 10, 2026 | HTTPS |
| `https://ashivam.com/contact` | Indexed | `https://ashivam.com/contact` | `Inspected URL` | Dec 11, 2026 | HTTPS |
| `https://ashivam.com/careers` | Indexed | `https://ashivam.com/careers` | `Inspected URL` | Dec 20, 2026 | HTTPS + Breadcrumbs (`1 valid item`) |

*Honesty note:* Do NOT claim the HTTP canonical split is resolved in Google's index yet — only the **live `301` redirect** is fixed (`GET` & `HEAD http://ashivam.com/` → `301 → https://ashivam.com/`). Stored index status will update only after Google recrawls `http://ashivam.com/`.

---

## 2. GSC Performance Comparisons (Baseline Snapshot: Sep 17 – Dec 20, 2026)

| Time Range | Exact Date Range | Clicks | Impressions | Avg CTR | Avg Position |
| :--- | :--- |---:|---:|---:|---:|
| **Last 28 days** | Nov 23, 2026 – Dec 20, 2026 (28d) | **42** | **646** | **6.5%** | **4.4** |
| *Previous 28 days* | Oct 26, 2026 – Nov 22, 2026 (28d) | 7 | 535 | 1.3% | 5.4 |
| *28-day Delta* | *MoM Change* | **+35 (+500%)** | **+111 (+20.7%)** | **+5.2 pts** | **+1.0 better** |
| **Last 3 months** | Sep 21, 2026 – Dec 20, 2026 (91d) | **56** | **1,712** | **3.3%** | **5.4** |
| *Previous 3 months* | Sep 17–20, 2026 only *(partial, non-comparable)* | 2 | 39 | 5.1% | 12.1 |
| **Last 12 months** | Sep 17, 2026 – Dec 20, 2026 (95 populated days) | **58** | **1,751** | **3.3%** | **5.5** |

*Daily trend note:* 42 of 56 clicks (75%) arrived in the latest 28 days (`Dec 9` peak clicks: `5/26/pos 4.0`; `Dec 15` peak impressions: `3/43/pos 3.5`).

---

## 3. Branded vs. Non-Branded Queries (3m: Sep 21 – Dec 20, 2026; 111 Rows)

### Branded (`31` verified clicks visible in top rows)
| Query | Clicks | Imp | CTR | Pos |
| :--- |---:|---:|---:|---:|
| `ashivam technologies` | 23 | 433 | 5.3% | 5.6 |
| `ashivam` | 7 | 30 | 23.3% | 4.4 |
| `ashivam technologies agra` | 1 | 23 | 4.3% | 2.8 |
| `ashvam` *(typo)* | 0 | 8 | 0% | 4.8 |
| `ashva` *(partial)* | 0 | 2 | 0% | 4.5 |
| `shivam technologies` | 0 | 2 | 0% | 21.0 |

### Non-Branded Commercial & Local (High-Impression / Low-CTR Page 1)
| Query | Clicks | Imp | CTR | Pos | Mapped Target URL |
| :--- |---:|---:|---:|---:| :--- |
| `software development company in agra` | 1 | 38 | 2.6% | **3.0** | `/` + `/contact` |
| `software company in agra` | 0 | 20 | 0% | 7.8 | `/` |
| `software development company near me` | 0 | 13 | 0% | **3.2** | `/` |
| `software development` | 0 | 12 | 0% | 4.0 | `/services` |
| `mobile app development` | 0 | 10 | 0% | 4.5 | `/services/android-app-development` |
| `software development agra` | 0 | 6 | 0% | **1.0** | `/` |
| `best software development company in agra` | 0 | 6 | 0% | **2.5** | `/` |
| `mobile app development company in agra` | 0 | 5 | 0% | **2.8** | `/services/android-app-development` |
| `agra software company` | 0 | 5 | 0% | 11.0 | `/` |
| `internship in agra` | 0 | 4 | 0% | 6.8 | `/careers` |
| `app development company in agra` | 0 | 3 | 0% | 7.7 | `/services/android-app-development` |
| `best it company in agra` | 0 | 3 | 0% | 9.3 | `/` |
| `software development company` | 0 | 3 | 0% | **2.7** | `/services` |
| `web development company in agra` | 0 | 2 | 0% | **1.0** | `/services/website-development` |
| `software development in agra` | 0 | 2 | 0% | 3.0 | `/` |

*Other notable rows:* Broad ambiguous (`technology company` `0/154`, `startup company` `0/41`, `technologies` `0/22`), informational click (`who is the founder` `1/1`), legacy Vercel mirror (`site:vercel.app *` `0/5`, now `noindex, nofollow`).

---

## 4. Pages, Countries, Devices & Indexing (Unchanged as of `12/18/26`–`12/20/26`)

- **Pages (3m, 10 rows):** `https://ashivam.com/` (`47/1,144/4.1%/4.5`), `http://ashivam.com/` (`8/554/1.4%/6.6` — **32.4% of homepage impressions split**), `https://ashihack.ashivam.com/` (`1/6/16.7%/9.3`), `/solutions` (`0/53/11.7`), `/contact` (`0/32/6.6`), `/terms-of-service` (`0/13/11.0`), `/industries` (`0/11/10.5`), `/security` (`0/9/14.1`), `/privacy-policy` (`0/8/12.6`), `http://www.ashivam.com/` (`0/3/3.0`).
- **Countries (3m, 10 rows):** India **`54/1,679` (`98.1%`)**, Pakistan `2/7`, United States `0/16` (pos `17.8`), UAE `0/3`, Mexico `0/2`, Canada `0/1`, Ireland/Vietnam/Morocco/Peru `0/1` each, **UK `0/0`**.
- **Devices (3m):** Mobile `35/1,068` (pos `4.8`), Desktop `18/632` (pos `6.4`), Tablet `3/12` (pos `2.3`). Search appearance: `No data`.
- **Indexing -> Pages (`Last update: 12/18/26`, unchanged):**
  - **Indexed (`9`):** `https://ashivam.com/`, `https://ashihack.ashivam.com/`, `http://ashivam.com/`, `/security`, `/solutions`, `/industries`, `/terms-of-service`, `/contact`, `/privacy-policy`. *(Plus `/services` and `/careers` confirmed indexed via URL Inspection Dec 20–21!)*
  - **Not indexed (`4`):**
    - `Blocked by robots.txt` (`1`): `https://ashivam.com/employee-login` *(intentional security block)*
    - `Alternate page with proper canonical tag` (`1`): `http://www.ashivam.com/` *(expected redirect)*
    - `Discovered - currently not indexed` (`1`): `https://ashivam.com/careers` *(superseded: crawled & indexed Dec 20)*
    - `Crawled - currently not indexed` (`1`): `https://ashihack.ashivam.com/favicon.ico` *(harmless subdomain favicon)*
- **Sitemaps (`unchanged`):** `https://ashivam.com/sitemap.xml` (`Success`, `Dec 20, 2026`, `22` pages) + `https://ashihack.ashivam.com/sitemap.xml` (`Success`, `Dec 19, 2026`, `15` pages).

---

## 5. Post-Deploy GA4 Verification (`2026-12-22, 17:44–17:50 UTC`)

### A. Ashivam Technologies (`a421663931p571129675`)
- **Realtime (`last 30m`):** `2` active users (`1` `google` source), `29` `page_view`s (`15` Home, `7` Services, `4` Solutions, `1` AI Solutions, `1` Contact, `1` Careers), `44` total events: `page_view` (`29`), `user_engagement` (`6`), `scroll` (`4`), `session_start` (`2`), `cta_click` (`1`), `first_visit` (`1`), **`view_service` (`1`)**.
- **Real `g/collect` Beacon Trace (Playwright Chrome, read-only):**
  - `window.dataLayer` on `/` contains: `["js", ...]`, `["config", "G-3Q8CY0RSBE", { "send_page_view": false }]`, and **1** manual `page_view`.
  - **VERIFIED BUG — Duplicate `page_view` on initial hard load:** `g/collect` sent **two `page_view` hits for `/`** (`_s: 1` automatic `gtag.js` hit with `ep.path=null` **AND** `_s: 2` manual `RouteScrollWatcher` hit with `ep.path=%2F&ep.timestamp=...`). SPA transitions sent **1** `page_view` each (`/services`, `/services/website-development`), plus `view_service`, `cta_click`, and `email_click`.
  - **PII check:** **`0` PII matches** (no email or phone numbers in any query string or POST payload).
  - **`generate_lead`:** Verified in code & unit tests (fires only after `submitInquiry()` POST succeeds). **Not** submitted against live production to avoid polluting production MongoDB.
- **Not yet seen in Realtime (`0`):** `view_case_study`, `email_click`, `contact_click`, `project_cta_click`, `generate_lead` (note: `email_click` fired as beacon `_s: 4` on test abort and may require normal session dwell / flush to register).

### B. New `ASHIHACK 2027 Production` (`a421663931p571360781`, `G-PVYG8PF58P`)
- **Live HTML verification (`https://ashihack.ashivam.com/`):** Verified cutover from earlier `G-HG5QPBBQHD` → **`"htmlIds": ["G-PVYG8PF58P"]`** (`HTTP 200`, `16` scripts, `bundleIds: []`)!
- **Realtime (`last 30m`):** **`1` active user** (`1` in last 5m), **`8` events**: `page_view` (`4`), `first_visit` (`1`), `session_start` (`1`), `user_engagement` (`1`), `view_tracks` (`1`).
- **Recommendation (Safe):** Old duplicate stream `16596564428` inside `a421663931p571129675` was **NOT deleted**; wait **24–48 hours** to confirm sustained clean traffic in `571360781` and zero remaining hits on `16596564428` before deleting it.
