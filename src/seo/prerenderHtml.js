/**
 * ASHIVAM TECHNOLOGIES — SERVER-SIDE INITIAL HTML PRERENDERER
 * Emits authentic, route-specific semantic HTML inside `<div id="root">`
 * for all indexable public routes at build time (`dist/seo-manifest.json`).
 *
 * Uses the exact shared data from `src/data/content.js` and `src/seo/routeCatalog.js`
 * so crawlers and site audits without JS receive complete headings, prose,
 * navigation links, and images immediately — and React replaces `<div id="root">`
 * cleanly on client mount (`createRoot().render()`).
 *
 * Strictly NOT imported by client React components so zero bytes are added to JS bundles.
 */

import {
  COMPANY,
  PROJECTS,
  WHY_ASHIVAM,
  CAREERS,
  CULTURE,
} from '../data/content.js';
import {
  COMPANY_EMAIL,
  SERVICE_PILLARS,
  PROJECT_SEO_ITEMS,
} from './routeCatalog.js';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const safeHref = (rawUrl) => {
  const value = String(rawUrl ?? '').trim();
  if (!value || /[\u0000-\u001F\u007F]/.test(value)) return '';
  if (value.startsWith('/') && !value.startsWith('//')) return esc(value);
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return esc(parsed.toString());
      }
    } catch {
      return '';
    }
  }
  if (/^mailto:[^\s<>"]+$/i.test(value)) return esc(value);
  return '';
};

export const safeImgSrc = (rawUrl) => {
  const value = String(rawUrl ?? '').trim();
  if (!value || /[\u0000-\u001F\u007F]/.test(value)) return '';
  if (value.startsWith('/') && !value.startsWith('//')) return esc(value);
  if (/^https:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      if (parsed.protocol === 'https:') return esc(parsed.toString());
    } catch {
      return '';
    }
  }
  return '';
};

export { esc as escapePrerenderText };

const renderHeader = (activePath = '/') => {
  const navItems = [
    { label: 'Services', path: '/services' },
    { label: 'Industries', path: '/industries' },
    { label: 'Solutions', path: '/solutions' },
    { label: 'Careers', path: '/careers' },
  ];
  const linksHtml = navItems
    .map((item) => {
      const isActive =
        activePath === item.path ||
        (item.path !== '/' && activePath.startsWith(item.path));
      return `<li role="none"><a href="${esc(item.path)}" class="navbar__link${isActive ? ' navbar__link--active' : ''}" role="menuitem"${isActive ? ' aria-current="page"' : ''}><span>${esc(item.label)}</span></a></li>`;
    })
    .join('');

  return `<header class="navbar">
  <div class="navbar__container">
    <a href="/" class="navbar__logo">
      <div class="navbar__logo-mark">
        <img src="/logo-symbol.webp" alt="Ashivam Technologies" class="navbar__logo-img" width="44" height="25" />
      </div>
      <div class="navbar__logo-text">
        <span class="navbar__logo-name">Ashivam</span> <span class="navbar__logo-sub">Technologies</span>
      </div>
    </a>
    <nav class="navbar__nav" aria-label="Primary navigation">
      <ul class="navbar__links" role="menubar">${linksHtml}</ul>
    </nav>
    <div class="navbar__actions">
      <a href="/employee-login" class="navbar__employee-btn" aria-label="Employee Login — Staff &amp; Administrative Gateway"><span>Employee Login</span></a>
    </div>
  </div>
</header>`;
};

const renderFooter = () => `<footer class="ashivam-ssr-footer">
  <div class="container">
    <p><strong>${esc(COMPANY.name)}</strong> — ${esc(COMPANY.tagline)}</p>
    <p>${esc(COMPANY.location)} · <a href="mailto:${esc(COMPANY_EMAIL)}">${esc(COMPANY_EMAIL)}</a></p>
    <nav aria-label="Footer navigation" class="ashivam-ssr-nav">
      <a href="/services">Services</a>
      <a href="/solutions">Solutions &amp; Portfolio</a>
      <a href="/industries">Industries</a>
      <a href="/careers">Careers</a>
      <a href="/contact">Contact</a>
      <a href="/privacy-policy">Privacy Policy</a>
      <a href="/terms-of-service">Terms of Service</a>
      <a href="/security">Security</a>
    </nav>
    <p>${esc(COMPANY.copyright)}</p>
  </div>
</footer>`;

