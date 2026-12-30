import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { allPackageRecords } from '../src/data/packages.js';
import featuredDestinations from '../src/data/featuredDestinations.js';
import { travelCatalog } from '../src/data/travelCatalog.js';
import { DESTINATION_COORDS } from '../src/domain/destinationMapData.js';
import {
  buildPackageDraftFromModel,
  buildPackageInquiryUrl,
  buildPackagePdfFilename,
  buildPackageSeo,
  normalizePackageSlug,
  resolvePackageDetail,
} from '../src/domain/packageDetail.js';
import { sanitizeDraft, buildItineraryInquiryPayload } from '../src/domain/itineraryBuilder.js';
import { buildPackagePdfDocument } from '../src/utils/generatePackagePDF.js';
import { resolveInquiry, inquiryFields } from '../src/data/inquiryContext.js';
import { ROUTES, buildPackageDetailUrl } from '../src/config/routes.js';

const deps = {
  rawPackages: allPackageRecords,
  states: travelCatalog.states,
  cities: travelCatalog.cities,
  attractions: travelCatalog.attractions,
  featuredDestinations,
  coordsMap: DESTINATION_COORDS,
};

test('normalizePackageSlug & resolvePackageDetail handle all 10 valid slugs and reject invalid ones', () => {
  assert.equal(normalizePackageSlug(''), '');
  assert.equal(normalizePackageSlug('../silver-getaway'), '');
  assert.equal(normalizePackageSlug('foo/bar'), '');
  assert.equal(normalizePackageSlug('Silver-Getaway'), 'silver-getaway');

  assert.equal(resolvePackageDetail('unknown-package-xyz', deps), null);
  assert.equal(resolvePackageDetail('', deps), null);
  assert.equal(resolvePackageDetail('../etc/passwd', deps), null);

  assert.equal(allPackageRecords.length, 10);
  for (const { raw } of allPackageRecords) {
    const model = resolvePackageDetail(raw.slug, deps);
    assert.ok(model, `Failed to resolve ${raw.slug}`);
    assert.equal(model.slug, raw.slug);
    assert.equal(model.pricing.verified, false);
    assert.equal(model.pricing.status, 'Request Personalized Quote');
    assert.equal(model.pricing.amount, null);
    assert.ok(model.gallery.length >= 1, `No gallery photo for ${raw.slug}`);
    assert.ok(model.quickFacts.length >= 5);
    assert.ok(model.faqs.length >= 4);
    assert.equal(model.relatedPackages.some((r) => r.slug === raw.slug), false, `Self listed in related for ${raw.slug}`);
    assert.equal(buildPackageDetailUrl(raw.slug), `/packages/${raw.slug}`);
  }
});

test('Silver Getaway, Gold Experience, and Platinum Journey keep consistent logistics & ordered itineraries', () => {
  const silver = resolvePackageDetail('silver-getaway', deps);
  assert.equal(silver.accommodation.mealPlan, 'Daily Breakfast');
  assert.equal(silver.itineraryDays.length, 3);
  assert.deepEqual(silver.itineraryDays.map((d) => d.dayNumber), [1, 2, 3]);
  assert.equal(silver.transport.flightsIncluded, false);

  const gold = resolvePackageDetail('gold-experience', deps);
  assert.equal(gold.itineraryDays.length, 7);
  assert.ok(gold.geoStops.length >= 2);
  assert.ok(gold.allAttractionIds.length >= 1, 'Expected Gold Experience to link canonical attractions');

  const platinum = resolvePackageDetail('platinum-journey', deps);
  assert.equal(platinum.itineraryDays.length, 6);
  assert.equal(platinum.kind, 'tier');
});

test('buildPackageInquiryUrl & resolveInquiry transfer non-PII package preferences safely', () => {
  const urlStr = buildPackageInquiryUrl('kerala-backwater-bliss', {
    flexible: false,
    date: '2027-02-15',
    travelers: 4,
    groupType: 'Family',
    stay: 'Heritage Property',
  });
  const url = new URL(urlStr, 'https://example.test');
  assert.equal(url.pathname, '/contact');
  assert.equal(url.searchParams.has('email'), false);
  assert.equal(url.searchParams.has('phone'), false);

  const ctx = resolveInquiry(url.search);
  assert.equal(ctx.type, 'package');
  assert.equal(ctx.packageId, 'kerala-backwater-bliss');
  assert.equal(ctx.preferredDate, '2027-02-15');
  assert.equal(ctx.travelers, '4');
  assert.equal(ctx.groupType, 'Family');
  assert.equal(ctx.stayPreference, 'Heritage Property');

  const fields = inquiryFields(ctx);
  assert.equal(fields['Package ID'], 'kerala-backwater-bliss');
  assert.equal(fields['Preferred Date'], '2027-02-15');
  assert.equal(fields.Travelers, '4');
  assert.equal(fields['Group Type'], 'Family');
  assert.equal(fields['Stay Preference'], 'Heritage Property');
});

