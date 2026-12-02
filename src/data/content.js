// ============================================================
// ASHIVAM TECHNOLOGIES — CENTRALIZED CONTENT CONFIGURATION
// Edit this file to update all website content
// ============================================================

export const COMPANY = {
  name: 'Ashivam Technologies',
  tagline: 'Endless Innovation. Limitless Possibilities.',
  description:
    'We are a modern technology company building scalable software, digital products, and innovative experiences that move ideas forward.',
  email: 'ashivamtechnologies@gmail.com',
  phone: '+91 92772 29978',
  location: 'Agra, Uttar Pradesh, India',
  headquarters: 'Agra, Uttar Pradesh, India',
  headquartersShort: 'Agra • Uttar Pradesh • India',
  linkedin: 'https://www.linkedin.com/company/ashivam/',
  github: 'https://github.com/AshivamTechnologies',
  instagram: 'https://instagram.com/ashivamtechnologies',
  founded: '2023',
  copyright: '© 2026 Ashivam Technologies. All rights reserved.',
};

export const STATS = [
  { value: 7, label: 'Verified Live Platforms', iconKey: 'Active Projects' },
  { value: 6, label: 'Core Engineering Domains', iconKey: 'Developers & Contributors' },
  { value: 15, suffix: '+', label: 'Core Stack Technologies', iconKey: 'Technologies Used' },
  { value: null, label: 'Engineering Headquarters', display: 'Agra, IN', iconKey: 'Ideas in Development' },
];

export const SERVICES = [
  {
    id: 'web',
    title: 'Web Platforms & E-Commerce',
    description:
      'High-speed enterprise websites, digital publishing portals, and scalable commerce platforms built with React, Next.js, and modern TypeScript.',
    color: '#e6c55c',
  },
  {
    id: 'mobile',
    title: 'Android & Mobile Engineering',
    description:
      'Native Android and adaptive mobile applications engineered for smooth offline capability, responsive UI, and dependable field performance.',
    color: '#3DDC84',
  },
  {
    id: 'software',
    title: 'ERP & Business Systems',
    description:
      'Custom ERP suites, school management portals, and role-based operations platforms tailored cleanly around real institutional workflows.',
    color: '#60a5fa',
  },
  {
    id: 'uiux',
    title: 'UI/UX & Design Systems',
    description:
      'Editorial typography, responsive multi-device component libraries, and accessible interfaces balancing clarity with modern brand craft.',
    color: '#d4af37',
  },
  {
    id: 'backend',
    title: 'Backend, APIs & Cloud',
    description:
      'Security-hardened REST APIs, relational and document databases, authentication architecture, and automated production deployments.',
    color: '#38bdf8',
  },
  {
    id: 'digital',
    title: 'AI Workflows & Automation',
    description:
      'Intelligent digital products, AI concierge experiences, real-time WebSocket systems, and automated business process integrations.',
    color: '#a78bfa',
  },
];

export const SOLUTIONS = [
  {
    id: 'edtech',
    title: 'Education Technology',
    description: 'Learning platforms, student portals and digital classroom experiences.',
    gradient: 'linear-gradient(135deg, rgba(230, 197, 92, 0.15) 0%, rgba(197, 155, 39, 0.05) 100%)',
  },
  {
    id: 'business',
    title: 'Business Software',
    description: 'Tools and platforms that streamline business workflows and operations.',
    gradient: 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(56, 189, 248, 0.05) 100%)',
  },
  {
    id: 'mgmt',
    title: 'Management Systems',
    description: 'Smart management solutions for organizations and institutions.',
    gradient: 'linear-gradient(135deg, rgba(212, 175, 55, 0.18) 0%, rgba(158, 121, 20, 0.05) 100%)',
  },
  {
    id: 'auto',
    title: 'Automation',
    description: 'Automated workflows and intelligent systems that save time and resources.',
    gradient: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(14, 165, 233, 0.05) 100%)',
  },
  {
    id: 'platform',
    title: 'Digital Platforms',
    description: 'Scalable platforms connecting users, services and data at scale.',
    gradient: 'linear-gradient(135deg, rgba(167, 139, 250, 0.15) 0%, rgba(139, 92, 246, 0.05) 100%)',
  },
  {
    id: 'apps',
    title: 'Innovative Applications',
    description: 'Creative apps and products that challenge the status quo and delight users.',
    gradient: 'linear-gradient(135deg, rgba(230, 197, 92, 0.18) 0%, rgba(56, 189, 248, 0.08) 100%)',
  },
];

