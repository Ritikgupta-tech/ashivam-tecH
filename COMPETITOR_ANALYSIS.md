# Competitor Analysis — Indian & Agra Software Development Market

**Audit Date:** 2026-12-20  
**Scope:** 5 verified software engineering competitors spanning regional Agra agencies and established Indian B2B engineering firms, evaluated from live web research and architectural benchmarking.

---

## 1. Competitor Comparison Matrix

| Competitor | Market Scope | URL & Service Architecture | Technical SEO & Schema Patterns | Local & Trust Signals | Key Takeaway for Ashivam |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Technoarch Softwares** | Agra / India SMEs | Dedicated service pages for web apps, custom software, and e-commerce | Keyword-focused service headings, flat service slugs | Local portfolio positioning in Agra business ecosystem | Ashivam needed distinct `/services/:slug` pages beyond a single `/solutions` hub |
| **2. Techies Gateway** | Agra / Regional Enterprise | Service silos covering CRM/ERP, HMS (hospital), LMS, and mobile apps | Domain-aligned service landing pages with clear H1/H2 scoping | Explicit regional product categories (HMS/LMS/ERP) | Highlighting *Welfare Hospital* & ERP capabilities on dedicated pages improves B2B relevance |
| **3. Webeedream Technologies** | Agra / Mobile & Web | Dedicated Android/Flutter/Kotlin mobile & API integration service pages | Clean service descriptions focused on offline sync, store deployment, and performance | Mobile performance & Figma UI/UX positioning | Supports Ashivam's dedicated `/services/android-app-development` & `/services/ui-ux-design-services` pages |
| **4. Simform** | Pan-India / Global Enterprise | Siloed `/services/...` structure separating Product Engineering, AI/ML, Cloud, and Mobile | Core Web Vitals focus, `Service` + `FAQPage` + `Organization` JSON-LD, contextual case study cross-links | Verified partner credentials and deep case studies (never fabricated) | Model `/services/:slug` -> `/projects/:slug` cross-linking and visible FAQs backed by `FAQPage` schema |
| **5. MindInventory** | Pan-India / Global B2B | Flat/shallow `/services/<capability>` URLs + technology-to-industry cross-linking | Editorial problem/solution breakdowns, technical stack badges, clean breadcrumb depth (<=2 clicks) | Proof-of-work case studies embedded directly inside relevant service pages | Directly implemented on `ServiceDetailPage.jsx` linking real projects (`PROJECTS`) per service |

---

## 2. Competitive Advantages & Gaps Identified

### Ashivam's Genuine Strengths
- **Live Verifiable Products (`7` real deployments):** *ASHI HACK 2027*, *Aurelius & Co.*, *E News*, *PLATED*, *Tripora Reserve* (open-source), *BhaktiGrow AI* (open-source), and *Welfare Hospital Portal* (Ram Bagh, Agra) give verifiable proof-of-work rarely matched by small regional agencies.
- **Technical Security & Performance Baseline:** Helmet CSP/HSTS, `0` CLS, sub-second desktop LCP (`0.4s`), and 100/100 SEO/Accessibility/Best Practices Lighthouse scores.

### Gaps Closed in This Sprint
1. **Service-to-Proof Silos:** Built `/services` + 6 `/services/:slug` pages and 7 `/projects/:slug` case study URLs matching national leaders' shallow architecture (`<=2` hops from Home/Footer).
2. **Server-Rendered Head & Schema Parity:** Eliminated SPA blank-head delay by injecting per-route titles, canonicals, `BreadcrumbList`, `Service`, `FAQPage`, and `CreativeWork` JSON-LD directly from Express.
3. **Duplicate Origin Leakage:** Eliminated `www`/`http`/Vercel mirror indexation competition (`301` + `X-Robots-Tag: noindex, nofollow` on Vercel).
