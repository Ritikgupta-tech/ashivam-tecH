/**
 * ASHIVAM TECHNOLOGIES — CENTRALIZED SEO ROUTE CATALOG & SERVICE ARCHITECTURE
 * Shared single source of truth across React pages, Express HTML meta injection,
 * JSON-LD structured data, and XML sitemap generation.
 */

export const SITE_URL = 'https://ashivam.com';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo-symbol.png`;
export const COMPANY_EMAIL = 'ashivamtechnologies@gmail.com';
export const LAST_VERIFIED_MOD_DATE = '2026-12-20';

export const PRIVATE_ROUTE_PREFIXES = [
  '/admin',
  '/employee',
  '/employee-login',
  '/activate-account',
  '/forgot-password',
  '/reset-password',
];

export const SERVICE_PILLARS = [
  {
    slug: 'website-development',
    serviceId: 'web',
    name: 'Website, Web App & E-Commerce Development',
    shortName: 'Web & E-Commerce Development',
    headline: 'Custom Website & Web Application Development',
    eyebrow: 'Web Platforms • E-Commerce • SaaS',
    title: 'Website & Web App Development Company in India | Ashivam Technologies',
    description:
      'Custom website development, e-commerce platforms, and React/Next.js web applications built in Agra, India for fast Core Web Vitals, security, and SEO.',
    h1: 'Custom Website & E-Commerce Web Development',
    intro:
      'Ashivam Technologies engineers fast, search-ready websites, multi-category digital publishing portals, and responsive web applications tailored around genuine business workflows.',
    whatItProvides: [
      'Responsive corporate websites and service platforms built with semantic HTML, accessible WCAG navigation, and clean URL structures.',
      'Full-stack React and Next.js web applications with type-safe APIs, strict Content Security Policy headers, and database persistence.',
      'E-commerce and ordering portals featuring real-time catalog filtering, role-based order management, and mobile-first checkout UX.',
    ],
    problemsAddressed: [
      'Slow template websites with bloated scripts that fail mobile Core Web Vitals and lose organic search impressions.',
      'Disconnected product catalogs and booking tools requiring manual spreadsheet reconciliation.',
      'Weak security posture lacking CSRF protection, strict headers, or parameterized database access.',
    ],
    approach: [
      'Technical architecture blueprint & route/keyword structure mapping before frontend build.',
      'Component-driven React / Next.js implementation with code splitting and WebP responsive media.',
      'Automated QA suites, Playwright multi-engine responsive verification, and Search Console readiness.',
    ],
    technologies: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Vite'],
    useCases: [
      'Corporate lead-generation websites and multi-service enterprise hubs',
      'Digital newsrooms and high-throughput editorial publishing CMS portals',
      'Restaurant, hospitality, and retail ordering & reservation web platforms',
      'National event operations and participant registration portals',
    ],
    relatedProjectSlugs: ['ashi-hack-2027', 'e-news', 'plated', 'welfare-hospital'],
    faqs: [
      {
        q: 'Which technologies do you use for custom website and web app development?',
        a: 'Depending on workload requirements, we engineer web platforms using React, Next.js App Router, TypeScript, Astro, Node.js/Express, and PostgreSQL or MongoDB with strict security headers and automated CI testing.',
      },
      {
        q: 'Are websites engineered by Ashivam Technologies mobile-friendly and SEO-ready?',
        a: 'Yes. Every public platform is verified across 320px to 2560px viewports with semantic heading hierarchy, clean canonical URLs, WebP asset delivery, XML sitemaps, and Schema.org structured data.',
      },
      {
        q: 'Do you serve businesses in Agra as well as across India and globally?',
        a: 'Yes. Headquartered in Agra, Uttar Pradesh, we work directly with regional institutions—such as local healthcare and hospitality portals—alongside businesses across India and remote teams.',
      },
    ],
  },
  {
    slug: 'android-app-development',
    serviceId: 'mobile',
    name: 'Android & Mobile Application Development',
    shortName: 'Android & Mobile Engineering',
    headline: 'Native Android & Mobile App Development',
    eyebrow: 'Android • Kotlin • Field Operations',
    title: 'Android App Development Company in India | Ashivam Technologies',
    description:
      'Native Android app development in Kotlin with offline-first SQLite sync, biometric authentication, and backend API integration from Agra, India.',
    h1: 'Native Android & Custom Mobile Application Development',
    intro:
      'We engineer reliable native Android applications in Kotlin and adaptive mobile experiences designed for smooth 60fps UI responsiveness, offline resilience, and dependable field operations.',
    whatItProvides: [
      'Native Android apps written in modern Kotlin using Android SDK architectural components.',
      'Local-first SQLite persistence and encrypted caching for intermittent connectivity environments.',
      'Secure REST API synchronization, push notification pipelines, and biometric login support.',
    ],
    problemsAddressed: [
      'Lagging wrapper apps that freeze on entry-level Android devices or drop user form state offline.',
      'Field and operations staff unable to sync attendance, orders, or inspections without constant 4G coverage.',
      'Insecure local token storage and unvalidated mobile-to-backend network payloads.',
    ],
    approach: [
      'Mobile user-journey mapping and low-bandwidth synchronization contract design.',
      'Clean Kotlin implementation separated into UI, domain, and repository layers.',
      'End-to-end REST API integration testing and cross-device screen ergonomics checks.',
    ],
    technologies: ['Android SDK', 'Kotlin', 'SQLite', 'Firebase', 'REST APIs'],
    useCases: [
      'Field service, delivery, and attendance verification mobile clients',
      'Customer companion apps for hospitality ordering, healthcare, and education',
      'Offline-resilient inventory and inspection capture tools for operations teams',
    ],
    relatedProjectSlugs: ['plated', 'welfare-hospital', 'tripora-reserve'],
    faqs: [
      {
        q: 'Why build native Android apps with Kotlin instead of generic web wrappers?',
        a: 'Kotlin gives direct access to Android hardware APIs, predictable memory footprints, smooth scrolling on budget devices, and dependable offline SQLite synchronization.',
      },
      {
        q: 'Can you integrate an Android app with our existing web dashboard or ERP backend?',
        a: 'Yes. We design versioned REST APIs with JWT authentication and role-based access control so your Android clients and web portals stay synchronized in real time.',
      },
    ],
  },
  {
    slug: 'erp-software-development',
    serviceId: 'software',
    name: 'Custom ERP & Business Management Systems',
    shortName: 'ERP & Business Systems',
    headline: 'Custom ERP & Enterprise Software Development',
    eyebrow: 'Enterprise ERP • Operations • RBAC',
    title: 'Custom ERP Software Development Company | Ashivam Technologies',
    description:
      'Bespoke ERP software, institutional management portals, role-based access dashboards, and HR/operations workflows engineered by Ashivam Technologies.',
    h1: 'Custom ERP & Organizational Management Systems',
    intro:
      'Off-the-shelf software forces your team into rigid templates. We engineer custom ERP systems, academic portals, and role-governed business dashboards modeled cleanly around your real workflows.',
    whatItProvides: [
      'Custom ERP modules uniting inventory, billing pipelines, team allocations, and audit logs.',
      'Role-based employee portals, HR document vaults, and Google Meet / calendar attendance tracking.',
      'Multi-role legal matter intake, clinical outpatient scheduling, and institutional management tools.',
    ],
    problemsAddressed: [
      'Fragmented spreadsheets, WhatsApp approvals, and manual attendance logs causing billing and compliance delays.',
      'Expensive per-seat SaaS licenses charging for unused modules while missing company-specific rules.',
      'Lack of audit trails and strict permission boundaries across admins, staff, and external clients.',
    ],
    approach: [
      'Workflow shadow mapping across stakeholders (Admin, Staff, Management, External Clients).',
      'Normalized database schema modeling (PostgreSQL / MongoDB) with atomic state transitions.',
      'Strict RBAC enforcement, correlation logging, and regression test coverage before rollout.',
    ],
    technologies: ['React', 'Node.js', 'Java', 'Spring Boot', 'PostgreSQL', 'MongoDB'],
    useCases: [
      'Company employee portals, document custody vaults, and automated attendance tracking',
      'Law firm client matter scheduling and counsel chambers portals',
      'Hospital outpatient appointment tracking and clinical desk portals',
      'Education and training institute attendance, grading, and student administration hubs',
    ],
    relatedProjectSlugs: ['aurelius-law', 'welfare-hospital', 'ashi-hack-2027'],
    faqs: [
      {
        q: 'When should a business choose custom ERP development over off-the-shelf software?',
        a: 'Custom ERP makes sense when your approval hierarchy, billing rules, compliance records, or multi-role portals require tailored logic without recurring per-user seat fees.',
      },
      {
        q: 'How do you protect sensitive employee, client, and financial records inside an ERP?',
        a: 'We enforce RBAC role checks, password hashing (Argon2/bcrypt), CSRF protection, short-lived JWT tokens with refresh rotation, and private non-public storage for uploaded documents.',
      },
    ],
  },
  {
    slug: 'ai-solutions',
    serviceId: 'digital',
    name: 'AI Workflows, Automation & Concierge Platforms',
    shortName: 'AI Workflows & Automation',
    headline: 'AI Integration & Business Automation Solutions',
    eyebrow: 'AI Workflows • Automation • SaaS',
    title: 'AI Development & Automation Solutions India | Ashivam Technologies',
    description:
      'Practical AI workflow integration, multi-channel content studios, intelligent itinerary planning, and automated backend pipelines built in India.',
    h1: 'AI-Powered Business Solutions & Process Automation',
    intro:
      'We build practical AI-assisted applications and automated backend pipelines that connect real data models, structured workflows, and human review without fragile prompt wrappers.',
    whatItProvides: [
      'Domain-specific AI SaaS workflows combining deterministic templates with structured LLM outputs.',
      'Automated webhook, pub/sub, cron batch outbox, and API synchronization bridges.',
      'Interactive concierge schedulers and analytics dashboards backed by relational/document databases.',
    ],
    problemsAddressed: [
      'Repetitive manual content formatting, inquiry triage, and scheduling across disconnected channels.',
      'Generic AI chat widgets that hallucinate instead of following structured business schemas.',
      'Slow synchronous API endpoints timing out instead of queueing asynchronous jobs reliably.',
    ],
    approach: [
      'Identify high-leverage workflow steps where deterministic validation pairs with AI generation.',
      'Build resilient backend job queues with atomic leasing, retries, and structured error telemetry.',
      'Verify outputs via automated unit/integration specs and responsive multi-device UI checks.',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'Python', 'MongoDB', 'PostgreSQL'],
    useCases: [
      'Multi-channel creator strategy & publishing SaaS studios',
      'Curated travel concierge and mood-based itinerary builders',
      'Webhook-driven calendar, email outbox, and attendance synchronization pipelines',
    ],
    relatedProjectSlugs: ['bhaktigrow-ai', 'tripora-reserve', 'e-news'],
    faqs: [
      {
        q: 'How does Ashivam Technologies ensure AI integrations remain reliable in production?',
        a: 'We separate prompt generation from strict schema validation, keep deterministic fallbacks for core business rules, and log job telemetry cleanly.',
      },
      {
        q: 'Can you automate notifications and background tasks on standard shared hosting or cloud?',
        a: 'Yes. We engineer idempotent job outbox tables with lease recovery and bounded batch execution that run cleanly via cron or persistent workers.',
      },
    ],
  },
  {
    slug: 'backend-api-cloud-development',
    serviceId: 'backend',
    name: 'Backend Engineering, API Development & Cloud',
    shortName: 'Backend, APIs & Cloud',
    headline: 'Backend Engineering, API & Cloud Development',
    eyebrow: 'REST APIs • Databases • Security',
    title: 'Backend & API Development Services India | Ashivam Technologies',
    description:
      'Security-hardened REST APIs, Node.js, Spring Boot, PostgreSQL/MongoDB database architecture, and automated CI/CD deployment pipelines.',
    h1: 'Backend Systems, REST APIs & Cloud Infrastructure',
    intro:
      'Strong digital products depend on reliable data custody, low-latency endpoints, and automated testing. We architect production backends engineered for security, observability, and clean maintenance.',
    whatItProvides: [
      'Versioned RESTful APIs and Socket.io real-time telemetry services with strict input validation.',
      'Database design, indexing, and transactional integrity across PostgreSQL, MySQL, and MongoDB.',
      'Helmet security headers, multi-tier rate limiting, GitHub Actions CI/CD, and Docker readiness.',
    ],
    problemsAddressed: [
      'Unvalidated API endpoints vulnerable to injection, CSRF, or credential leakage.',
      'Slow queries lacking proper compound indexes or connection pooling under concurrent load.',
      'Manual FTP deployments lacking rollback backups, smoke tests, or dependency audits.',
    ],
    approach: [
      'Define OpenAPI/REST contracts, auth boundaries, and database schema indexes upfront.',
      'Implement modular service/controller layers with correlation IDs and centralized error handling.',
      'Gate every release with automated unit, integration, security, and cross-browser CI suites.',
    ],
    technologies: ['Node.js', 'Express', 'Java', 'Spring Boot', 'PostgreSQL', 'MongoDB', 'Docker'],
    useCases: [
      'Unified same-origin API + SPA production hosting architectures',
      'Real-time WebSocket kitchen/order fulfillment and notification telemetry',
      'OAuth 2.0, Google Workspace/Meet integration, and webhook consumers',
    ],
    relatedProjectSlugs: ['plated', 'ashi-hack-2027', 'bhaktigrow-ai'],
    faqs: [
      {
        q: 'Which backend stacks do you specialize in?',
        a: 'Our production stack spans Node.js/Express, Java Spring Boot, Python automation services, PostgreSQL (with Prisma), MySQL, and MongoDB (with Mongoose).',
      },
      {
        q: 'Do you set up automated CI/CD and security checks?',
        a: 'Yes. We configure GitHub Actions test pipelines, npm/dependency vulnerability audits, health probes, and repeatable build scripts.',
      },
    ],
  },
  {
    slug: 'ui-ux-design-services',
    serviceId: 'uiux',
    name: 'UI/UX Design Systems & Product Architecture',
    shortName: 'UI/UX & Design Systems',
    headline: 'UI/UX Design & Design Systems Engineering',
    eyebrow: 'Figma • Design Tokens • WCAG',
    title: 'UI/UX Design Services & Design Systems | Ashivam Technologies',
    description:
      'User-centered UI/UX prototyping, Figma design token systems, editorial typography, and WCAG-accessible responsive component libraries.',
    h1: 'UI/UX Design Systems & Product Ergonomics',
    intro:
      'We pair product design with frontend engineering—creating clear information hierarchy, responsive design tokens, and accessible component libraries that translate cleanly into production code.',
    whatItProvides: [
      'Wireframes, interactive user flows, and Figma design systems mapped directly to CSS tokens.',
      'WCAG-compliant contrast, keyboard navigation, focus states, and accessible modal/drawer controls.',
      'Fluid multi-device layouts tested across mobile (320px+), tablet, laptop, and desktop widths.',
    ],
    problemsAddressed: [
      'Inconsistent UI spacing, overlapping mobile menus, and illegible low-contrast text hurting trust.',
      'Design handoffs that look good in static mockups but break across real content lengths.',
      'High user drop-off during multi-step booking, inquiry, or onboarding workflows.',
    ],
    approach: [
      'Audit existing friction points across mobile and desktop screen sizes.',
      'Establish cohesive typography, spacing, and semantic surface tokens before UI build.',
      'Validate rendered accessibility and zero horizontal overflow across Chromium, Firefox, and WebKit.',
    ],
    technologies: ['Figma', 'CSS Grid', 'Design Tokens', 'WCAG 2.1', 'React'],
    useCases: [
      'Multi-step consultation booking portals and healthcare desk UIs',
      'Dark & light editorial publishing layouts and developer event hubs',
      'Responsive administrative dashboards and employee self-service portals',
    ],
    relatedProjectSlugs: ['tripora-reserve', 'aurelius-law', 'welfare-hospital'],
    faqs: [
      {
        q: 'Do you handle both UI/UX design and production frontend implementation?',
        a: 'Yes. Because our designers and frontend engineers collaborate within one codebase, tokens and interactions ship accurately without handoff drift.',
      },
      {
        q: 'How do you verify responsiveness across devices?',
        a: 'We automate layout, overflow, SVG, and image rendering checks across viewports ranging from 320px mobile screens up to 2560px monitors.',
      },
    ],
  },
];

export const PROJECT_SEO_ITEMS = [
  {
    slug: 'ashi-hack-2027',
    name: 'ASHI HACK 2027',
    title: 'ASHI HACK 2027 Case Study — Hybrid Hackathon Platform | Ashivam Technologies',
    description:
      'Case study: Official Next.js 16, TypeScript, and PostgreSQL event operations platform engineered by Ashivam Technologies for hybrid hackathon registration and track orchestration.',
    previewImage: `${SITE_URL}/assets/projects/ashi-hack-2027/hero.webp`,
    serviceSlug: 'website-development',
  },
  {
    slug: 'aurelius-law',
    name: 'Aurelius & Co.',
    title: 'Aurelius & Co. Case Study — Legal Tech Platform | Ashivam Technologies',
    description:
      'Case study: Legal technology and 4-step consultation scheduling platform built with Next.js 14, TypeScript, and PostgreSQL featuring role-separated client and counsel portals.',
    previewImage: `${SITE_URL}/assets/projects/aurelius-law/hero.webp`,
    serviceSlug: 'erp-software-development',
  },
  {
    slug: 'e-news',
    name: 'E News',
    title: 'E News Case Study — Digital Publishing & Newsroom CMS | Ashivam Technologies',
    description:
      'Case study: High-speed Next.js 15, Prisma, and Neon PostgreSQL digital newsroom platform with TipTap editorial workflows, market dispatches, and 128 automated tests.',
    previewImage: `${SITE_URL}/assets/projects/e-news/hero.webp`,
    serviceSlug: 'website-development',
  },
  {
    slug: 'plated',
    name: 'PLATED',
    title: 'PLATED Case Study — Hospitality Ordering & Live Kitchen Telemetry | Ashivam Technologies',
    description:
      'Case study: Full-stack React, Express, PostgreSQL, and Socket.io culinary ordering platform featuring dietary filtering and 5-stage real-time kitchen fulfillment tracking.',
    previewImage: `${SITE_URL}/assets/projects/plated/hero.webp`,
    serviceSlug: 'backend-api-cloud-development',
  },
  {
    slug: 'tripora-reserve',
    name: 'Tripora Reserve',
    title: 'Tripora Reserve Case Study — Luxury Travel Concierge | Ashivam Technologies',
    description:
      'Case study: Open-source Next.js, TypeScript, Prisma, and PostgreSQL luxury travel concierge and mood-driven itinerary atelier built by Ashivam Technologies.',
    previewImage: `${SITE_URL}/assets/projects/tripora-reserve/hero.webp`,
    serviceSlug: 'ui-ux-design-services',
  },
  {
    slug: 'bhaktigrow-ai',
    name: 'BhaktiGrow AI',
    title: 'BhaktiGrow AI Case Study — Multi-Channel Creator AI SaaS | Ashivam Technologies',
    description:
      'Case study: React 19, TypeScript, Express, and MongoDB AI workflow SaaS studio generating structured multi-platform creator strategies across YouTube, Instagram, and Facebook.',
    previewImage: `${SITE_URL}/assets/projects/bhaktigrow-ai/hero.webp`,
    serviceSlug: 'ai-solutions',
  },
  {
    slug: 'welfare-hospital',
    name: 'Welfare Hospital Portal',
    title: 'Welfare Hospital Agra Case Study — Clinical Portal | Ashivam Technologies',
    description:
      'Case study: Fast Astro 7 and PostgreSQL healthcare outpatient website and appointment status tracker built for Welfare Hospital in Ram Bagh, Agra.',
    previewImage: `${SITE_URL}/assets/projects/welfare-hospital/hero.webp`,
    serviceSlug: 'website-development',
  },
];

export const STATIC_PUBLIC_ROUTES = [
  {
    path: '/',
    title: 'Ashivam Technologies | Software, Web & App Development India',
    description:
      'Ashivam Technologies is a software development company in Agra, India building custom web applications, Android mobile apps, ERP systems, and AI solutions.',
    canonical: `${SITE_URL}/`,
    breadcrumb: [{ name: 'Home', url: `${SITE_URL}/` }],
    pageType: 'WebPage',
    priority: '1.0',
    changefreq: 'weekly',
  },
  {
    path: '/services',
    title: 'Software, Web, App & AI Development Services | Ashivam Technologies',
    description:
      'Explore custom website development, Android Kotlin apps, ERP business systems, AI workflows, backend REST APIs, and UI/UX design engineered in Agra, India.',
    canonical: `${SITE_URL}/services`,
    breadcrumb: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Services', url: `${SITE_URL}/services` },
    ],
    pageType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
  },
  {
    path: '/solutions',
    title: 'Technology Solutions, Tech Stack & Live Products | Ashivam Technologies',
    description:
      'Inspect Ashivam Technologies software capabilities, interactive frontend/backend/mobile tech stack, and verified live platforms across domains.',
    canonical: `${SITE_URL}/solutions`,
    breadcrumb: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Solutions', url: `${SITE_URL}/solutions` },
    ],
    pageType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
  },
  {
    path: '/industries',
    title: 'Industry Software & ERP Solutions | Ashivam Technologies',
    description:
      'Domain software engineered for Education, Enterprise ERP, Organizational Systems, Digital Commerce, Automation, and Mobile Field Operations in India.',
    canonical: `${SITE_URL}/industries`,
    breadcrumb: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Industries', url: `${SITE_URL}/industries` },
    ],
    pageType: 'CollectionPage',
    priority: '0.9',
    changefreq: 'weekly',
  },
  {
    path: '/careers',
    title: 'Software Engineering Careers & Internships | Ashivam Technologies',
    description:
      'Explore software developer, Android Kotlin, backend API, and UI/UX design roles and internships at Ashivam Technologies in Agra, Uttar Pradesh.',
    canonical: `${SITE_URL}/careers`,
    breadcrumb: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Careers', url: `${SITE_URL}/careers` },
    ],
    pageType: 'WebPage',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/contact',
    title: 'Contact Ashivam Technologies | Software Project Consultation',
    description:
      'Discuss custom website development, Android apps, ERP software, or AI integrations directly with Ashivam Technologies in Agra via inquiry form or email.',
    canonical: `${SITE_URL}/contact`,
    breadcrumb: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Contact', url: `${SITE_URL}/contact` },
    ],
    pageType: 'ContactPage',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | Ashivam Technologies',
    description:
      'Official Privacy Policy of Ashivam Technologies explaining how inquiry, candidate, and operational telemetry records are handled securely.',
    canonical: `${SITE_URL}/privacy-policy`,
    breadcrumb: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Privacy Policy', url: `${SITE_URL}/privacy-policy` },
    ],
    pageType: 'WebPage',
    priority: '0.5',
    changefreq: 'monthly',
  },
  {
    path: '/terms-of-service',
    title: 'Terms of Service | Ashivam Technologies',
    description:
      'Terms of Service governing engineering consulting, intellectual property, project delivery, and SLA policies at Ashivam Technologies.',
    canonical: `${SITE_URL}/terms-of-service`,
    breadcrumb: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Terms of Service', url: `${SITE_URL}/terms-of-service` },
    ],
    pageType: 'WebPage',
    priority: '0.5',
    changefreq: 'monthly',
  },
  {
    path: '/security',
    title: 'Enterprise Security Architecture | Ashivam Technologies',
    description:
      'Security standards, transport encryption, database parameterization, RBAC controls, and disclosure practices at Ashivam Technologies.',
    canonical: `${SITE_URL}/security`,
    breadcrumb: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Security', url: `${SITE_URL}/security` },
    ],
    pageType: 'WebPage',
    priority: '0.5',
    changefreq: 'monthly',
  },
];

export function buildServiceSchemaGraph(service) {
  const url = `${SITE_URL}/services/${service.slug}`;
  const graph = [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: service.title,
      description: service.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${url}#service` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/services` },
        { '@type': 'ListItem', position: 3, name: service.shortName, item: url },
      ],
    },
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: service.name,
      serviceType: service.shortName,
      description: service.description,
      url,
      provider: { '@id': `${SITE_URL}/#organization` },
      areaServed: { '@type': 'Country', name: 'India' },
    },
  ];

  if (Array.isArray(service.faqs) && service.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: service.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildProjectSchemaGraph(proj) {
  const url = `${SITE_URL}/projects/${proj.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: proj.title,
        description: proj.description,
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Solutions', item: `${SITE_URL}/solutions` },
          { '@type': 'ListItem', position: 3, name: proj.name, item: url },
        ],
      },
      {
        '@type': 'CreativeWork',
        '@id': `${url}#case-study`,
        name: proj.name,
        description: proj.description,
        url,
        image: proj.previewImage,
        creator: { '@id': `${SITE_URL}/#organization` },
      },
    ],
  };
}

