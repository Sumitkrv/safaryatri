import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  COVERAGE_ITEMS,
  INDIA_REGIONS,
  ISLAND_HIGHLIGHT,
  HOME_PACKAGES,
  TRAVEL_EXPERIENCES,
  PLANNING_STEPS,
  WHY_US_PILLARS,
  GALLERY_ITEMS,
  HOME_FAQS,
} from '../src/data/homeContent.js';
import { travelCatalog, getCatalogStats } from '../src/data/travelCatalog.js';
import { resolveInquiry } from '../src/data/inquiryContext.js';
import { filterAndSortDestinations } from '../src/domain/destinationFilters.js';
import featuredDestinations from '../src/data/featuredDestinations.js';

const LIVE_PATHS = new Set(['/', '/destinations', '/explore-india', '/packages', '/contact', '/search']);

test('homepage content files eliminate legacy cyan/sky/Outfit/Inter and fake claims', () => {
  const files = [
    'src/components/Hero.jsx',
    'src/pages/Home.jsx',
    'src/data/homeContent.js',
    'src/components/home/CoverageStrip.jsx',
    'src/components/home/GalleryLightbox.jsx',
    'src/components/home/HomeCtaBand.jsx',
  ];

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(
      /#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|\bInter\b/i.test(src),
      false,
      `Legacy styling token found in ${file}`
    );
    assert.equal(src.includes('href="#"'), false, `Dummy # link in ${file}`);
    assert.equal(/PartnerLogos|Emirates|Qatar Airways|Priya Sharma|Arjun Mehta|Sneha Patel|Vikram Singh|mixkit/i.test(src), false, `Unverified trust/testimonial artifact in ${file}`);
  }
});

test('Hero exposes a single semantic H1, accessible autocomplete search, and brand tokens', () => {
  const hero = fs.readFileSync('src/components/Hero.jsx', 'utf8');
  const h1Count = (hero.match(/<h1[\s>]/g) || []).length;
  assert.equal(h1Count, 1, `Expected exactly 1 H1 in Hero.jsx, got ${h1Count}`);
  assert.ok(hero.includes('role="combobox"'));
  assert.ok(hero.includes('role="listbox"'));
  assert.ok(hero.includes('aria-controls="hero-search-suggestions"'));
  assert.ok(hero.includes('getAutocompleteSuggestions'));
});

test('all homepage region, island, package, experience, and gallery links resolve to real live results', () => {
  const stats = getCatalogStats();
  assert.equal(COVERAGE_ITEMS.length, 4);
  assert.equal(COVERAGE_ITEMS[0].value, `${stats.totalStates} + ${stats.totalUnionTerritories}`);
  assert.equal(COVERAGE_ITEMS[1].value, `${stats.totalCities}`);
  assert.equal(COVERAGE_ITEMS[2].value, `${stats.totalPlaces}`);

  assert.equal(INDIA_REGIONS.length, 6);
  for (const item of INDIA_REGIONS) {
    const url = new URL(item.to, 'https://example.test');
    assert.ok(LIVE_PATHS.has(url.pathname), `Unmounted region path: ${item.to}`);
    if (url.pathname === '/destinations') {
      const region = url.searchParams.get('region');
      assert.ok(filterAndSortDestinations(featuredDestinations, { region }).length >= 1, `Region ${region} returned 0 results`);
    } else if (url.pathname === '/explore-india') {
      assert.ok(travelCatalog.statesByName.has(url.searchParams.get('state')), `Missing state for ${item.region}`);
    }
    for (const sLink of item.stateLinks) {
      const sUrl = new URL(sLink.to, 'https://example.test');
      assert.ok(travelCatalog.statesByName.has(sUrl.searchParams.get('state')), sLink.label);
    }
  }

  assert.ok(ISLAND_HIGHLIGHT);
  const islandUrl = new URL(ISLAND_HIGHLIGHT.to, 'https://example.test');
  assert.ok(filterAndSortDestinations(featuredDestinations, { region: islandUrl.searchParams.get('region') }).length >= 1);

  assert.equal(HOME_PACKAGES.length, 3);
  for (const pkg of HOME_PACKAGES) {
    assert.equal(pkg.pricingLabel, 'Request a Quote');
    const url = new URL(pkg.inquiryHref, 'https://example.test');
    const resolved = resolveInquiry(url.search);
    assert.equal(resolved.type, 'package');
    assert.equal(resolved.unknown, false, `Unknown package slug: ${pkg.slug}`);
  }

  assert.equal(TRAVEL_EXPERIENCES.length, 6);
  for (const exp of TRAVEL_EXPERIENCES) {
    const url = new URL(exp.to, 'https://example.test');
    assert.ok(LIVE_PATHS.has(url.pathname), `Unmounted experience path: ${exp.to}`);
    if (url.pathname === '/destinations' && url.searchParams.get('style')) {
      const tag = url.searchParams.get('style');
      assert.ok(filterAndSortDestinations(featuredDestinations, { tag }).length >= 1, `Style ${tag} returned 0 results`);
    } else if (url.pathname === '/explore-india') {
      assert.ok(travelCatalog.statesByName.has(url.searchParams.get('state')), exp.id);
    } else if (url.pathname === '/contact') {
      const resolved = resolveInquiry(url.search);
      assert.equal(resolved.type, 'custom');
      assert.ok(resolved.theme, `Missing theme for ${exp.id}`);
    }
  }

  for (const gal of GALLERY_ITEMS) {
    assert.ok(gal.src.startsWith('/images/'), `Gallery item missing verified local photo URL: ${gal.id}`);
    const url = new URL(gal.to, 'https://example.test');
    assert.ok(travelCatalog.statesByName.has(url.searchParams.get('state')), gal.id);
  }
});

test('homepage FAQs, planning steps, and pillars avoid unverified refund, insurance, or pricing claims', () => {
  assert.equal(PLANNING_STEPS.length, 4);
  assert.equal(WHY_US_PILLARS.length, 4);
  assert.equal(HOME_FAQS.length, 6);
  const faqText = HOME_FAQS.map((f) => `${f.question} ${f.answer}`).join(' ');
  assert.equal(/30 days|50% refund|insurance is included|₹|\$\d/i.test(faqText), false, 'Unverified refund/insurance/price claim in FAQ');
  assert.equal(/₹|\$\d/.test(HOME_PACKAGES.map((p) => p.pricingLabel).join(' ')), false, 'Fabricated price in HOME_PACKAGES');
});

test('App suppresses duplicate pre-footer band on Home while Footer preserves default true', () => {
  const app = fs.readFileSync('src/App.jsx', 'utf8');
  const footer = fs.readFileSync('src/components/Footer.jsx', 'utf8');
  const home = fs.readFileSync('src/pages/Home.jsx', 'utf8');
  const gallery = fs.readFileSync('src/components/home/GalleryLightbox.jsx', 'utf8');

  assert.ok(app.includes('showPreFooter={pathname !== ROUTES.HOME}'));
  assert.ok(footer.includes('showPreFooter = true'));
  assert.ok(home.includes('<HomeCtaBand />'));
  assert.ok(gallery.includes('ArrowLeft'));
  assert.ok(gallery.includes('ArrowRight'));
  assert.ok(gallery.includes('aria-modal="true"'));
  assert.ok(gallery.includes('useDialog'));
});