const wrapShell = (mainHtml, activePath = '/') =>
  `<div class="ashivam-ssr-shell app">\n${renderHeader(activePath)}\n<main id="main-content">\n${mainHtml}\n</main>\n${renderFooter()}\n</div>`;

const renderBreadcrumbs = (items) =>
  `<nav aria-label="Breadcrumb" class="ashivam-ssr-crumbs">${items
    .map((item, idx) => {
      const href = item.href ? safeHref(item.href) : '';
      return idx < items.length - 1 && href
        ? `<a href="${href}">${esc(item.label)}</a>`
        : `<span aria-current="page">${esc(item.label)}</span>`;
    })
    .join(' / ')}</nav>`;

const renderHomeMain = () => {
  const servicesList = SERVICE_PILLARS.map(
    (svc) =>
      `<li><h3><a href="/services/${esc(svc.slug)}">${esc(svc.shortName)}</a></h3><p>${esc(svc.description)}</p></li>`
  ).join('\n');

  const projectsList = PROJECTS.map((proj) => {
    const thumb400 = safeImgSrc(proj.previewImage.replace(/hero\.webp$/i, 'hero-400.webp'));
    const thumb640 = safeImgSrc(proj.previewImage.replace(/hero\.webp$/i, 'hero-640.webp'));
    const href = safeHref(`/projects/${proj.slug}`);
    return `<article class="ashivam-ssr-card">
      ${thumb400 && thumb640 && href ? `<a href="${href}"><img src="${thumb400}" srcset="${thumb400} 400w, ${thumb640} 640w" sizes="(max-width: 768px) 320px, 370px" alt="${esc(proj.previewAlt || proj.name)}" width="400" height="250" loading="lazy" decoding="async" /></a>` : ''}
      <h3>${href ? `<a href="${href}">${esc(proj.name)}</a>` : esc(proj.name)}</h3>
      <p>${esc(proj.tagline)} — ${esc(proj.description)}</p>
    </article>`;
  }).join('\n');

  const whyList = WHY_ASHIVAM.map(
    (item) => `<li><strong>${esc(item.title)}:</strong> ${esc(item.description)}</li>`
  ).join('\n');

  const coreValues = ['Innovation', 'Quality First', 'User-Centric', 'Architectural Rigor', 'Scalability', 'Continuous Learning']
    .map((v) => `<span class="about__value-tag">${esc(v)}</span>`)
    .join('\n');

  return `
<section class="hero" id="home" aria-labelledby="hero-heading">
  <div class="hero__bg" aria-hidden="true">
    <div class="hero__orb hero__orb--gold"></div>
    <div class="hero__orb hero__orb--ambient"></div>
    <div class="hero__grid"></div>
    <div class="hero__radial-glow"></div>
  </div>
  <div class="hero__content container">
    <h1 id="hero-heading" class="hero__headline">
      <span class="hero__headline-primary">Endless Innovation.</span>
      <br class="hero__headline-break" />
      <span class="hero__headline-accent gradient-text-gold">Limitless Possibilities.</span>
    </h1>
    <p class="hero__description">We are a modern technology and software engineering company crafting scalable digital products, enterprise architectures, and innovative platforms that move ideas into reality.</p>
    <div class="hero__ctas">
      <a href="/contact" class="btn btn-primary hero__cta-primary"><span>Discuss Your Project</span></a>
      <a href="/solutions" class="btn btn-outline hero__cta-secondary"><span>Explore Solutions</span></a>
    </div>
    <div class="hero__trust">
      <div class="hero__trust-item"><span class="hero__trust-dot" aria-hidden="true"></span><span>Modern Tech Stack</span></div>
      <div class="hero__trust-item"><span class="hero__trust-dot" aria-hidden="true"></span><span>Clean Architecture</span></div>
      <div class="hero__trust-item"><span class="hero__trust-dot" aria-hidden="true"></span><span>Future Ready Engineering</span></div>
    </div>
  </div>
</section>
<div class="ashivam-ssr-content container">
  <section class="about section ashivam-ssr-about">
    <p class="section-label">Our Story</p>
    <h2 class="about__heading">Building Digital Experiences <span class="gradient-text-gold">With Purpose</span></h2>
    <p class="about__desc">Ashivam Technologies is a technology-driven company headquartered in Agra, India, focused on creating useful, scalable and modern digital solutions. We believe that great software is not just about writing code — it is about understanding people, solving real problems, and delivering experiences that truly matter.</p>
    <p class="about__desc">From enterprise web applications to mobile experiences and backend architectures, we approach every project with craftsmanship, architectural rigor, and an uncompromising commitment to user satisfaction.</p>
    <div class="about__values">${coreValues}</div>
  </section>
  <section class="ashivam-ssr-section">
    <h2>Engineering Services</h2>
    <ul class="ashivam-ssr-list">${servicesList}</ul>
  </section>
  <section class="ashivam-ssr-section">
    <h2>Verified Live Platforms &amp; Case Studies</h2>
    <div class="ashivam-ssr-grid">${projectsList}</div>
  </section>
  <section class="ashivam-ssr-section">
    <h2>Why Ashivam Technologies</h2>
    <ul>${whyList}</ul>
    <p>Start a consultation at <a href="/contact">our contact page</a> or email <a href="mailto:${esc(COMPANY_EMAIL)}">${esc(COMPANY_EMAIL)}</a>.</p>
  </section>
</div>`.trim();
};

