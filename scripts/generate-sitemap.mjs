// Generates public/sitemap.xml strictly from verified, indexable public routes (Phase 23).
// Excludes /admin*, /api*, /inquiry*, /search, legacy /destination/:slug duplicates,
// /photo-credits, and draft legal policy routes pending owner/legal approval.

import fs from 'node:fs';
import path from 'node:path';
import { SEO_DEFAULTS, SITEMAP_LASTMOD, normalizeCanonicalUrl } from '../src/config/seo.js';
import featuredDestinations from '../src/data/featuredDestinations.js';
import { allPackageRecords } from '../src/data/packages.js';
import { slugify } from '../src/domain/travelSchema.js';

const STATIC_PUBLIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/destinations', changefreq: 'weekly', priority: '0.9' },
  { path: '/explore-india', changefreq: 'weekly', priority: '0.9' },
  { path: '/packages', changefreq: 'weekly', priority: '0.9' },
  { path: '/plan-your-trip', changefreq: 'monthly', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/faqs', changefreq: 'monthly', priority: '0.7' },
];

const seen = new Set();
const entries = [];

function addEntry(routePath, changefreq, priority) {
  const loc = normalizeCanonicalUrl(routePath, SEO_DEFAULTS.siteUrl);
  if (seen.has(loc)) return;
  seen.add(loc);
  entries.push({ loc, lastmod: SITEMAP_LASTMOD, changefreq, priority });
}

for (const item of STATIC_PUBLIC_ROUTES) {
  addEntry(item.path, item.changefreq, item.priority);
}

for (const dest of featuredDestinations) {
  const slug = slugify(dest.name);
  if (slug) addEntry(`/destinations/${encodeURIComponent(slug)}`, 'monthly', '0.8');
}

for (const { raw } of allPackageRecords) {
  if (raw?.slug) addEntry(`/packages/${encodeURIComponent(raw.slug)}`, 'monthly', '0.8');
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const outPath = path.resolve('public/sitemap.xml');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, xml, 'utf8');
console.log(`Generated ${outPath} with ${entries.length} canonical URLs.`);
