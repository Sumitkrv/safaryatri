import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  LOGO_MARK_SRC,
  PRIMARY_NAV,
  DESTINATION_REGIONS,
  POPULAR_STATE_LINKS,
  PACKAGE_TIER_LINKS,
  PACKAGE_THEME_LINKS,
  getPlanTripHref,
  getNavActiveId,
  getFooterSections,
} from '../src/config/navigation.js';
import { travelCatalog } from '../src/data/travelCatalog.js';
import { resolveInquiry } from '../src/data/inquiryContext.js';
import { filterAndSortDestinations } from '../src/domain/destinationFilters.js';
import featuredDestinations from '../src/data/featuredDestinations.js';

const LIVE_PATHS = new Set([
  '/',
  '/destinations',
  '/explore-india',
  '/plan-your-trip',
  '/packages',
  '/about',
  '/contact',
  '/faqs',
  '/photo-credits',
  '/privacy-policy',
  '/terms-of-service',
  '/booking-policy',
  '/cancellation-policy',
  '/refund-policy',
  '/cookie-policy',
  '/search',
]);

test('optimized logo mark exists and stays lightweight', () => {
  const diskPath = `public${LOGO_MARK_SRC}`;
  assert.ok(fs.existsSync(diskPath), `${diskPath} missing`);
  const size = fs.statSync(diskPath).size;
  assert.ok(size > 1000 && size < 30000, `Unexpected logo mark size: ${size} bytes`);
});

test('every navigation and footer link resolves to a real live route and valid catalog item', () => {
  for (const item of PRIMARY_NAV) {
    assert.ok(LIVE_PATHS.has(item.path), `Unmounted nav path: ${item.path}`);
  }

  for (const r of DESTINATION_REGIONS) {
    const url = new URL(r.to, 'https://example.test');
    assert.equal(url.pathname, '/destinations');
    const region = url.searchParams.get('region');
    const matches = filterAndSortDestinations(featuredDestinations, { region });
    assert.ok(matches.length >= 1, `Region link ${region} returned 0 results`);
  }

  for (const s of POPULAR_STATE_LINKS) {
    const url = new URL(s.to, 'https://example.test');
    assert.equal(url.pathname, '/explore-india');
    assert.ok(travelCatalog.statesByName.has(url.searchParams.get('state')), s.label);
  }

  for (const pkg of PACKAGE_TIER_LINKS) {
    const url = new URL(pkg.to, 'https://example.test');
    assert.ok(url.pathname.startsWith('/packages/'), `Expected /packages/:slug link, got ${pkg.to}`);
    const slug = url.pathname.replace('/packages/', '');
    assert.ok(travelCatalog.packagesBySlug.has(slug), `Unknown package slug in nav: ${slug}`);
  }

  for (const theme of PACKAGE_THEME_LINKS) {
    const url = new URL(theme.to, 'https://example.test');
    assert.equal(url.pathname, '/contact');
    const resolved = resolveInquiry(url.search);
    assert.equal(resolved.type, 'custom');
    assert.ok(resolved.theme);
  }

  for (const section of getFooterSections()) {
    for (const link of section.links || []) {
      assert.ok(!link.to.startsWith('#'), `Dummy hash link found: ${link.label}`);
      const url = new URL(link.to, 'https://example.test');
      assert.ok(LIVE_PATHS.has(url.pathname), `Unmounted footer path: ${url.pathname}`);
    }
  }
});

test('getPlanTripHref preserves valid city context and falls back cleanly', () => {
  assert.equal(getPlanTripHref('/destination/jaipur'), '/plan-your-trip?city=jaipur');
  assert.equal(getPlanTripHref('/destination/does-not-exist'), '/plan-your-trip');
  assert.equal(getPlanTripHref('/destinations/goa'), '/plan-your-trip?destination=goa');
  assert.equal(getPlanTripHref('/packages/silver-getaway'), '/plan-your-trip?package=silver-getaway');
  assert.equal(getPlanTripHref('/packages/unknown-pkg'), '/plan-your-trip');
  assert.equal(getPlanTripHref('/'), '/plan-your-trip');
  assert.equal(getPlanTripHref('/packages'), '/plan-your-trip');
});

test('getNavActiveId accurately highlights primary and nested routes', () => {
  assert.equal(getNavActiveId('/'), 'home');
  assert.equal(getNavActiveId('/destinations'), 'destinations');
  assert.equal(getNavActiveId('/destination/jaipur'), 'destinations');
  assert.equal(getNavActiveId('/search'), 'destinations');
  assert.equal(getNavActiveId('/explore-india'), 'explore');
  assert.equal(getNavActiveId('/packages'), 'packages');
  assert.equal(getNavActiveId('/packages/goa-beach-escape'), 'packages');
  assert.equal(getNavActiveId('/contact'), 'contact');
  assert.equal(getNavActiveId('/unknown-route'), null);
});

test('Navbar, Footer, WhatsAppFloat, and App preserve brand tokens, honesty, and a11y hooks', () => {
  const navbar = fs.readFileSync('src/components/Navbar.jsx', 'utf8');
  const footer = fs.readFileSync('src/components/Footer.jsx', 'utf8');
  const wa = fs.readFileSync('src/components/WhatsAppFloat.jsx', 'utf8');
  const app = fs.readFileSync('src/App.jsx', 'utf8');

  for (const [name, src] of [['Navbar', navbar], ['Footer', footer], ['WhatsAppFloat', wa]]) {
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|\bInter\b/i.test(src), false, `Legacy style in ${name}`);
    assert.equal(src.includes('href="#"'), false, `Placeholder # link in ${name}`);
  }
  assert.ok(navbar.includes('<header'));
  assert.ok(navbar.includes('aria-current'));
  assert.ok(navbar.includes('aria-expanded'));
  assert.ok(navbar.includes('aria-controls="mobile-menu-panel"'));
  assert.ok(navbar.includes('Plan My Trip'));
  assert.equal(footer.includes('4.9★'), false, 'Unverified rating must not appear in Footer');
  assert.equal(footer.includes('10,000+'), false, 'Unverified traveler count must not appear in Footer');
  assert.ok(footer.includes('Your next journey starts here.'));
  assert.ok(app.includes('skip-link'));
  assert.ok(app.includes('id="main-content"'));
  assert.ok(wa.includes('ROUTES.CONTACT'));
});