const renderServicesHubMain = () => {
  const cards = SERVICE_PILLARS.map(
    (svc) => `<article class="ashivam-ssr-card">
      <h2><a href="/services/${esc(svc.slug)}">${esc(svc.name)}</a></h2>
      <p>${esc(svc.intro)}</p>
      <ul>${svc.whatItProvides.slice(0, 2).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      <p>Technologies: ${esc(svc.technologies.join(', '))}</p>
      <p><a href="/services/${esc(svc.slug)}">Explore ${esc(svc.shortName)}</a></p>
    </article>`
  ).join('\n');

  return `
${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Services' }])}
<section>
  <h1>Custom Software, Web, Android &amp; AI Engineering Services</h1>
  <p>Headquartered in Agra, Uttar Pradesh, Ashivam Technologies partners with growing businesses, institutions, and founders across India to design and ship dependable websites, Android apps, ERP portals, backend APIs, and AI-enabled workflows.</p>
  <p><a href="/contact">Start a Project Consultation</a> · <a href="/solutions">View Live Portfolio &amp; Stack</a></p>
</section>
<section class="ashivam-ssr-grid">
  ${cards}
</section>`.trim();
};

const renderServiceDetailMain = (service) => {
  const related = (service.relatedProjectSlugs || [])
    .map((slug) => PROJECTS.find((p) => p.slug === slug))
    .filter(Boolean)
    .map(
      (proj) =>
        `<li><a href="/projects/${esc(proj.slug)}">${esc(proj.name)}</a> — ${esc(proj.tagline)}</li>`
    )
    .join('\n');

  const faqs = (service.faqs || [])
    .map((faq) => `<h3>${esc(faq.q)}</h3><p>${esc(faq.a)}</p>`)
    .join('\n');

  const otherServices = SERVICE_PILLARS.filter((s) => s.slug !== service.slug)
    .map((s) => `<li><a href="/services/${esc(s.slug)}">${esc(s.shortName)}</a></li>`)
    .join('\n');

  return `
${renderBreadcrumbs([
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/services' },
    { label: service.shortName },
  ])}
<section>
  <p>${esc(service.eyebrow)}</p>
  <h1>${esc(service.h1)}</h1>
  <p>${esc(service.intro)}</p>
  <p><a href="/contact">Discuss Your Project</a> · <a href="/solutions">Inspect All Live Products</a></p>
</section>
<section>
  <h2>What We Deliver</h2>
  <ul>${service.whatItProvides.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
  <h2>Business Problems Addressed</h2>
  <ul>${service.problemsAddressed.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
</section>
<section>
  <h2>Engineering Approach</h2>
  <ul>${service.approach.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
  <h2>Technologies &amp; Use Cases</h2>
  <p>Core stack: ${esc(service.technologies.join(', '))}</p>
  <ul>${service.useCases.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
</section>
${faqs ? `<section><h2>Frequently Asked Questions</h2>\n${faqs}</section>` : ''}
${related ? `<section><h2>Related Verified Case Studies</h2><ul>${related}</ul></section>` : ''}
<section>
  <h2>Other Engineering Services</h2>
  <ul>${otherServices}</ul>
</section>`.trim();
};