export function buildStaticRouteSchemaGraph(routeMeta) {
  if (!routeMeta || routeMeta.path === '/') {
    return null; // Root already renders Organization + WebSite graph in index.html
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': routeMeta.pageType || 'WebPage',
        '@id': `${routeMeta.canonical}#webpage`,
        url: routeMeta.canonical,
        name: routeMeta.title,
        description: routeMeta.description,
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: (routeMeta.breadcrumb || []).map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: item.url,
        })),
      },
    ],
  };
}

/**
 * Generates full serializable route manifest emitted during build (`dist/seo-manifest.json`)
 * so Express can serve exact route metadata, canonical URLs, X-Robots-Tag headers, and
 * real HTTP 404 responses on unknown paths without needing duplicate files.
 */
export function buildRouteSeoManifest() {
  const exactRoutes = {};

  for (const r of STATIC_PUBLIC_ROUTES) {
    exactRoutes[r.path] = {
      status: 200,
      robots: 'index, follow',
      title: r.title,
      description: r.description,
      canonical: r.canonical,
      ogImage: DEFAULT_OG_IMAGE,
      schema: buildStaticRouteSchemaGraph(r),
    };
  }

  for (const svc of SERVICE_PILLARS) {
    const routePath = `/services/${svc.slug}`;
    exactRoutes[routePath] = {
      status: 200,
      robots: 'index, follow',
      title: svc.title,
      description: svc.description,
      canonical: `${SITE_URL}${routePath}`,
      ogImage: DEFAULT_OG_IMAGE,
      schema: buildServiceSchemaGraph(svc),
    };
  }

  for (const proj of PROJECT_SEO_ITEMS) {
    const routePath = `/projects/${proj.slug}`;
    exactRoutes[routePath] = {
      status: 200,
      robots: 'index, follow',
      title: proj.title,
      description: proj.description,
      canonical: `${SITE_URL}${routePath}`,
      ogImage: proj.previewImage,
      schema: buildProjectSchemaGraph(proj),
    };
  }

  // Known canonicalizing alias routes (HTTP 200 SPA render, canonical points to primary URL)
  const aliasTargets = {
    '/about': '/',
    '/projects': '/',
    '/privacy': '/privacy-policy',
    '/legal': '/privacy-policy',
    '/terms': '/terms-of-service',
    '/sla': '/terms-of-service',
  };
  for (const [aliasPath, targetPath] of Object.entries(aliasTargets)) {
    exactRoutes[aliasPath] = {
      ...exactRoutes[targetPath],
      status: 200,
    };
  }

  return {
    siteUrl: SITE_URL,
    privatePrefixes: PRIVATE_ROUTE_PREFIXES,
    validDynamicPrefixes: ['/industries/', '/solutions/'],
    exactRoutes,
    notFound: {
      status: 404,
      robots: 'noindex, nofollow',
      title: 'Page Not Found (404) | Ashivam Technologies',
      description: 'The requested page does not exist on Ashivam Technologies.',
      canonical: null,
      ogImage: DEFAULT_OG_IMAGE,
      schema: null,
    },
  };
}

export function getSitemapEntries() {
  const entries = STATIC_PUBLIC_ROUTES.map((r) => ({
    loc: r.canonical,
    lastmod: LAST_VERIFIED_MOD_DATE,
    changefreq: r.changefreq,
    priority: r.priority,
  }));

  for (const svc of SERVICE_PILLARS) {
    entries.push({
      loc: `${SITE_URL}/services/${svc.slug}`,
      lastmod: LAST_VERIFIED_MOD_DATE,
      changefreq: 'weekly',
      priority: '0.85',
    });
  }

  for (const proj of PROJECT_SEO_ITEMS) {
    entries.push({
      loc: `${SITE_URL}/projects/${proj.slug}`,
      lastmod: LAST_VERIFIED_MOD_DATE,
      changefreq: 'monthly',
      priority: '0.8',
    });
  }

  return entries;
}
