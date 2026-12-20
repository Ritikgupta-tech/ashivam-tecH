# Schema.org & Structured Data Validation Report

**Date:** 2026-12-20  
**Validation Scope:** Local JSON-LD generation across `index.html`, `src/seo/routeCatalog.js`, `src/utils/seo.js`, and Express server-rendered HTML (`verify-seo-e2e.mjs`). *(Live Google Rich Results Test on updated routes is pending authorized deployment of commit changes to `https://ashivam.com`.)*

---

## 1. Schema Graph Architecture Implemented

| Route Scope | JSON-LD Types Emitted | Authenticity & Factuality Rules Applied |
| :--- | :--- | :--- |
| **`/` (Homepage `index.html`)** | `Organization` (`@id: #organization`), `WebSite` (`@id: #website`), `ImageObject` (logo `329x188`), `PostalAddress` (`Agra, Uttar Pradesh, IN`), `ContactPoint`, `OfferCatalog` (6 verified service `Offer` items) | Preserved verified address (`Agra, Uttar Pradesh, IN` — no invented street address), verified `ashivamtechnologies@gmail.com`, verified `foundingDate: "2023"`, verified LinkedIn/GitHub/Instagram `sameAs` links, and zero fabricated reviews or aggregate ratings. |
| **`/services`, `/solutions`, `/industries`, `/careers`, `/contact`, legal pages** | `WebPage` / `CollectionPage` / `ContactPage` + `BreadcrumbList` | Breadcrumbs accurately match visible hierarchy (`Home > Page`) and self-referencing canonical URLs. |
| **`/services/:slug` (`6` service pages)** | `WebPage` + `BreadcrumbList` + `Service` (`provider: #organization`, `areaServed: India`) + `FAQPage` (`Question` / `Answer`) | `FAQPage` entries correspond **1:1** to visible FAQ sections rendered on each `ServiceDetailPage.jsx`. |
| **`/projects/:slug` (`7` case studies)** | `WebPage` + `BreadcrumbList` + `CreativeWork` (`creator: #organization`, verified `previewImage`) | Uses `CreativeWork` rather than unsupported `Review`/`AggregateRating`. |
| **`/admin*`, `/employee*`, auth & `404`** | No route schema emitted (`#ashivam-route-schema` removed); `X-Robots-Tag: noindex, nofollow` | Prevents private or error pages from exposing structured data snippets. |

---

## 2. Local Automated Validation Results
- `verify-seo-e2e.mjs` fetched all **22** canonical public routes served by Express (`dist/` + `dist/seo-manifest.json`), extracted every `<script type="application/ld+json">` block, and validated clean `JSON.parse()` syntax on every block (`0` syntax errors).
- `tests/seo.test.js` and `tests/growthConversion.test.js` verify `Organization`, `WebSite`, `OfferCatalog`, `Web Application Development`, and `Custom Enterprise Software` integrity.
- **External Validation Note:** Run Google's Rich Results Test (`https://search.google.com/test/rich-results`) against `https://ashivam.com/` and `https://ashivam.com/services/website-development` after deploying these changes to production.
