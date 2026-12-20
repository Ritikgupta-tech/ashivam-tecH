# SEO URL Inventory & Canonical Mapping (`https://ashivam.com`)

**Verified Baseline:** `39fd53c` + SEO Implementation Branch Changes (`src/seo/routeCatalog.js`, `src/App.jsx`, `backend/src/app.js`).

## 1. Indexable Canonical Public URLs (`22` Sitemap URLs — HTTP `200`, `index, follow`)

| URL Path | Page Title (Summary) | H1 Strategy | Canonical | Structured Data |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `Ashivam Technologies \| Software, Web & App Development India` | `Endless Innovation. Limitless Possibilities.` | `https://ashivam.com/` | `Organization`, `WebSite` |
| `/services` | `Software, Web, App & AI Development Services \| Ashivam Technologies` | `Custom Software, Web, Android & AI Engineering Services` | `https://ashivam.com/services` | `CollectionPage`, `BreadcrumbList` |
| `/services/website-development` | `Website & Web App Development Company in India \| Ashivam Technologies` | `Custom Website & E-Commerce Web Development` | Self-referencing | `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` |
| `/services/android-app-development` | `Android App Development Company in India \| Ashivam Technologies` | `Native Android & Custom Mobile Application Development` | Self-referencing | `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` |
| `/services/erp-software-development` | `Custom ERP Software Development Company \| Ashivam Technologies` | `Custom ERP & Organizational Management Systems` | Self-referencing | `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` |
| `/services/ai-solutions` | `AI Development & Automation Solutions India \| Ashivam Technologies` | `AI-Powered Business Solutions & Process Automation` | Self-referencing | `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` |
| `/services/backend-api-cloud-development` | `Backend & API Development Services India \| Ashivam Technologies` | `Backend Systems, REST APIs & Cloud Infrastructure` | Self-referencing | `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` |
| `/services/ui-ux-design-services` | `UI/UX Design Services & Design Systems \| Ashivam Technologies` | `UI/UX Design Systems & Product Ergonomics` | Self-referencing | `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` |
| `/solutions` | `Technology Solutions, Tech Stack & Live Products \| Ashivam Technologies` | `Software Solutions Built for Real Business Needs` | `https://ashivam.com/solutions` | `CollectionPage`, `BreadcrumbList` |
| `/industries` | `Industry Software & ERP Solutions \| Ashivam Technologies` | `Technology Built Around Your Industry` | `https://ashivam.com/industries` | `CollectionPage`, `BreadcrumbList` |
| `/projects/ashi-hack-2027` | `ASHI HACK 2027 Case Study — Hybrid Hackathon Platform \| ...` | `ASHI HACK 2027: National Hybrid Hackathon...` | Self-referencing | `WebPage`, `BreadcrumbList`, `CreativeWork` |
| `/projects/aurelius-law` | `Aurelius & Co. Case Study — Legal Tech Platform \| ...` | `Aurelius & Co.: Legal Technology...` | Self-referencing | `WebPage`, `BreadcrumbList`, `CreativeWork` |
| `/projects/e-news` | `E News Case Study — Digital Publishing & Newsroom CMS \| ...` | `E News: Digital Publishing Suite...` | Self-referencing | `WebPage`, `BreadcrumbList`, `CreativeWork` |
| `/projects/plated` | `PLATED Case Study — Hospitality Ordering & Live Kitchen... \| ...` | `PLATED: Haute Cuisine Ordering...` | Self-referencing | `WebPage`, `BreadcrumbList`, `CreativeWork` |
| `/projects/tripora-reserve` | `Tripora Reserve Case Study — Luxury Travel Concierge \| ...` | `Tripora Reserve: Bespoke Expedition Atelier...` | Self-referencing | `WebPage`, `BreadcrumbList`, `CreativeWork` |
| `/projects/bhaktigrow-ai` | `BhaktiGrow AI Case Study — Multi-Channel Creator AI SaaS \| ...` | `BhaktiGrow AI: Multi-Channel Creator...` | Self-referencing | `WebPage`, `BreadcrumbList`, `CreativeWork` |
| `/projects/welfare-hospital` | `Welfare Hospital Agra Case Study — Clinical Portal \| ...` | `Welfare Hospital Portal: Clinical Outpatient...` | Self-referencing | `WebPage`, `BreadcrumbList`, `CreativeWork` |
| `/careers` | `Software Engineering Careers & Internships \| Ashivam Technologies` | `Build Systems That Matter` | `https://ashivam.com/careers` | `WebPage`, `BreadcrumbList` |
| `/contact` | `Contact Ashivam Technologies \| Software Project Consultation` | `Have a Complex Idea? Let's Engineer It` | `https://ashivam.com/contact` | `ContactPage`, `BreadcrumbList` |
| `/privacy-policy`, `/terms-of-service`, `/security` | Dedicated legal/security titles | `Trust, Transparency & Engineering Integrity` | Self-referencing | `WebPage`, `BreadcrumbList` |

---

## 2. Canonicalized Alias Routes (HTTP `200`, Excluded from `sitemap.xml`)
- `/about`, `/projects` -> Canonical: `https://ashivam.com/`
- `/industries/:sector` (6 valid tabs) -> Canonical: `https://ashivam.com/industries`
- `/solutions/:category` (5 valid tabs) -> Canonical: `https://ashivam.com/solutions`
- `/privacy`, `/legal` -> Canonical: `https://ashivam.com/privacy-policy`
- `/terms`, `/sla` -> Canonical: `https://ashivam.com/terms-of-service`

## 3. Private, Auth, API & 404 Non-Indexable Routes
- **Private & Auth (`HTTP 200`, `robots.txt` Disallow + `X-Robots-Tag: noindex, nofollow` + `<meta robots="noindex, nofollow">`):** `/admin`, `/admin/*`, `/admin/login`, `/employee`, `/employee/*`, `/employee-login`, `/employee-login/employee`, `/employee-login/admin`, `/activate-account`, `/forgot-password`, `/reset-password`.
- **Utility / API (`robots.txt` Disallow: `/api/`):** `/api/v1/*` JSON endpoints; unknown `/api/*` returns JSON `404`.
- **Unknown Frontend Paths (`HTTP 404`):** Any unmapped route (e.g. `/foo`, `/services/invalid`, `/projects/invalid`) returns real **HTTP `404`**, `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow" />`, and no `<link rel="canonical">`.
- **Redirected / Consolidated Origins:** `www.ashivam.com` and `http://ashivam.com` (`301` -> `https://ashivam.com`); `ashivam-tec-h.vercel.app` (`X-Robots-Tag: noindex, nofollow`).