export const TECH_LAYERS = [
  {
    id: 'frontend',
    label: 'Frontend Engineering',
    shortLabel: 'Frontend',
    description: 'Modern, high-performance user interfaces and responsive architectures.',
    items: [
      { name: 'React', role: 'UI Framework', category: 'frontend' },
      { name: 'TypeScript', role: 'Type Safety', category: 'frontend' },
      { name: 'JavaScript', role: 'Core Web Engine', category: 'frontend' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend & Cloud',
    shortLabel: 'Backend',
    description: 'Robust server-side services, enterprise microservices and secure APIs.',
    items: [
      { name: 'Java', role: 'Enterprise Core', category: 'backend' },
      { name: 'Spring Boot', role: 'Microservices & APIs', category: 'backend' },
      { name: 'Python', role: 'Services & Automation', category: 'backend' },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile Architecture',
    shortLabel: 'Mobile',
    description: 'Native and adaptive mobile apps engineered for speed and fluid interactions.',
    items: [
      { name: 'Android', role: 'Native Platform', category: 'mobile' },
      { name: 'Kotlin', role: 'Modern Mobile Language', category: 'mobile' },
    ],
  },
  {
    id: 'database',
    label: 'Data & Persistence',
    shortLabel: 'Database',
    description: 'Reliable relational and real-time cloud data storage infrastructures.',
    items: [
      { name: 'MySQL', role: 'Relational Database', category: 'database' },
      { name: 'Firebase', role: 'Real-Time Cloud', category: 'database' },
    ],
  },
  {
    id: 'tools',
    label: 'Tooling & Design',
    shortLabel: 'Tools & Design',
    description: 'Precision interface design, version control, and automated workflows.',
    items: [
      { name: 'Git', role: 'Version Control', category: 'tools' },
      { name: 'Figma', role: 'UI/UX Architecture', category: 'design' },
    ],
  },
];

export const TECH_STACK = [
  { name: 'React', category: 'frontend', layer: 'Frontend' },
  { name: 'TypeScript', category: 'frontend', layer: 'Frontend' },
  { name: 'JavaScript', category: 'frontend', layer: 'Frontend' },
  { name: 'Java', category: 'backend', layer: 'Backend' },
  { name: 'Spring Boot', category: 'backend', layer: 'Backend' },
  { name: 'Python', category: 'backend', layer: 'Backend' },
  { name: 'Android', category: 'mobile', layer: 'Mobile' },
  { name: 'Kotlin', category: 'mobile', layer: 'Mobile' },
  { name: 'MySQL', category: 'database', layer: 'Database' },
  { name: 'Firebase', category: 'database', layer: 'Database' },
  { name: 'Git', category: 'tools', layer: 'Tools' },
  { name: 'Figma', category: 'design', layer: 'Design' },
];

export const PROJECTS = [
  {
    id: 1,
    slug: 'ashi-hack-2027',
    name: 'ASHI HACK 2027',
    tagline: 'National Hybrid Hackathon & Event Operations Suite',
    industry: 'Developer Events & Community',
    productType: 'Company Platform',
    categories: ['Enterprise', 'Web Platforms'],
    category: 'Enterprise',
    status: 'Live',
    featured: true,
    isFlagship: true,
    hostLabel: 'ashi-hack-2027.vercel.app',
    description:
      'Official full-stack event operations platform built by Ashivam Technologies for hybrid hackathon registration, six engineering problem tracks, live IST countdown orchestration, digital passes, and participant portal workflows.',
    problem:
      'Managing multi-track hybrid technical events across physical venues and remote developers requires synchronized schedules, track clarity, accessible command search, and hardened participant authentication.',
    solution:
      'Engineered an end-to-end Next.js 16 and TypeScript platform backed by PostgreSQL, Argon2 password hashing, strict Content Security Policy headers, calendar (.ics) export, and ⌘K navigation.',
    architecture: 'Next.js 16 App Router • TypeScript • PostgreSQL • Argon2 • GSAP • Strict CSP',
    highlights: [
      'Six structured problem tracks across AI/ML, Cybersecurity, and Civic Innovation',
      'Live kickoff telemetry, downloadable .ics scheduling, and digital event pass generation',
      'Hardened HTTP security headers (CSP, HSTS, DENY frame ancestors) & automated CI checks',
    ],
    tags: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
    liveUrl: 'https://ashi-hack-2027.vercel.app/',
    githubUrl: null,
    previewImage: '/assets/projects/ashi-hack-2027/hero.webp',
    workflowImage: '/assets/projects/ashi-hack-2027/workflow.webp',
    mobileImage: '/assets/projects/ashi-hack-2027/mobile.webp',
    previewLabel: 'Event Hub Hero',
    workflowLabel: 'Six Track Directory',
    mobileLabel: 'Mobile Experience',
    previewAlt: 'ASHI HACK 2027 live homepage showing countdown timer, hybrid venue banner, and editorial dark gold interface',
    workflowAlt: 'ASHI HACK 2027 Tracks page showing AI/ML, Cross-Domain Innovation, and Cybersecurity focus areas',
    mobileAlt: 'ASHI HACK 2027 mobile viewport showing responsive header and event registration layout',
  },
  {
    id: 2,
    slug: 'aurelius-law',
    name: 'Aurelius & Co.',
    tagline: 'Legal Technology & Client Matter Management Platform',
    industry: 'Legal Technology',
    productType: 'Demonstration Product',
    categories: ['Enterprise', 'SaaS'],
    category: 'Enterprise',
    status: 'Live',
    featured: true,
    isFlagship: false,
    hostLabel: 'aurelius-law-platform.vercel.app',
    description:
      'Production-grade legal technology demonstration portal combining multi-jurisdictional firm presentation, conflict-checked 4-step consultation scheduling, attorney chambers workspaces, and client matter visibility.',
    problem:
      'Law practices need confidential intake workflows, conflict-aware scheduling across senior partners, and separated portal views for prospective clients, counsel, and firm administrators.',
    solution:
      'Architected a Next.js 14 and TypeScript platform integrated with PostgreSQL persistence, separated /book-consultation, /portal, /attorney, and /admin routes, CSP enforcement, and 33 Vitest regression checks.',
    architecture: 'Next.js 14 App Router • TypeScript • PostgreSQL • Role Workspaces • Vitest',
    highlights: [
      'Four-step consultation intake supporting video, in-person chambers, and phone briefings',
      'Dedicated role views for Client Matter Vault, Counsel Chambers, and Executive Admin',
      'Coordinated international chambers directory across multiple time zones',
    ],
    tags: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
    liveUrl: 'https://aurelius-law-platform.vercel.app',
    githubUrl: null,
    previewImage: '/assets/projects/aurelius-law/hero.webp',
    workflowImage: '/assets/projects/aurelius-law/workflow.webp',
    mobileImage: '/assets/projects/aurelius-law/mobile.webp',
    previewLabel: 'Firm Portal Hero',
    workflowLabel: '4-Step Consultation Engine',
    mobileLabel: 'Mobile Layout',
    previewAlt: 'Aurelius and Co. legal platform desktop homepage with consultation CTA and partner spotlight',
    workflowAlt: 'Aurelius and Co. four-step executive consultation scheduling flow',
    mobileAlt: 'Aurelius and Co. responsive mobile view with clean typography and consultation CTA',
  },
  {
    id: 3,
    slug: 'e-news',
    name: 'E News',
    tagline: 'Digital Publishing Suite & Editorial Newsroom CMS',
    industry: 'Media & Publishing',
    productType: 'Demonstration Product',
    categories: ['Enterprise', 'Web Platforms'],
    category: 'Web Platforms',
    status: 'Live',
    featured: true,
    isFlagship: false,
    hostLabel: 'news-platform-kappa.vercel.app',
    description:
      'High-speed editorial newsroom and multi-category digital journalism platform built on Next.js 15, React 19, Neon PostgreSQL, and Prisma ORM with rich-text authoring and live market dispatches.',
    problem:
      'Modern digital publications require structured editorial curation, multi-section feeds, live market/breaking tickers, and secure staff publishing roles without sacrificing initial render speed.',
    solution:
      'Built a typed Next.js 15 & Prisma publishing architecture using Argon2 credential security, TipTap rich-text workflows, curated cover-story carousels, strict CSP policies, and 128 automated Vitest tests.',
    architecture: 'Next.js 15 • React 19 • TypeScript • Prisma ORM • Neon PostgreSQL • Argon2',
    highlights: [
      'Cover story feature carousel paired with Editor’s Selection & Most Read engagement modules',
      'Live market/global edition status ribbon and instant ⌘K article search',
      'Backed by Neon serverless PostgreSQL, Argon2 password security, and CI regression tests',
    ],
    tags: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
    liveUrl: 'https://news-platform-kappa.vercel.app',
    githubUrl: null,
    previewImage: '/assets/projects/e-news/hero.webp',
    workflowImage: '/assets/projects/e-news/workflow.webp',
    mobileImage: '/assets/projects/e-news/mobile.webp',
    previewLabel: 'Frontpage Edition',
    workflowLabel: 'Global Dispatches Feed',
    mobileLabel: 'Mobile Reader',
    previewAlt: 'E News digital publishing frontpage featuring cover story slider, market ticker, and Editor Selection column',
    workflowAlt: 'E News curated category hubs and filterable Global Dispatches feed',
    mobileAlt: 'E News mobile frontpage layout showing responsive story cards',
  },
  {
    id: 4,
    slug: 'plated',
    name: 'PLATED',
    tagline: 'Haute Cuisine Ordering & Real-Time Kitchen Telemetry',
    industry: 'Hospitality & FoodTech',
    productType: 'Demonstration Product',
    categories: ['SaaS', 'Healthcare & Hospitality'],
    category: 'SaaS',
    status: 'Live',
    featured: true,
    isFlagship: false,
    hostLabel: 'restorent-luxury-dining.vercel.app',
    description:
      'Event-driven culinary platform unifying artisanal menu discovery, dietary filtering, dining salon tasting reservations, and live multi-stage kitchen fulfillment telemetry over Socket.io.',
    problem:
      'Hospitality brands struggle with disconnected table reservation tools, static menus without instant dietary discovery, and zero real-time visibility from kitchen prep to doorstep delivery.',
    solution:
      'Developed a React, Express, Prisma, and PostgreSQL system paired with Socket.io live stage progression, searchable Veg/Non-Veg/Course menu filtering, and 293 automated tests.',
    architecture: 'React • Express • TypeScript • Prisma & PostgreSQL • Socket.io • Vitest',
    highlights: [
      'Interactive 5-stage live kitchen telemetry tracker with WebSocket event propagation',
      'Artisanal menu discovery (/menu) with instant search, Veg/Non-Veg toggles, and category counts',
      'Degustation salon experiences paired with automated CI/CD verification pipelines',
    ],
    tags: ['React', 'JavaScript', 'PostgreSQL', 'WebSockets'],
    liveUrl: 'https://restorent-luxury-dining.vercel.app',
    githubUrl: null,
    previewImage: '/assets/projects/plated/hero.webp',
    workflowImage: '/assets/projects/plated/workflow.webp',
    mobileImage: '/assets/projects/plated/catalog.webp',
    previewLabel: 'Flagship Ordering Portal',
    workflowLabel: 'Degustation & Kitchen Suites',
    mobileLabel: 'Artisanal Menu Catalog',
    previewAlt: 'PLATED haute cuisine web platform homepage featuring Butter Chicken showcase and gourmet CTA buttons',
    workflowAlt: 'PLATED Exclusive Dining Salon presenting multi-course degustation tasting cards',
    mobileAlt: 'PLATED Artisanal Menu catalog showing search bar, dietary filters, and dish cards',
  },
  {
    id: 5,
    slug: 'tripora-reserve',
    name: 'Tripora Reserve',
    tagline: 'Bespoke Expedition Atelier & Luxury Travel Concierge',
    industry: 'Travel & Hospitality',
    productType: 'Open-Source Product',
    categories: ['Web Platforms', 'AI & Data'],
    category: 'Web Platforms',
    status: 'Live',
    featured: true,
    isFlagship: false,
    hostLabel: 'news-main-five.vercel.app',
    description:
      'Luxury itinerary curation and concierge planning platform built with Next.js, TypeScript, Prisma, and PostgreSQL—featuring regional desk telemetry and mood-driven bespoke daily schedules.',
    problem:
      'Mass-market travel booking engines overwhelm discerning travelers with fragmented hotel lists instead of structured day-by-day cultural and aviation planning.',
    solution:
      'Created an open-source Next.js concierge platform featuring live regional climate & desk widgets, interactive aesthetic mood switchers, and curated morning-to-evening itinerary cards.',
    architecture: 'Next.js App Router • TypeScript • Tailwind CSS • Prisma • PostgreSQL',
    highlights: [
      'Live Kyoto & Zurich concierge desk status alongside interactive mood-based atelier scheduling',
      'Curated multi-stop expedition planning with climate and topography context panels',
      'Public open-source AshivamTechnologies codebase with Next.js App Router & Prisma schema',
    ],
    tags: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
    liveUrl: 'https://news-main-five.vercel.app',
    githubUrl: 'https://github.com/AshivamTechnologies/tripora-ai',
    previewImage: '/assets/projects/tripora-reserve/hero.webp',
    workflowImage: '/assets/projects/tripora-reserve/workflow.webp',
    mobileImage: '/assets/projects/tripora-reserve/mobile.webp',
    previewLabel: 'Concierge Hero',
    workflowLabel: 'Experience Atelier Scheduler',
    mobileLabel: 'Mobile Concierge',
    previewAlt: 'Tripora Reserve Kyoto luxury concierge landing screen with climate telemetry card and itinerary search bar',
    workflowAlt: 'Tripora Reserve Bespoke Experience Atelier displaying mood tabs and morning/afternoon day schedule',
    mobileAlt: 'Tripora Reserve mobile responsive view with quick itinerary search and navigation bar',
  },
  {
    id: 6,
    slug: 'bhaktigrow-ai',
    name: 'BhaktiGrow AI',
    tagline: 'Multi-Channel Creator Strategy & Growth Analytics SaaS',
    industry: 'AI Workflows & Creator SaaS',
    productType: 'Open-Source SaaS',
    categories: ['SaaS', 'AI & Data'],
    category: 'AI & Data',
    status: 'Live',
    featured: true,
    isFlagship: false,
    hostLabel: 'frontend-chi-indol-27.vercel.app',
    description:
      'Focused AI workflow and content planning SaaS enabling creators to generate tailored multi-platform publishing frameworks for YouTube, Instagram, and Facebook from one unified studio.',
    problem:
      'Niche creators juggle disconnected spreadsheet calendars and generic prompt boxes instead of channel-specific content formats, script hooks, and weekly production tracking.',
    solution:
      'Built a React 19, TypeScript, Express, and MongoDB application delivering deterministic + AI multi-platform strategy generation, browser-local video inspection, and analytics dashboards tested with 47 Vitest specs.',
    architecture: 'React 19 • TypeScript • Express 4 • MongoDB 8 • Vitest • Tailwind v4',
    highlights: [
      'Multi-platform studios generating YouTube, Instagram, and Facebook strategies simultaneously',
      'Client-side video upload inspection paired with weekly output charts and planning calendar',
      'Backed by REST API architecture, OpenAPI specs, and 47 automated tests',
    ],
    tags: ['React', 'TypeScript', 'MongoDB'],
    liveUrl: 'https://frontend-chi-indol-27.vercel.app',
    githubUrl: 'https://github.com/Ritikgupta-tech/bhaktigrow-ai',
    previewImage: '/assets/projects/bhaktigrow-ai/hero.webp',
    workflowImage: '/assets/projects/bhaktigrow-ai/workflow.webp',
    mobileImage: '/assets/projects/bhaktigrow-ai/mobile.webp',
    previewLabel: 'Creator Growth Dashboard',
    workflowLabel: 'AI Content Studio',
    mobileLabel: 'Mobile Studio View',
    previewAlt: 'BhaktiGrow AI dark mode Creator Dashboard showing summary metrics and dedicated social studio cards',
    workflowAlt: 'BhaktiGrow AI Content Studio showing platform selectors, dialect choices, and local video dropzone',
    mobileAlt: 'BhaktiGrow AI responsive mobile dashboard view',
  },
  {
    id: 7,
    slug: 'welfare-hospital',
    name: 'Welfare Hospital Portal',
    tagline: 'Clinical Outpatient Presence & Appointment Tracker',
    industry: 'Healthcare & Clinical Care',
    productType: 'Client Digital Platform',
    categories: ['Web Platforms', 'Healthcare & Hospitality'],
    category: 'Healthcare & Hospitality',
    status: 'Live',
    featured: false,
    isFlagship: false,
    hostLabel: 'welfare-hospital-website.vercel.app',
    description:
      'Fast Astro 7 and PostgreSQL healthcare platform built for Welfare Hospital (Ram Bagh, Agra) featuring outpatient department clarity, direct physician access, and booking reference status lookup.',
    problem:
      'Local outpatient clinics lose patient trust when clinic timings, physician credentials, and appointment reference statuses require repeated phone follow-ups.',
    solution:
      'Engineered an ultra-fast Astro 7 + Prisma + PostgreSQL clinical portal with instant call/booking CTAs, outpatient consultation status indicators, and a dedicated appointment reference tracker.',
    architecture: 'Astro 7 • TypeScript • Tailwind CSS v4 • Prisma ORM • PostgreSQL',
    highlights: [
      'Reference-code Appointment Desk & live consultation status tracker (/appointments)',
      'Clear supervising physician credentials, consultation hours, and instant tel: patient pathways',
      'Sub-second static/hybrid Astro rendering with CI/CD pipeline validation',
    ],
    tags: ['TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    liveUrl: 'https://welfare-hospital-website.vercel.app/',
    githubUrl: null,
    previewImage: '/assets/projects/welfare-hospital/hero.webp',
    workflowImage: '/assets/projects/welfare-hospital/workflow.webp',
    mobileImage: '/assets/projects/welfare-hospital/mobile.webp',
    previewLabel: 'Clinical Home Portal',
    workflowLabel: 'Appointment Status Tracker',
    mobileLabel: 'Mobile Patient Desk',
    previewAlt: 'Welfare Hospital Agra homepage with physician badge, OPD availability indicator, and booking buttons',
    workflowAlt: 'Welfare Hospital Appointment Desk and booking reference status tracker interface',
    mobileAlt: 'Welfare Hospital mobile patient portal with sticky bottom Call and Book Visit bar',
  },
];

export const WHY_ASHIVAM = [
  {
    title: 'Modern Engineering',
    description:
      'We focus on current technologies and scalable development practices that are built to grow with your product.',
  },
  {
    title: 'Creative Thinking',
    description:
      'We approach every challenge from both a technical and user perspective, finding solutions that truly resonate.',
  },
  {
    title: 'Quality First',
    description:
      'Clean architecture, thoughtful design and maintainable code are non-negotiable principles in everything we build.',
  },
  {
    title: 'Future Ready',
    description:
      'Every solution is designed with tomorrow in mind — scalable, adaptable and ready for what comes next.',
  },
];

// Team roster is managed dynamically through the verified HR & Employee portal.
export const TEAM = [];

export const CAREERS = [
  { role: 'Android Developer', type: 'Internship / Contribution', open: true },
  { role: 'Web Developer (Frontend)', type: 'Internship / Contribution', open: true },
  { role: 'Backend Developer', type: 'Internship / Contribution', open: true },
  { role: 'UI/UX Designer', type: 'Internship / Contribution', open: true },
  { role: 'Frontend Developer (React)', type: 'Internship / Contribution', open: true },
  { role: 'Content & Marketing', type: 'Contribution-Based', open: true },
  { role: 'Project Lead', type: 'Contribution-Based', open: false },
];

export const CULTURE = [
  { title: 'Remote Collaboration', desc: 'Work from wherever you thrive — our team spans cities and time zones.' },
  { title: 'Learning Culture', desc: 'We invest in growth — yours and the team\'s. Always be curious.' },
  { title: 'Open Communication', desc: 'Ideas flow freely. Every voice has value and every perspective matters.' },
  { title: 'Team Ownership', desc: 'Own your work. Take pride in what you build. Collaborate on the rest.' },
  { title: 'Innovation First', desc: 'We experiment, learn from failure, and ship things that make a difference.' },
  { title: 'Flexible Contribution', desc: 'Contribute on your own schedule. We care about outcomes, not hours.' },
];

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Solutions', href: '#solutions' },
  { label: 'Ecosystem', href: '#techstack' },
  { label: 'Projects', href: '#projects' },
  { label: 'Careers', href: '#careers' },
  { label: 'Contact', href: '#contact' },
];
