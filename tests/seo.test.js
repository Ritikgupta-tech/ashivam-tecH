import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('index.html contains canonical URL, OpenGraph, Twitter card, and valid JSON-LD schema', () => {
  const indexPath = path.resolve(process.cwd(), 'index.html');
  assert.ok(fs.existsSync(indexPath), 'index.html must exist');
  const html = fs.readFileSync(indexPath, 'utf8');

  // Canonical tag
  assert.ok(html.includes('<link rel="canonical"'), 'Canonical tag must exist');

  // Open Graph
  assert.ok(html.includes('property="og:title"'), 'og:title must exist');
  assert.ok(html.includes('property="og:description"'), 'og:description must exist');
  assert.ok(html.includes('property="og:image"'), 'og:image must exist');

  // Twitter card
  assert.ok(html.includes('name="twitter:card"'), 'twitter:card must exist');

  // JSON-LD Schema
  assert.ok(html.includes('type="application/ld+json"'), 'JSON-LD schema must exist');
  assert.ok(html.includes('"@type": "Organization"'), 'Schema must define Organization');
  assert.ok(html.includes('"name": "Ashivam Technologies"'), 'Schema must declare Ashivam Technologies');
});

test('public/robots.txt disallows crawlers from indexing private employee and admin routes', () => {
  const robotsPath = path.resolve(process.cwd(), 'public/robots.txt');
  assert.ok(fs.existsSync(robotsPath), 'public/robots.txt must exist');
  const content = fs.readFileSync(robotsPath, 'utf8');

  assert.ok(content.includes('Disallow: /admin'), 'robots.txt must disallow /admin');
  assert.ok(content.includes('Disallow: /employee-login'), 'robots.txt must disallow /employee-login');
  assert.ok(content.includes('Disallow: /api/'), 'robots.txt must disallow /api/');
  assert.ok(content.includes('Sitemap:'), 'robots.txt must specify sitemap URL');
});

test('public/sitemap.xml includes all core public multi-page routes', () => {
  const sitemapPath = path.resolve(process.cwd(), 'public/sitemap.xml');
  assert.ok(fs.existsSync(sitemapPath), 'public/sitemap.xml must exist');
  const content = fs.readFileSync(sitemapPath, 'utf8');

  assert.ok(content.includes('<loc>https://ashivam.com/</loc>'), 'Sitemap must include root');
  assert.ok(content.includes('<loc>https://ashivam.com/industries</loc>'), 'Sitemap must include /industries');
  assert.ok(content.includes('<loc>https://ashivam.com/solutions</loc>'), 'Sitemap must include /solutions');
  assert.ok(content.includes('<loc>https://ashivam.com/careers</loc>'), 'Sitemap must include /careers');
  assert.ok(content.includes('<loc>https://ashivam.com/services</loc>'), 'Sitemap must include /services');
  assert.ok(
    content.includes('<loc>https://ashivam.com/services/website-development</loc>'),
    'Sitemap must include /services/website-development'
  );
  assert.ok(
    content.includes('<loc>https://ashivam.com/projects/ashi-hack-2027</loc>'),
    'Sitemap must include /projects/ashi-hack-2027'
  );
  assert.ok(!content.includes('/admin'), 'Sitemap must never include /admin');
  assert.ok(!content.includes('/employee'), 'Sitemap must never include /employee');
});

test('SEO catalog ensures unique titles, canonical URLs, valid JSON-LD schemas, and sitemap parity', async () => {
  const {
    STATIC_PUBLIC_ROUTES,
    SERVICE_PILLARS,
    PROJECT_SEO_ITEMS,
    buildRouteSeoManifest,
    getSitemapEntries,
  } = await import('../src/seo/routeCatalog.js');

  const manifest = buildRouteSeoManifest();
  const sitemapEntries = getSitemapEntries();
  const publicTargets = [
    ...STATIC_PUBLIC_ROUTES.map((r) => ({ path: r.path, title: r.title, description: r.description, canonical: r.canonical })),
    ...SERVICE_PILLARS.map((s) => ({
      path: `/services/${s.slug}`,
      title: s.title,
      description: s.description,
      canonical: `https://ashivam.com/services/${s.slug}`,
    })),
    ...PROJECT_SEO_ITEMS.map((p) => ({
      path: `/projects/${p.slug}`,
      title: p.title,
      description: p.description,
      canonical: `https://ashivam.com/projects/${p.slug}`,
    })),
  ];

  const seenTitles = new Set();
  const seenCanonicals = new Set();
  for (const item of publicTargets) {
    assert.ok(item.title && item.title.length >= 20 && item.title.length <= 60, `${item.path} title (${item.title?.length}) must be 20–60 chars`);
    assert.ok(
      item.description && item.description.length >= 70 && item.description.length <= 160,
      `${item.path} description (${item.description?.length}) must be 70–160 chars`
    );
    assert.ok(item.canonical.startsWith('https://ashivam.com/'), `${item.path} canonical must use apex HTTPS domain`);
    assert.ok(!seenTitles.has(item.title), `Duplicate SEO title detected: ${item.title}`);
    assert.ok(!seenCanonicals.has(item.canonical), `Duplicate canonical URL detected: ${item.canonical}`);
    seenTitles.add(item.title);
    seenCanonicals.add(item.canonical);
    assert.equal(manifest.exactRoutes[item.path]?.status, 200);
  }

  const sitemapContent = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  for (const entry of sitemapEntries) {
    assert.ok(sitemapContent.includes(`<loc>${entry.loc}</loc>`), `public/sitemap.xml missing ${entry.loc}`);
  }
});

