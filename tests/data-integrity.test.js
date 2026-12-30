import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  ADMIN_TYPES,
  STATE_ADMIN_META,
  LEGACY_REGION_ALIASES,
  normalizeStateRecord,
  normalizeCityRecord,
  normalizeAttractionRecord,
  normalizeDestinationRecord,
} from '../src/domain/travelSchema.js';
import {
  CANONICAL_CATEGORIES,
  RAW_TYPE_TO_CATEGORY,
  LOCATION_TYPES,
  mapCanonicalCategory,
  inferLocationType,
} from '../src/domain/travelTaxonomy.js';
import { validateTravelCatalog } from '../src/domain/travelValidation.js';
import { REGION_COORDINATES } from '../src/data/verifiedCoordinates.js';
import { VERIFIED_ALIASES } from '../src/domain/destinationSearch.js';
import { resolveDestinationDetail } from '../src/domain/destinationDetail.js';

// Load indiaDestinations.js directly, isolating only the externally broken imageManifest import.
async function loadRawIndiaDestinations() {
  const dataPath = path.join(process.cwd(), 'src/data/indiaDestinations.js');
  const schemaUrl = pathToFileURL(path.join(process.cwd(), 'src/domain/travelSchema.js')).href;
  const src = fs
    .readFileSync(dataPath, 'utf8')
    .replace(/import\s+\{[^}]+\}\s+from\s+'\.\/imageManifest\.js';/, 'const STATE_IMAGE_MAP = {};')
    .replace(/STATE_IMAGE_MAP\[[^\]]+\]/g, "''")
    .replace('../domain/travelSchema.js', schemaUrl);
  return import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
}

test('STATE_ADMIN_META encodes official 28 Indian States and 8 Union Territories', () => {
  const entries = Object.entries(STATE_ADMIN_META);
  const states = entries.filter(([, v]) => v.administrativeType === ADMIN_TYPES.STATE);
  const uts = entries.filter(([, v]) => v.administrativeType === ADMIN_TYPES.UNION_TERRITORY);
  assert.equal(states.length, 28);
  assert.equal(uts.length, 8);
  assert.equal(entries.length, 36);
  assert.equal(STATE_ADMIN_META['Jammu & Kashmir'].administrativeType, ADMIN_TYPES.UNION_TERRITORY);
  assert.equal(STATE_ADMIN_META.Ladakh.administrativeType, ADMIN_TYPES.UNION_TERRITORY);
  assert.equal(STATE_ADMIN_META.Chandigarh.administrativeType, ADMIN_TYPES.UNION_TERRITORY);
  assert.equal(STATE_ADMIN_META.Delhi.administrativeType, ADMIN_TYPES.UNION_TERRITORY);
  assert.equal(STATE_ADMIN_META.Lakshadweep.administrativeType, ADMIN_TYPES.UNION_TERRITORY);
  assert.equal(STATE_ADMIN_META.Puducherry.administrativeType, ADMIN_TYPES.UNION_TERRITORY);
  assert.equal(STATE_ADMIN_META['Andaman and Nicobar Islands'].administrativeType, ADMIN_TYPES.UNION_TERRITORY);
  assert.equal(STATE_ADMIN_META['Dadra and Nagar Haveli and Daman and Diu'].administrativeType, ADMIN_TYPES.UNION_TERRITORY);
});

test('full 36-entity indiaDestinations dataset passes relational, taxonomy, and coordinate validation', async () => {
  const mod = await loadRawIndiaDestinations();
  const rawData = mod.default;
  const stats = mod.getStats(rawData);

  assert.equal(stats.totalStates, 28);
  assert.equal(stats.totalUnionTerritories, 8);
  assert.equal(stats.totalEntries, 36);
  assert.equal(stats.totalCities, 140);
  assert.equal(stats.totalPlaces, 776);

  const states = [];
  const cities = [];
  const attractions = [];
  const statesById = new Map();
  const statesByName = new Map();
  const citiesById = new Map();
  const citiesBySlug = new Map();
  const attractionsById = new Map();

  for (const rs of rawData) {
    const sr = normalizeStateRecord(rs);
    states.push(sr);
    statesById.set(sr.id, sr);
    statesByName.set(sr.name, sr);
    assert.ok(sr.coordinates, `Missing verified WGS84 center for ${sr.name}`);
    for (const rc of rs.cities || []) {
      const cr = normalizeCityRecord(rc, sr);
      cities.push(cr);
      citiesById.set(cr.id, cr);
      citiesBySlug.set(cr.slug, cr);
      for (const rp of rc.places || []) {
        const ar = normalizeAttractionRecord(rp, cr, sr);
        attractions.push(ar);
        attractionsById.set(ar.id, ar);
        assert.ok(CANONICAL_CATEGORIES.includes(ar.canonicalCategory), `Unmapped category on ${ar.name}`);
      }
    }
  }

  const report = validateTravelCatalog({
    states,
    cities,
    attractions,
    destinations: [],
    packages: [],
    statesById,
    citiesById,
    attractionsById,
    destinationsById: new Map(),
    packagesById: new Map(),
  });

  assert.equal(report.valid, true, JSON.stringify(report.errors, null, 2));
  assert.equal(report.errors.length, 0);
  assert.equal(report.warnings.filter((w) => w.code === 'UNMAPPED_CATEGORY').length, 0);
  assert.equal(report.warnings.filter((w) => w.code === 'ADMIN_COVERAGE_PARTIAL').length, 0);
  assert.equal(report.info.filter((i) => i.code === 'SHARED_DISPLAY_NAME').length, 11);

  // Verify Leh-Ladakh now maps cleanly to Ladakh UT and Andaman maps cleanly to A&N Islands UT
  const destAndaman = normalizeDestinationRecord(
    { id: 12, name: 'Andaman', country: 'Andaman & Nicobar', region: 'Islands', tag: 'Beach', durationDays: 5 },
    { statesByName, statesById, citiesBySlug }
  );
  assert.equal(destAndaman.stateId, 'state:andaman-and-nicobar-islands');

  const destLeh = normalizeDestinationRecord(
    { id: 6, name: 'Leh-Ladakh', country: 'Jammu & Kashmir', region: 'North India', tag: 'Adventure', durationDays: 7 },
    { statesByName, statesById, citiesBySlug }
  );
  assert.equal(destLeh.stateId, 'state:ladakh');

  // Verify destinationDetail resolver connects Andaman & Leh-Ladakh to their new UT attractions
  const andamanDetail = resolveDestinationDetail('andaman', {
    featuredDestinations: [{ id: 12, name: 'Andaman', country: 'Andaman & Nicobar', region: 'Islands', tag: 'Beach', durationDays: 5 }],
    states,
    cities,
    attractions,
    packages: [],
  });
  assert.equal(andamanDetail.stateId, 'state:andaman-and-nicobar-islands');
  assert.ok(andamanDetail.attractions.length >= 10);

  const lehDetail = resolveDestinationDetail('leh-ladakh', {
    featuredDestinations: [{ id: 6, name: 'Leh-Ladakh', country: 'Jammu & Kashmir', region: 'North India', tag: 'Adventure', durationDays: 7 }],
    states,
    cities,
    attractions,
    packages: [],
  });
  assert.equal(lehDetail.stateId, 'state:ladakh');
  assert.equal(lehDetail.attractions.length, 10);
});