const renderSolutionsMain = () => {
  const capabilities = [
    {
      title: 'Modern Web Application Engineering',
      summary: 'High-performance digital interfaces engineered with React, fluid state synchronization, and strict WCAG accessibility.',
    },
    {
      title: 'Custom Enterprise Software Development',
      summary: 'Bespoke operational systems designed around your proprietary business logic without legacy technical debt.',
    },
    {
      title: 'Mobile Architecture & App Development',
      summary: 'Native Android and mobile experiences with zero-lag interactions, offline caching, and biometric authentication.',
    },
    {
      title: 'Backend Systems & API Architecture',
      summary: 'Hardened RESTful APIs and distributed server architectures with token authentication and rate limiting.',
    },
    {
      title: 'UI/UX Architecture & Product Design',
      summary: 'Design-token-driven interfaces and user flows that maximize conversion and reduce operational onboarding.',
    },
    {
      title: 'Data Architecture & Storage Security',
      summary: 'Document and relational schemas optimized for sub-millisecond execution and private data custody.',
    },
  ];

  const capHtml = capabilities
    .map((c) => `<li><h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p></li>`)
    .join('\n');

  const projHtml = PROJECTS.map((proj) => {
    const thumb400 = safeImgSrc(proj.previewImage.replace(/hero\.webp$/i, 'hero-400.webp'));
    const thumb640 = safeImgSrc(proj.previewImage.replace(/hero\.webp$/i, 'hero-640.webp'));
    const href = safeHref(`/projects/${proj.slug}`);
    return `<article class="ashivam-ssr-card">
      ${thumb400 && thumb640 && href ? `<a href="${href}"><img src="${thumb400}" srcset="${thumb400} 400w, ${thumb640} 640w" sizes="(max-width: 768px) 320px, 370px" alt="${esc(proj.previewAlt || proj.name)}" width="400" height="250" loading="lazy" decoding="async" /></a>` : ''}
      <h3>${href ? `<a href="${href}">${esc(proj.name)}</a>` : esc(proj.name)}</h3>
      <p>${esc(proj.tagline)} — ${esc(proj.description)}</p>
      <p>Stack: ${esc(proj.tags.join(', '))}</p>
    </article>`;
  }).join('\n');

  return `
${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Solutions' }])}
<section>
  <h1>Technology Solutions &amp; Verified Live Platforms</h1>
  <p>Inspect Ashivam Technologies software capabilities, interactive frontend, backend, and mobile technology stack, and verified live platforms deployed across multiple domains.</p>
</section>
<section>
  <h2>Engineering Capabilities</h2>
  <ul>${capHtml}</ul>
</section>
<section>
  <h2>Live Products &amp; Case Studies</h2>
  <div class="ashivam-ssr-grid">${projHtml}</div>
</section>`.trim();
};