test('buildPackageDraftFromModel seeds immutable Phase 14 draft & survives sanitizeDraft', () => {
  const gold = resolvePackageDetail('gold-experience', deps);
  const originalSnapshot = JSON.stringify(allPackageRecords.find((r) => r.raw.slug === 'gold-experience'));

  const catalogMaps = {
    attractionsById: travelCatalog.attractionsById,
    citiesById: travelCatalog.citiesById,
    statesById: travelCatalog.statesById,
  };
  const draft = buildPackageDraftFromModel(gold, catalogMaps);
  assert.equal(draft.sourcePackageSlug, 'gold-experience');
  assert.equal(draft.sourcePackageName, 'Gold Experience');
  assert.equal(draft.durationDays, 7);
  assert.equal(draft.days.length, 7);
  assert.ok(draft.selectedStateIds.includes('state:rajasthan'));

  // Round-trip sanitize preserves provenance
  const restored = sanitizeDraft(draft, catalogMaps);
  assert.equal(restored.sourcePackageSlug, 'gold-experience');
  assert.equal(restored.sourcePackageName, 'Gold Experience');

  // Inquiry payload carries base package provenance
  const payload = buildItineraryInquiryPayload(
    restored,
    { name: 'Test User', email: 'test@example.com', phone: '9876543210', city: 'Delhi' },
    catalogMaps
  );
  assert.equal(payload['Base Package ID'], 'gold-experience');
  assert.equal(payload['Base Package Name'], 'Gold Experience');

  // Original package data was never mutated
  assert.equal(JSON.stringify(allPackageRecords.find((r) => r.raw.slug === 'gold-experience')), originalSnapshot);
});

test('buildPackageSeo and buildPackagePdfDocument produce clean honest outputs', () => {
  const kerala = resolvePackageDetail('kerala-backwater-bliss', deps);
  const seo = buildPackageSeo(kerala, 'https://safar-hamara-travel.vercel.app');
  assert.equal(seo.canonicalUrl, 'https://safar-hamara-travel.vercel.app/packages/kerala-backwater-bliss');
  assert.equal(/₹|\$\d|discount|%\s*off/i.test(`${seo.title} ${seo.description}`), false);

  const missingSeo = buildPackageSeo(null, 'https://safar-hamara-travel.vercel.app');
  assert.equal(missingSeo.title, 'Package Not Found | Safar Hamara');
  assert.equal(missingSeo.canonicalUrl, '');

  const doc = buildPackagePdfDocument(kerala);
  const bytes = doc.output('arraybuffer');
  assert.ok(bytes.byteLength > 2000, `PDF unexpectedly small: ${bytes.byteLength}`);
  assert.equal(buildPackagePdfFilename(kerala.name), 'safar-hamara-kerala-backwater-bliss-itinerary.pdf');
});

test('Phase 16 UI files preserve brand tokens, single H1, live routes, and honesty', () => {
  assert.equal(ROUTES.PACKAGE_DETAIL, '/packages/:slug');
  const files = [
    'src/pages/PackageDetailPage.jsx',
    'src/components/package-detail/PackageSectionNav.jsx',
    'src/components/package-detail/PackageGallery.jsx',
    'src/components/package-detail/PackageItinerary.jsx',
    'src/components/package-detail/PackageInquiryPanel.jsx',
    'src/domain/packageDetail.js',
    'src/utils/generatePackagePDF.js',
  ];
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|\bInter\b/i.test(src), false, `Legacy style in ${file}`);
    assert.equal(/limited[- ]time|only \d+ left|fake|countdown|₹\s*\d/i.test(src), false, `Urgency/fake price text in ${file}`);
  }
  const pageSrc = fs.readFileSync('src/pages/PackageDetailPage.jsx', 'utf8');
  assert.equal((pageSrc.match(/<h1[\s>]/g) || []).length, 2, 'Expected exactly 1 H1 in not-found branch + 1 H1 in detail branch');
  assert.equal(fs.readFileSync('src/App.jsx', 'utf8').includes('ROUTES.PACKAGE_DETAIL'), true);
});