test('taxonomy, location types, coordinates, validator errors, and search aliases behave strictly', () => {
  assert.equal(mapCanonicalCategory('Fort'), 'Heritage');
  assert.equal(mapCanonicalCategory('Temple/Ghat'), 'Spiritual');
  assert.equal(mapCanonicalCategory('Gurudwara'), 'Spiritual');
  assert.equal(mapCanonicalCategory('Beach'), 'Beaches');
  assert.equal(RAW_TYPE_TO_CATEGORY.Mosque, 'Spiritual');

  assert.equal(inferLocationType('kaziranga', 'Rhino Country'), LOCATION_TYPES.NATIONAL_PARK);
  assert.equal(inferLocationType('majuli-island', 'Island'), LOCATION_TYPES.ISLAND);
  assert.equal(inferLocationType('spiti-valley', 'Cold Desert'), LOCATION_TYPES.VALLEY);
  assert.equal(inferLocationType('kedarnath', 'Char Dham'), LOCATION_TYPES.PILGRIMAGE);
  assert.equal(inferLocationType('jaipur', 'Pink City'), LOCATION_TYPES.CITY);

  assert.equal(Object.keys(REGION_COORDINATES).length, 36);
  for (const [slug, coord] of Object.entries(REGION_COORDINATES)) {
    assert.ok(coord.lat >= 6 && coord.lat <= 37, `Lat out of India bounds for ${slug}: ${coord.lat}`);
    assert.ok(coord.lng >= 67 && coord.lng <= 98, `Lng out of India bounds for ${slug}: ${coord.lng}`);
  }

  // Validator catches invalid coordinates & invalid locationType
  const badReport = validateTravelCatalog({
    states: [{ id: 'state:bad', slug: 'bad', name: 'Bad', description: 'Test', administrativeType: ADMIN_TYPES.STATE, coordinates: { lat: 999, lng: 0 }, cityIds: [], imageRef: 'x' }],
    cities: [{ id: 'city:bad', slug: 'bad', name: 'Bad', stateId: 'state:bad', locationType: 'planet', attractionIds: [] }],
    attractions: [],
    destinations: [],
    packages: [],
    statesById: new Map([['state:bad', { id: 'state:bad', name: 'Bad', region: 'North India' }]]),
    citiesById: new Map(),
    attractionsById: new Map(),
    destinationsById: new Map(),
    packagesById: new Map(),
  });
  const badCodes = badReport.errors.map((e) => e.code);
  assert.ok(badCodes.includes('INVALID_COORDINATE'));
  assert.ok(badCodes.includes('INVALID_LOCATION_TYPE'));

  // Expanded aliases
  assert.equal(VERIFIED_ALIASES.allahabad[0], 'prayagraj');
  assert.equal(VERIFIED_ALIASES.bangalore[0], 'bengaluru');
  assert.equal(VERIFIED_ALIASES.mysore[0], 'mysuru');
  assert.equal(VERIFIED_ALIASES.udhagamandalam[0], 'ooty');
  assert.equal(VERIFIED_ALIASES.pondicherry[0], 'puducherry');
  assert.equal(VERIFIED_ALIASES.trivandrum[0], 'thiruvananthapuram');
  assert.ok(LEGACY_REGION_ALIASES['andaman & nicobar']);
});

test('36-entity dataset renders a valid multi-page PDF guide via jsPDF + autoTable', async () => {
  const mod = await loadRawIndiaDestinations();
  const data = mod.default;
  const stats = mod.getStats(data);
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
  doc.text(`${stats.totalStates} States & ${stats.totalUnionTerritories} Union Territories • ${stats.totalCities} Locations • ${stats.totalPlaces} Attractions`, 10, 10);
  data.forEach((st) => {
    doc.addPage();
    doc.text(st.state, 15, 22);
    st.cities.forEach((c) => {
      autoTable(doc, {
        startY: 30,
        head: [['#', 'Place', 'Type']],
        body: c.places.map((p, i) => [i + 1, p.name, p.type]),
      });
    });
  });
  const out = doc.output();
  assert.ok(out.startsWith('%PDF-'));
  assert.equal(doc.internal.getNumberOfPages() >= 37, true);
});