const renderProjectDetailMain = (proj, seoMeta) => {
  const relatedService = SERVICE_PILLARS.find((s) => s.slug === seoMeta.serviceSlug);
  const liveHref = safeHref(proj.liveUrl);
  const githubHref = safeHref(proj.githubUrl);
  const heroSrc = safeImgSrc(proj.previewImage);
  return `
${renderBreadcrumbs([
    { label: 'Home', href: '/' },
    { label: 'Solutions', href: '/solutions' },
    { label: proj.name },
  ])}
<section>
  <p>${esc(proj.industry)} · ${esc(proj.productType)}</p>
  <h1>${esc(proj.name)}: ${esc(proj.tagline)}</h1>
  <p>${esc(proj.description)}</p>
  <p>
    ${liveHref ? `<a href="${liveHref}" rel="noopener noreferrer">Visit Live ${esc(proj.name)}</a> · ` : ''}
    ${githubHref ? `<a href="${githubHref}" rel="noopener noreferrer">Inspect Open-Source Code</a> · ` : ''}
    <a href="/contact">Build a Similar Platform</a>
  </p>
</section>
<section>
  <h2>Verified Product Preview</h2>
  ${heroSrc ? `<img src="${heroSrc}" alt="${esc(proj.previewAlt || proj.name)}" width="1280" height="720" loading="eager" decoding="async" />` : ''}
</section>
<section>
  <h2>Problem &amp; Engineering Solution</h2>
  <h3>Challenge</h3>
  <p>${esc(proj.problem)}</p>
  <h3>Solution</h3>
  <p>${esc(proj.solution)}</p>
  <h3>Architecture</h3>
  <p>${esc(proj.architecture)}</p>
  <h3>Key Highlights</h3>
  <ul>${proj.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
  ${relatedService ? `<p>Related service: <a href="/services/${esc(relatedService.slug)}">${esc(relatedService.name)}</a></p>` : ''}
</section>`.trim();
};

const renderIndustriesMain = () => {
  const sectors = [
    {
      name: 'Education & Academic Technology',
      summary: 'Comprehensive platforms for universities and training providers, uniting attendance engines with student portals.',
      caps: ['Digital student portals & academic hubs', 'Automated attendance & reporting engines', 'Secure exam workflows & grade management', 'Real-time communication & alert channels'],
    },
    {
      name: 'Enterprise & Business Operations',
      summary: 'Bespoke ERP systems that eliminate operational friction and unify inventory, invoicing, and team allocations.',
      caps: ['Custom ERP & inventory lifecycle platforms', 'Automated billing & ledger pipelines', 'Role-governed task assignment workflows', 'Executive dashboard metrics & analytics'],
    },
    {
      name: 'Management & Organizational Systems',
      summary: 'Secure enterprise platforms guaranteeing role-based access, policy acknowledgments, and audit-ready records.',
      caps: ['Employee lifecycle & records systems', 'Private employee document verification vaults', 'HR policy publishing & acknowledgments', 'Role-based access control (RBAC) & audits'],
    },
    {
      name: 'Digital Platforms & Modern Commerce',
      summary: 'Sub-second consumer web applications built with React, responsive state management, and optimized conversion paths.',
      caps: ['High-speed, SEO-engineered web applications', 'Responsive design across mobile and desktop', 'Secure payment gateways & transaction flows', 'Real-time state synchronization engines'],
    },
    {
      name: 'Smart Operations & Process Automation',
      summary: 'Background job processors, webhook pipelines, and automated bridges connecting disparate tools into one flow.',
      caps: ['Scheduled background jobs & batch workers', 'Automated email notifications & event hooks', 'API gateway bridges & integrations', 'Telemetry logging & system health probes'],
    },
    {
      name: 'Mobile Engineering & Field Operations',
      summary: 'Native Android and hybrid applications with 60fps responsiveness, offline sync, and field-ready ergonomics.',
      caps: ['Native Android applications in Kotlin', 'Local-first SQLite & encrypted cache persistence', 'Background geolocation & sync workflows', 'Biometric authentication & secure storage'],
    },
  ];

  const cards = sectors
    .map(
      (s) => `<article class="ashivam-ssr-card">
        <h2>${esc(s.name)}</h2>
        <p>${esc(s.summary)}</p>
        <ul>${s.caps.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <p><a href="/contact">Inquire for this industry</a></p>
      </article>`
    )
    .join('\n');

  return `
${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Industries' }])}
<section>
  <h1>Technology Built Around Your Industry</h1>
  <p>Purpose-engineered software tailored to verified operational workflows, security demands, and domain-specific scale across Education, Enterprise ERP, Management Systems, Digital Commerce, Automation, and Mobile Field Operations.</p>
</section>
<section class="ashivam-ssr-grid">
  ${cards}
</section>`.trim();
};