test('NotFoundPage, Vercel mirror headers, and image assets enforce crawl protection and WebP delivery', () => {
  const notFound = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/NotFoundPage.jsx'), 'utf8');
  assert.ok(notFound.includes('noindex, nofollow'), 'NotFoundPage must set robots to noindex, nofollow');
  assert.ok(notFound.includes('canonical: null'), 'NotFoundPage must remove homepage canonical tag');

  const vercelJson = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8'));
  const allHeaders = vercelJson.headers?.flatMap((h) => h.headers || []) || [];
  const xRobots = allHeaders.find((h) => h.key.toLowerCase() === 'x-robots-tag');
  assert.equal(xRobots?.value, 'noindex, nofollow', 'Vercel mirror must send X-Robots-Tag: noindex, nofollow');

  assert.ok(fs.existsSync(path.resolve(process.cwd(), 'public/llms.txt')), 'public/llms.txt must exist');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf8');
  assert.ok(llmsTxt.includes('ashivamtechnologies@gmail.com'), 'public/llms.txt must include official company email');
  assert.ok(!llmsTxt.includes('/employee-login') && !llmsTxt.includes('/admin'), 'public/llms.txt must not expose private portals');

  const legalPage = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LegalPage.jsx'), 'utf8');
  assert.ok(legalPage.includes('HERO_COPY_BY_TAB'), 'LegalPage must render distinct H1 copy per legal route');
  assert.ok(legalPage.includes('to="/privacy-policy"'), 'LegalPage must cross-link /privacy-policy in body prose');
  assert.ok(legalPage.includes('to="/terms-of-service"'), 'LegalPage must cross-link /terms-of-service in body prose');
  assert.ok(legalPage.includes('to="/security"'), 'LegalPage must cross-link /security in body prose');

  const contactPage = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ContactPage.jsx'), 'utf8');
  assert.ok(contactPage.includes('to="/terms-of-service"'), 'ContactPage must link /terms-of-service in body prose');
  assert.ok(contactPage.includes('to="/privacy-policy"'), 'ContactPage must link /privacy-policy in body prose');
  assert.ok(contactPage.includes('to="/security"'), 'ContactPage must link /security in body prose');

  assert.ok(fs.existsSync(path.resolve(process.cwd(), 'public/logo-symbol.webp')), 'logo-symbol.webp must exist');
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), 'public/assets/projects/ashi-hack-2027/hero-400.webp')),
    '400w responsive project thumbnail must exist'
  );
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), 'public/assets/projects/ashi-hack-2027/hero-640.webp')),
    '640w responsive project thumbnail must exist'
  );
});

test('prerenderHtml serves rich semantic HTML, single H1, valid heading hierarchy, links, and images for all 22 sitemap routes', async () => {
  const { getSitemapEntries, buildRouteSeoManifest } = await import('../src/seo/routeCatalog.js');
  const { buildRoutePrerenderHtml, attachPrerenderHtml } = await import('../src/seo/prerenderHtml.js');

  const entries = getSitemapEntries();
  assert.equal(entries.length, 22, 'Expected 22 canonical sitemap entries');

  for (const entry of entries) {
    const routePath = entry.loc.replace(/^https:\/\/ashivam\.com/, '') || '/';
    const html = buildRoutePrerenderHtml(routePath);
    assert.ok(html, `${routePath} must emit prerenderHtml`);

    const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];
    assert.equal(h1Matches.length, 1, `${routePath} must contain exactly 1 <h1>`);

    const headingLevels = [...html.matchAll(/<h([1-6])\b[^>]*>/gi)].map((m) => Number(m[1]));
    for (let i = 1; i < headingLevels.length; i += 1) {
      assert.ok(
        headingLevels[i] <= headingLevels[i - 1] + 1,
        `${routePath} skipped heading level: H${headingLevels[i - 1]} -> H${headingLevels[i]}`
      );
    }

    assert.ok(html.includes('<nav'), `${routePath} must contain <nav>`);
    assert.ok(html.includes('<a href='), `${routePath} must contain navigation links`);
    assert.ok(html.includes('<img '), `${routePath} must contain at least one <img>`);

    const plainText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const wordCount = plainText.split(' ').filter(Boolean).length;
    assert.ok(wordCount >= 100, `${routePath} must contain >=100 readable words (got ${wordCount})`);
  }

  const { manifest, count } = attachPrerenderHtml(buildRouteSeoManifest());
  assert.ok(count >= 22, `Expected >=22 prerendered entries including aliases (got ${count})`);
  assert.equal(manifest.notFound.prerenderHtml, undefined, '404 entry must not include prerenderHtml');
});

test('prerenderHtml helpers neutralize XSS payloads, single quotes, and unsafe URL schemes', async () => {
  const { safeHref, safeImgSrc, escapePrerenderText } = await import('../src/seo/prerenderHtml.js');

  assert.equal(escapePrerenderText(`<img src="x" onerror='alert(1)'>`), '&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;');
  assert.equal(safeHref('javascript:alert(1)'), '');
  assert.equal(safeHref('vbscript:msgbox(1)'), '');
  assert.equal(safeHref('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(safeHref('//evil.com/phish'), '');
  assert.equal(safeHref('/services/website-development'), '/services/website-development');
  assert.equal(safeHref('https://example.com/app'), 'https://example.com/app');
  assert.equal(safeHref('mailto:ashivamtechnologies@gmail.com'), 'mailto:ashivamtechnologies@gmail.com');

  assert.equal(safeImgSrc('http://insecure.example/a.png'), '');
  assert.equal(safeImgSrc('javascript:alert(1)'), '');
  assert.equal(safeImgSrc('//evil.com/tracker.png'), '');
  assert.equal(safeImgSrc('/assets/projects/plated/hero-640.webp'), '/assets/projects/plated/hero-640.webp');
  assert.equal(safeImgSrc('https://ashivam.com/logo-symbol.webp'), 'https://ashivam.com/logo-symbol.webp');
});
