import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SEO_DEFAULTS, PAGE_SEO, normalizeCanonicalUrl, getRouteSeo } from '../src/config/seo.js';
import {
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildBreadcrumbSchema,
  buildTouristDestinationSchema,
  buildTouristTripSchema,
  buildFaqPageSchema,
} from '../src/domain/structuredData.js';
import { sanitizeAnalyticsPayload, getAnalyticsConfig, trackEvent, ANALYTICS_EVENTS } from '../src/services/analyticsService.js';
import { ALL_FAQS } from '../src/data/faqs.js';

test('index.html exposes complete static metadata, canonical, OG image on disk, and truthful JSON-LD', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('<link rel="canonical" href="https://safar-hamara-travel.vercel.app/" />'));
  assert.ok(html.includes('property="og:site_name"'));
  assert.ok(html.includes('property="og:url"'));
  assert.ok(html.includes('name="twitter:title"'));
  assert.ok(html.includes('name="twitter:description"'));
  assert.ok(html.includes('name="robots" content="index, follow"'));
  assert.ok(fs.existsSync('public/images/social/og-1200x630.jpg'), '1200x630 OG image missing');

  const match = html.match(/<script type="application\/ld\+json" id="sh-org-jsonld">([\s\S]*?)<\/script>/);
  assert.ok(match, 'Static JSON-LD script missing from index.html');
  const parsed = JSON.parse(match[1]);
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length === 2);
  assert.equal(/aggregateRating|reviewCount|foundingDate|priceCurrency/i.test(match[1]), false, 'Fabricated schema claim found');
});

test('PAGE_SEO has unique titles & descriptions and marks private/draft/search routes noindex', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const [route, meta] of Object.entries(PAGE_SEO)) {
    assert.ok(meta.title && meta.title.length >= 15, `Short/missing title for ${route}`);
    assert.ok(meta.description && meta.description.length >= 30, `Short/missing description for ${route}`);
    assert.equal(titles.has(meta.title), false, `Duplicate title on ${route}: ${meta.title}`);
    assert.equal(descriptions.has(meta.description), false, `Duplicate description on ${route}`);
    titles.add(meta.title);
    descriptions.add(meta.description);
  }

  for (const priv of ['/admin', '/admin/login', '/search', '/inquiry', '/privacy-policy', '/terms-of-service', '/cancellation-policy', '/refund-policy']) {
    assert.ok(PAGE_SEO[priv].robots.includes('noindex'), `${priv} must carry noindex`);
  }
  assert.equal(getRouteSeo('/admin/users').robots, 'noindex, nofollow');
  assert.equal(getRouteSeo('/inquiry/package/gold-experience').robots, 'noindex, follow');
  assert.equal(getRouteSeo('/inquiry/package/gold-experience').canonicalUrl, 'https://safar-hamara-travel.vercel.app/inquiry');

  assert.equal(normalizeCanonicalUrl('/destinations/?region=North&utm_source=x#top'), 'https://safar-hamara-travel.vercel.app/destinations');
  assert.equal(normalizeCanonicalUrl('/'), 'https://safar-hamara-travel.vercel.app/');
});