const renderCareersMain = () => {
  const openRoles = CAREERS.filter((r) => r.open)
    .map((r) => `<li><strong>${esc(r.role)}</strong> — ${esc(r.type)}</li>`)
    .join('\n');
  const culture = CULTURE.map((c) => `<li><strong>${esc(c.title)}:</strong> ${esc(c.desc)}</li>`).join('\n');

  return `
${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Careers' }])}
<section>
  <h1>Build Systems That Matter</h1>
  <p>Ashivam Technologies is assembling a software engineering culture in Agra, India. We welcome ambitious developers, systems architects, and creative designers ready to take direct ownership of real-world production software.</p>
  <p>Agra, UP / Hybrid &amp; Remote · Full-Time &amp; Contribution Tracks · Production Software Ownership</p>
</section>
<section>
  <h2>Open Roles &amp; Internships</h2>
  <ul>${openRoles}</ul>
  <p>Interested candidates can apply through the interactive careers portal or write to <a href="mailto:${esc(COMPANY_EMAIL)}">${esc(COMPANY_EMAIL)}</a>.</p>
</section>
<section>
  <h2>Workplace Culture</h2>
  <ul>${culture}</ul>
</section>`.trim();
};

const renderContactMain = () => {
  const serviceLinks = SERVICE_PILLARS.map(
    (s) => `<li><a href="/services/${esc(s.slug)}">${esc(s.shortName)}</a></li>`
  ).join('\n');

  return `
${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Contact' }])}
<section>
  <h1>Have a Complex Idea? Let&apos;s Engineer It</h1>
  <p>Share your product goals, architecture requirements, or legacy modernization scope. Our engineering team responds directly via <a href="mailto:${esc(COMPANY_EMAIL)}">${esc(COMPANY_EMAIL)}</a>.</p>
  <p><a href="/solutions">Inspect Verified Portfolio</a> · <a href="/industries">Browse Industry Domains</a></p>
</section>
<section>
  <h2>What Happens After You Submit an Inquiry</h2>
  <p>Every consultation request submitted from this page or sent directly to ${esc(COMPANY_EMAIL)} goes straight to our engineering team in Agra, India for technical feasibility review.</p>
  <h3>1. Scope &amp; Architecture Review</h3>
  <p>We evaluate your goals, target users (web, Android Kotlin mobile, custom ERP, or AI workflows), existing integrations, and deployment constraints so we can recommend practical technologies and realistic delivery milestones.</p>
  <h3>2. Helpful Details to Include</h3>
  <p>Share your primary business workflow, expected user roles (admin, staff, customers), existing systems or databases that need integration, and preferred launch timeframe.</p>
  <h3>3. Clear Ownership &amp; Support</h3>
  <p>All bespoke client codebases, database schemas, and documentation are delivered with 100% client IP ownership upon agreed milestones under our <a href="/terms-of-service">Terms of Service</a>, backed by automated testing, our <a href="/security">Security Architecture</a>, and strict data handling defined in our <a href="/privacy-policy">Privacy Policy</a>.</p>
</section>
<section>
  <h2>Core Engineering Services</h2>
  <ul>${serviceLinks}</ul>
</section>`.trim();
};

