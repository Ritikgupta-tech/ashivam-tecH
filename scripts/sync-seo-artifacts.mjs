import fs from 'node:fs';
import path from 'node:path';
import { buildRouteSeoManifest, getSitemapEntries } from '../src/seo/routeCatalog.js';

const ROOT = process.cwd();
const args = new Set(process.argv.slice(2));
const writeSitemap = args.has('--sitemap') || args.size === 0;
const writeManifest = args.has('--manifest');

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

if (writeSitemap) {
  const entries = getSitemapEntries();
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const item of entries) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(item.loc)}</loc>`);
    if (item.lastmod) lines.push(`    <lastmod>${escapeXml(item.lastmod)}</lastmod>`);
    if (item.changefreq) lines.push(`    <changefreq>${escapeXml(item.changefreq)}</changefreq>`);
    if (item.priority) lines.push(`    <priority>${escapeXml(item.priority)}</priority>`);
    lines.push('  </url>');
  }
  lines.push('</urlset>');

  const sitemapPath = path.join(ROOT, 'public', 'sitemap.xml');
  fs.writeFileSync(sitemapPath, `${lines.join('\n')}\n`, 'utf8');
  console.log(`[SEO Sync] Generated public/sitemap.xml (${entries.length} canonical URLs)`);
}

if (writeManifest) {
  const distDir = path.join(ROOT, 'dist');
  if (fs.existsSync(distDir)) {
    const manifest = buildRouteSeoManifest();
    const manifestPath = path.join(distDir, 'seo-manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    console.log(
      `[SEO Sync] Emitted dist/seo-manifest.json (${Object.keys(manifest.exactRoutes).length} routes)`
    );
  }
}
