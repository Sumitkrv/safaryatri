#!/usr/bin/env node
// Reusable travel catalog data-integrity validator (Phase 13).
// Runs directly in Node: `node scripts/validate-travel-data.mjs`
// Note: Temporarily isolates imageManifest import ONLY when running outside Vite
// if a concurrent edit omits generated imageKeys.js; reports image coverage transparently.

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import {
  ADMIN_TYPES,
  normalizeStateRecord,
  normalizeCityRecord,
  normalizeAttractionRecord,
} from '../src/domain/travelSchema.js';
import { validateTravelCatalog } from '../src/domain/travelValidation.js';

const root = process.cwd();
const dataPath = path.join(root, 'src/data/indiaDestinations.js');
const schemaUrl = pathToFileURL(path.join(root, 'src/domain/travelSchema.js')).href;

let indiaDestinations;
let getStats;
let isolatedImageManifest = false;

try {
  const mod = await import(pathToFileURL(dataPath).href);
  indiaDestinations = mod.default;
  getStats = mod.getStats;
} catch (err) {
  if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
  isolatedImageManifest = true;
  const src = fs
    .readFileSync(dataPath, 'utf8')
    .replace(/import\s+\{[^}]+\}\s+from\s+'\.\/imageManifest\.js';/, 'const STATE_IMAGE_MAP = {};')
    .replace(/STATE_IMAGE_MAP\[[^\]]+\]/g, "''")
    .replace('../domain/travelSchema.js', schemaUrl);
  const mod = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  indiaDestinations = mod.default;
  getStats = mod.getStats;
}

const states = [];
const cities = [];
const attractions = [];
const statesById = new Map();
const citiesById = new Map();
const attractionsById = new Map();

for (const rs of indiaDestinations) {
  const sr = normalizeStateRecord(rs);
  states.push(sr);
  statesById.set(sr.id, sr);
  for (const rc of rs.cities || []) {
    const cr = normalizeCityRecord(rc, sr);
    cities.push(cr);
    citiesById.set(cr.id, cr);
    for (const rp of rc.places || []) {
      const ar = normalizeAttractionRecord(rp, cr, sr);
      attractions.push(ar);
      attractionsById.set(ar.id, ar);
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

const stats = getStats(indiaDestinations);
const stateCount = states.filter((s) => s.administrativeType === ADMIN_TYPES.STATE).length;
const utCount = states.filter((s) => s.administrativeType === ADMIN_TYPES.UNION_TERRITORY).length;
const missingCoords = states.filter((s) => !s.coordinates).length;
const missingImages = states.filter((s) => !s.imageRef).map((s) => s.name);

console.log(JSON.stringify({
  valid: report.valid,
  isolatedImageManifest,
  stats: { ...stats, stateCount, utCount },
  missingCoords,
  missingImagesCount: missingImages.length,
  errorCount: report.errors.length,
  errors: report.errors,
  warningCount: report.warnings.length,
  sharedDisplayNames: report.info.filter((i) => i.code === 'SHARED_DISPLAY_NAME').length,
}, null, 2));

process.exit(report.valid ? 0 : 1);