const renderPrivacyMain = () => `
${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }])}
<section>
  <h1>Privacy Policy &amp; Data Custody</h1>
  <p>How Ashivam Technologies handles contact inquiries, recruitment submissions, zero-sale data commitments, and statutory user privacy rights.</p>
</section>
<section>
  <h2>Ashivam Technologies Privacy Policy</h2>
  <p>Ashivam Technologies is committed to respecting and protecting the privacy, confidentiality, and data sovereignty of our clients, website visitors, job applicants, and enterprise partners.</p>
  <h3>1. Data We Collect</h3>
  <ul>
    <li><strong>Direct Inquiries:</strong> Full name, corporate email address, contact phone/WhatsApp number, organization name, and technical project briefs submitted via our contact portal.</li>
    <li><strong>Career Submissions:</strong> Resumes, employment history, portfolios, and professional references provided through our recruitment gateway.</li>
    <li><strong>Technical Observability:</strong> Anonymized interaction telemetry, device classifications, and standard HTTP server logs used to diagnose infrastructure performance.</li>
  </ul>
  <h3>2. Absolute Zero-Sale Data Commitment</h3>
  <p>We never sell, rent, monetize, or broker personal or corporate information to third-party advertisers, data aggregators, or unauthorized third parties.</p>
  <h3>3. Data Custody &amp; Storage</h3>
  <p>All submissions are transmitted over encrypted TLS channels and stored in managed database clusters with network firewall isolation, authentication protection, and role-based access control. Review our <a href="/security">Enterprise Security Architecture</a> and <a href="/terms-of-service">Terms of Service</a>.</p>
  <h3>4. Your Privacy Rights</h3>
  <p>You may request access, rectification, permanent erasure, or withdrawal of processing consent for your personal records at any time.</p>
  <h3>5. Privacy Inquiries &amp; Contact</h3>
  <p>Contact our privacy team at <a href="mailto:${esc(COMPANY_EMAIL)}">${esc(COMPANY_EMAIL)}</a>. Ashivam Technologies, Agra, Uttar Pradesh, India.</p>
</section>`.trim();

const renderTermsMain = () => `
${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Terms of Service' }])}
<section>
  <h1>Terms of Service &amp; Client IP Ownership</h1>
  <p>Commercial delivery standards, 100% client intellectual property ownership, mutual confidentiality, and warranty commitments.</p>
</section>
<section>
  <h2>Terms of Service &amp; Engineering Governance</h2>
  <h3>1. Professional Engineering Engagements</h3>
  <p>All custom software engineering, API development, mobile applications, and enterprise architecture contracts are governed by an executed Master Services Agreement (MSA) and project-specific Statements of Work (SOW).</p>
  <h3>2. 100% Client Intellectual Property Ownership</h3>
  <p>Upon full settlement of milestone invoices specified in the applicable Statement of Work, all custom code, repository commits, database schemas, and proprietary architectural documentation created for the client are 100% the sole property of the client.</p>
  <h3>3. Non-Disclosure &amp; Confidentiality</h3>
  <p>Ashivam operates under strict mutual confidentiality protocols covering client project briefs, architectural schematics, proprietary logic, and trade secrets.</p>
  <h3>4. Quality &amp; Warranty Commitments</h3>
  <p>Software deliverables undergo multi-stage automated regression testing, security auditing, and code reviews with dedicated post-release warranty support.</p>
  <h3>5. Governing Law &amp; Dispute Resolution</h3>
  <p>These terms are construed in accordance with the laws of India under the exclusive jurisdiction of competent courts in Agra, Uttar Pradesh. See our <a href="/privacy-policy">Privacy Policy</a> and <a href="/security">Enterprise Security Architecture</a>.</p>
</section>`.trim();

