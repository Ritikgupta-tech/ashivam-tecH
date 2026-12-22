# 90-Day Organic SEO & Conversion Growth Roadmap — Ashivam Technologies

**Prepared:** 2026-12-22 (Post-deployment baseline `87d4251` on `https://ashivam.com/`)  
**Business Reality:** Headquartered in **Agra, Uttar Pradesh, India**; remote delivery across India, United States, United Kingdom, and Canada (NO fabricated offices abroad, NO doorway city pages, NO fake reviews/ratings).  
**GSC Baseline (`Sep 21 – Dec 20, 2026`):** `56` clicks | `1,712` impressions | `3.3%` CTR | pos `5.4` (`42` clicks in latest 28 days). India = `98.1%` of impressions (`1,679`), US = `16`, Canada = `1`, UK = `0`.

---

## 1. Competitor Research Summary (Evidence-Based, Public Web Search `2026-12-22`)

| Segment | Competitors Observed | Service-Page & SEO Architecture Patterns |
| :--- | :--- | :--- |
| **India / National** | `simform.com`, `radixweb.com`, `mindinventory.com`, `bacancytechnology.com`, `tatvasoft.com` | Dedicated pillar URLs per core service (custom software, web, mobile, e-commerce, ERP, AI, cloud/API, QA); clear engagement models; industry vertical hubs linking into case studies. |
| **Local Agra SERP** | `aischolars.in`, `zaibainfotech.com`, `codemindstudio.in`, Taksh IT Solutions, Indutech IT Solutions, Arema Technologies, Macrodata Systems | Localized vertical focus (footwear/leather manufacturing ERP, GST billing, hospitality/tourism portals) + strong directory citations (`goodfirms.co`, `techbehemoths.com`, `justdial.com`, `sulekha.com`). |
| **International** | `thoughtbot.com`, `bairesdev.com`, `scnsoft.com` (ScienceSoft), `netguru.com`, `cleveroad.com` | High-trust technical case studies targeting long-tail problem/stack queries, original engineering guides, clear remote collaboration & compliance explanations. |

*Competitive Strategy:* Out-execute on **technical speed (`100/100/100/100` PSI)**, **honest verifiable case studies**, **Agra Page-1 CTR conversion**, and **focused long-tail commercial service pages** rather than thin programmatic spam.

---

## 2. Commercial Keyword-to-Page Mapping & Content Gaps

*Clearly separating verified GSC positions from target commercial keywords (no fabricated search volume or KD scores).*

| Service Area | Primary Commercial Intent Keywords | Current Mapped URL | GSC Evidence (`3m`) | Content Gap / Action |
| :--- | :--- | :--- | :--- | :--- |
| **Website Development** | `website development company in india`, `web development company in agra`, `custom web application development` | `/services/website-development` | `web development company in agra` pos `1.0` (`0/2`) | Add dedicated **Agra & India client workflow + typical timeline/deliverables** block; link case studies (`E News`, `ASHI HACK 2027`, `Welfare Hospital`). |
| **Software Development** | `software development company in agra`, `software company in agra`, `best software development company in agra` | `/` + `/services` | `software development company in agra` pos `3.0` (`1/38`), `software development agra` pos `1.0` (`0/6`), `software company in agra` pos `7.8` (`0/20`) | Sharpen `/` snippet value proposition (Agra HQ + India/remote custom engineering + direct consultation CTA) to lift Page-1 CTR above `2.6%`. |
| **Mobile App Development** | `android app development company india`, `mobile app development company in agra`, `app development company in agra` | `/services/android-app-development` | `mobile app development` pos `4.5` (`0/10`), `mobile app development company in agra` pos `2.8` (`0/5`) | Add verified Android Kotlin deliverables, offline-sync examples, and Play Store/release QA workflow details. |
| **Custom Software Development** | `custom software development company india`, `bespoke software development services`, `saas product engineering` | *Gap →* **Proposed P2:** `/services/custom-software-development` *(currently falls under `/services/erp-software-development`)* | Not yet targeted individually | Create dedicated page **only** with distinct SaaS/legacy-modernization/workflow-software copy (do NOT duplicate ERP page). |
| **E-Commerce Development** | `ecommerce development company india`, `custom ecommerce website development`, `b2b ecommerce portal development` | *Gap →* **Proposed P2:** `/services/ecommerce-development` *(currently combined in `/services/website-development`)* | Not yet targeted individually | Create dedicated page **only** with genuine ordering/catalog/checkout/fulfillment architecture proof (e.g., `PLATED` telemetry patterns). |
| **ERP Development** | `custom erp software development company`, `erp development company india`, `gst compliant erp software india` | `/services/erp-software-development` | Newly indexed | Expand FAQ & use cases around inventory, billing, RBAC staff portals, audit logs, and GST-ready workflows (Agra manufacturing/hospitality context where genuinely delivered). |
| **AI Development** | `ai development company india`, `ai workflow automation services`, `custom llm integration services` | `/services/ai-solutions` | Newly indexed | Add concrete architecture breakdown (structured schema validation, deterministic fallbacks, async outbox queues) linking `BhaktiGrow AI` & `Tripora Reserve`. |

---

## 3. Internal-Linking & Conversion Optimization (CRO) Plan