test('public/sitemap.xml, public/robots.txt, and vercel.json are valid and exclude private/draft URLs', () => {
  const sitemap = fs.readFileSync('public/sitemap.xml', 'utf8');
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 30, `Expected 30 canonical sitemap URLs, got ${locs.length}`);
  assert.equal(new Set(locs).size, locs.length, 'Duplicate URL in sitemap.xml');
  for (const loc of locs) {
    assert.ok(loc.startsWith(SEO_DEFAULTS.siteUrl), `Bad origin in sitemap: ${loc}`);
    assert.equal(/\/admin|\/api\/|\/inquiry|\/search|\/destination\/|privacy-policy|terms-of-service|refund-policy|cancellation-policy/.test(loc), false, `Forbidden URL in sitemap: ${loc}`);
  }
  assert.ok(locs.includes('https://safar-hamara-travel.vercel.app/destinations/jaipur'));
  assert.ok(locs.includes('https://safar-hamara-travel.vercel.app/packages/gold-experience'));

  const robots = fs.readFileSync('public/robots.txt', 'utf8');
  assert.ok(robots.includes('Allow: /'));
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Disallow: /api/'));
  assert.ok(robots.includes('Sitemap: https://safar-hamara-travel.vercel.app/sitemap.xml'));
  assert.equal(/^Disallow: \/$/m.test(robots), false, 'Must never block entire site');

  const vercel = fs.readFileSync('vercel.json', 'utf8');
  assert.ok(vercel.includes('sitemap\\\\.xml') && vercel.includes('robots\\\\.txt'));
});

test('structured data builders produce valid truthful Schema.org graphs', () => {
  const org = buildOrganizationSchema();
  assert.deepEqual(org['@type'], ['Organization', 'TravelAgency']);
  assert.equal(org.aggregateRating, undefined);
  assert.equal(org.sameAs, undefined, 'Must not emit unverified social profiles');

  const site = buildWebSiteSchema();
  assert.equal(site['@type'], 'WebSite');
  assert.ok(site.potentialAction.target.includes('{search_term_string}'));

  const bc = buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Packages', path: '/packages' }]);
  assert.equal(bc.itemListElement.length, 2);

  const dest = buildTouristDestinationSchema({
    name: 'Jaipur',
    slug: 'jaipur',
    description: 'The Pink City of Rajasthan.',
    heroImage: '/images/cities/jaipur-960.jpg',
    coords: { lat: 26.9124, lng: 75.7873 },
    attractions: [{ name: 'Hawa Mahal', desc: 'Historic palace facade.' }],
  });
  assert.equal(dest['@type'], 'TouristDestination');
  assert.equal(dest.geo.latitude, 26.9124);
  assert.equal(dest.containsPlace[0]['@type'], 'TouristAttraction');

  const trip = buildTouristTripSchema({
    name: 'Gold Experience',
    slug: 'gold-experience',
    durationLabel: '7 Days / 6 Nights',
    tripType: 'Heritage Circuit',
    destination: 'Rajasthan',
    image: '/images/packages/gold-experience-960.jpg',
    itinerary: [{ day: 'Day 1', title: 'Jaipur', desc: 'Arrive and explore.' }],
  });
  assert.equal(trip['@type'], 'TouristTrip');
  assert.equal(trip.offers, undefined, 'Must not invent unverified prices or availability');
  assert.equal(trip.aggregateRating, undefined);

  const faqSchema = buildFaqPageSchema(ALL_FAQS.slice(0, 3));
  assert.equal(faqSchema['@type'], 'FAQPage');
  assert.equal(faqSchema.mainEntity.length, 3);
});

test('analyticsService strips PII keys and stays inert without configured measurement ID', () => {
  const sanitized = sanitizeAnalyticsPayload({
    destination: 'Jaipur',
    customerName: 'Secret Name',
    email: 'a@b.com',
    phone: '+91 9876543210',
    noteText: 'call +919876543210',
  });
  assert.deepEqual(sanitized, { destination: 'Jaipur' });

  assert.equal(getAnalyticsConfig({}).enabled, false);
  assert.equal(getAnalyticsConfig({ VITE_GA_MEASUREMENT_ID: 'fake-id' }).enabled, false);
  assert.equal(getAnalyticsConfig({ VITE_GA_MEASUREMENT_ID: 'G-ABCD1234' }).enabled, true);

  const ev = trackEvent(ANALYTICS_EVENTS.INQUIRY_SUBMITTED, { inquiryType: 'package', email: 'leak@test.com' }, { env: {} });
  assert.equal(ev.dispatched, false);
  assert.equal('email' in ev.params, false);
});