const renderSecurityMain = () => `
${renderBreadcrumbs([{ label: 'Home', href: '/' }, { label: 'Security' }])}
<section>
  <h1>Enterprise Security &amp; Application Hardening</h1>
  <p>Defense-in-depth engineering covering parameterized database access, RBAC, TLS transport encryption, CI audits, and vulnerability disclosure.</p>
</section>
<section>
  <h2>Enterprise Security Standards &amp; Architecture</h2>
  <h3>1. Application &amp; API Hardening</h3>
  <ul>
    <li><strong>Parameterized Inputs:</strong> Strict payload validation, sanitization, and parameterized database queries to prevent SQL/NoSQL injection.</li>
    <li><strong>Cryptographic Session Tokens:</strong> Signed JWT sessions with secure HTTP-only cookies and expiry.</li>
    <li><strong>Automated Rate Limiting:</strong> Multi-tiered limiters guarding against brute-force and abusive requests.</li>
    <li><strong>Honeypot Bot Defense:</strong> Public inquiry portals validate origin and filter automated spam.</li>
  </ul>
  <h3>2. Encryption in Transit &amp; Cloud Infrastructure</h3>
  <p>Production traffic is served over encrypted TLS channels with hardened security headers. See our <a href="/privacy-policy">Privacy Policy</a> and <a href="/terms-of-service">Terms of Service</a>.</p>
  <h3>3. Continuous Automated Testing &amp; Auditing</h3>
  <p>CI/CD pipelines run dependency vulnerability audits and regression suites prior to merging into production branches.</p>
  <h3>4. Vulnerability Disclosure Program</h3>
  <p>Report suspected security vulnerabilities directly to <a href="mailto:${esc(COMPANY_EMAIL)}">${esc(COMPANY_EMAIL)}</a>. Reports are acknowledged within 24 business hours.</p>
</section>`.trim();

const wrapSubpage = (innerHtml, routePath) =>
  wrapShell(`<div class="ashivam-ssr-subpage container">\n${innerHtml}\n</div>`, routePath);

export function buildRoutePrerenderHtml(routePath) {
  switch (routePath) {
    case '/':
      return wrapShell(renderHomeMain(), '/');
    case '/services':
      return wrapSubpage(renderServicesHubMain(), '/services');
    case '/solutions':
      return wrapSubpage(renderSolutionsMain(), '/solutions');
    case '/industries':
      return wrapSubpage(renderIndustriesMain(), '/industries');
    case '/careers':
      return wrapSubpage(renderCareersMain(), '/careers');
    case '/contact':
      return wrapSubpage(renderContactMain(), '/contact');
    case '/privacy-policy':
      return wrapSubpage(renderPrivacyMain(), '/privacy-policy');
    case '/terms-of-service':
      return wrapSubpage(renderTermsMain(), '/terms-of-service');
    case '/security':
      return wrapSubpage(renderSecurityMain(), '/security');
    default:
      break;
  }

  if (routePath.startsWith('/services/')) {
    const slug = routePath.slice('/services/'.length);
    const service = SERVICE_PILLARS.find((s) => s.slug === slug);
    if (service) {
      return wrapSubpage(renderServiceDetailMain(service), '/services');
    }
  }

  if (routePath.startsWith('/projects/')) {
    const slug = routePath.slice('/projects/'.length);
    const proj = PROJECTS.find((p) => p.slug === slug);
    const seoMeta = PROJECT_SEO_ITEMS.find((p) => p.slug === slug);
    if (proj && seoMeta) {
      return wrapSubpage(renderProjectDetailMain(proj, seoMeta), '/solutions');
    }
  }

  return null;
}

export function attachPrerenderHtml(manifest) {
  if (!manifest?.exactRoutes) return manifest;
  let count = 0;
  for (const [routePath, entry] of Object.entries(manifest.exactRoutes)) {
    if (entry?.robots !== 'index, follow') continue;
    const html =
      buildRoutePrerenderHtml(routePath) ||
      (entry.canonical
        ? buildRoutePrerenderHtml(entry.canonical.replace(/^https:\/\/ashivam\.com/, '') || '/')
        : null);
    if (html) {
      entry.prerenderHtml = html;
      count += 1;
    }
  }
  return { manifest, count };
}