### Internal Linking (Zero Orphan Pages, Focused Anchor Text)
- **Already Live (`87d4251`):** `Services` added to top `Navbar.jsx` (passes link equity from every page directly to `/services`); contextual cross-links between `/privacy-policy`, `/terms-of-service`, `/security`, and `/contact`.
- **Next 90-Day Enhancements:**
  1. Add **3 contextual links** from `/industries` sector cards directly into matching `/services/:slug` pages (`Education` → ERP, `Digital Platforms` → Website/E-Commerce, `Automation` → AI Workflows, `Mobile` → Android Kotlin).
  2. On `/solutions`, link every portfolio card explicitly to **both** its `/projects/:slug` case study and its primary `/services/:slug` capability.
  3. On each `/projects/:slug` case study, add a compact *"Related Case Studies"* row (2 links) to deepen session exploration and `view_case_study` engagement.

### Conversion Optimization (CRO)
1. **Above-the-fold clarity on `/services/*`:** Include typical engagement steps (Discovery → Architecture → Build → QA → Launch) and a realistic turnaround expectation disclaimer (no fake guarantees).
2. **Low-friction inquiry form (`/contact` & `/`):** Keep existing validated backend flow; add optional project-type pre-fill via URL query (e.g. `/contact?service=erp-software-development`) when visitors click service CTAs.
3. **Trust proof (authentic only):** Keep linking live deployed products, open-source GitHub repos, and `Ashivam Technologies` engineering ownership/security commitments. Add verified client quotes **only** when authorized by real clients.

---

## 4. Phased 30 / 60 / 90-Day Execution Plan

### Days 1–30 — Stabilize Measurement, Canonical Consolidation & Authority Foundations
- [ ] **Measurement Fix:** Resolve the duplicate GA4 `page_view` on initial hard loads (verified in `g/collect` trace) and run **1** live QA test inquiry (`TEST-QA`) to confirm `generate_lead` & `contact_click` appear in GA4 DebugView + Realtime (then delete test record).
- [ ] **ASHI HACK Cleanup:** Confirm zero incoming hits on old stream `16596564428` after 24–48h of clean collection in `571360781` (`G-PVYG8PF58P`), then remove `16596564428` from `a421663931p571129675`.
- [ ] **Deploy Hygiene:** Add `HOSTINGER_SSH_*` secrets on `AshivamTechnologies/Official-Websites`, emit `RELEASE_SHA` per deploy, and disable Enhance auto-deploy on the unused checkout root.
- [ ] **GSC Verification:** Re-inspect `http://ashivam.com/` in 7–14 days to confirm Google moves `Google-selected canonical` to `https://ashivam.com/`.
- [ ] **Free Entity & Directory Profiles (Ethical):** Claim/complete **Google Business Profile** (Agra HQ, accurate NAP), **Bing Places**, **Clutch.co**, **GoodFirms**, **TechBehemoths**, and **Crunchbase** (free tiers, linking `https://ashivam.com/`).

### Days 31–60 — CTR Optimization & Targeted Commercial Pages
- [ ] **GSC-Driven Snippet Refresh:** Update titles/descriptions/FAQs on the **highest-impression, lowest-CTR Page-1 queries** (`software development company in agra`, `software company in agra`, `mobile app development company in agra`, `/solutions`, `/contact`).
- [ ] **Add `/industries` → `/services/:slug` & related case-study internal links** + optional `/contact?service=...` pre-selection.
- [ ] **Evaluate & draft 2 distinct P2 service pages** (only with original, non-duplicate proof): `/services/custom-software-development` and `/services/ecommerce-development`.
- [ ] **Request 3–5 genuine verified client reviews** on Clutch.co & GoodFirms (no incentivized or fake reviews).

### Days 61–90 — Case Study Depth, International Credibility & Quarterly Review
- [ ] **Publish 2–3 deep technical architecture case studies / engineering guides** (e.g., offline-first Android Kotlin patterns, GST/RBAC custom ERP design, Hostinger Node.js + MongoDB zero-downtime architecture).
- [ ] **Remote International Positioning (India → US/UK/CA):** Highlight clear timezone overlap, async documentation, GitHub CI quality gates, and 100% client IP ownership on service pages (no fake local offices).
- [ ] **90-Day KPI Review:** Compare rolling 28d/90d GSC clicks, non-branded impressions, Agra vs. India vs. US/UK/CA impressions, CTR, indexed count (`22/22` target, `0` HTTP canonicals), GA4 `generate_lead` conversion rate, and CrUX field data (once populated).

---

## 5. KPI Tracking Scorecard

| KPI | Current Baseline (`2026-12-22`) | 90-Day Target *(Directional Goal, NOT Guarantee)* | Data Source |
| :--- | :--- | :--- | :--- |
| Indexed canonical HTTPS URLs | `11` confirmed (`9` in 12/18 report + `/services`, `/careers`) | `22 / 22` sitemap URLs (`0` `http://` splits) | GSC Indexing / URL Inspection |
| `http://ashivam.com/` impressions share | `554 / 1,698` (`32.4%` split) | `< 1%` (fully consolidated to `https://`) | GSC Pages |
| Monthly (28d) total clicks | `42` | `80–120+` | GSC Performance |
| Non-branded Page-1 Agra CTR | `~2.6%` (`1/38` top query) | `6%–10%+` | GSC Queries |
| US / UK / CA 90d impressions | `17` (`16` US, `1` CA, `0` UK) | `100+` qualified impressions | GSC Countries |
| Verified GA4 `generate_lead` events | `0` (tracking just launched) | Tracked cleanly with `0` duplicate `page_view`s | GA4 (`a421663931p571129675`) |
| Core Web Vitals (Lab PSI) | `100/100` Perf, `CLS 0`, `TBT 10–30 ms` | Maintain `>= 95` Mobile & Desktop | PageSpeed Insights |
| Referring domains (ethical B2B) | Baseline unmeasured | `+5` verified profiles/citations (GBP, Clutch, GoodFirms, TechBehemoths, Crunchbase) | GSC Links / Manual log |
