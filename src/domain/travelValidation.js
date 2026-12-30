// Validation utilities for travel catalog integrity.
// Detects duplicate IDs/slugs, broken references, missing required fields,
// and administrative/data inconsistencies during tests and development.

import { ADMIN_TYPES } from './travelSchema.js';
import { RAW_TYPE_TO_CATEGORY, LOCATION_TYPES } from './travelTaxonomy.js';

function isValidCoordinate(coord) {
  return (
    Boolean(coord) &&
    typeof coord.lat === 'number' &&
    typeof coord.lng === 'number' &&
    Number.isFinite(coord.lat) &&
    Number.isFinite(coord.lng) &&
    coord.lat >= -90 &&
    coord.lat <= 90 &&
    coord.lng >= -180 &&
    coord.lng <= 180
  );
}

function checkUnique(items, field, entityLabel, errors) {
  const seen = new Map();
  for (const item of items) {
    const val = item[field];
    if (!val) {
      errors.push({ code: 'MISSING_FIELD', entity: entityLabel, message: `${entityLabel} is missing ${field}`, item });
      continue;
    }
    if (seen.has(val)) {
      errors.push({
        code: 'DUPLICATE_KEY',
        entity: entityLabel,
        field,
        value: val,
        message: `Duplicate ${entityLabel} ${field}: "${val}"`,
      });
    } else {
      seen.set(val, item);
    }
  }
}

export function validateTravelCatalog(catalog) {
  const errors = [];
  const warnings = [];
  const info = [];

  // 1. Uniqueness checks on canonical IDs and slugs
  checkUnique(catalog.states, 'id', 'state', errors);
  checkUnique(catalog.states, 'slug', 'state', errors);
  checkUnique(catalog.cities, 'id', 'city', errors);
  checkUnique(catalog.cities, 'slug', 'city', errors);
  checkUnique(catalog.attractions, 'id', 'attraction', errors);
  checkUnique(catalog.destinations, 'id', 'destination', errors);
  checkUnique(catalog.destinations, 'slug', 'destination', errors);
  checkUnique(catalog.packages, 'id', 'package', errors);
  checkUnique(catalog.packages, 'slug', 'package', errors);

  // 2. Required field checks
  for (const s of catalog.states) {
    if (!s.name || !s.description) {
      errors.push({ code: 'MISSING_FIELD', entity: 'state', value: s.id, message: `State ${s.id} missing name or description` });
    }
    if (!Object.values(ADMIN_TYPES).includes(s.administrativeType)) {
      errors.push({ code: 'INVALID_ADMIN_TYPE', entity: 'state', value: s.id, message: `State ${s.id} has invalid administrativeType "${s.administrativeType}"` });
    }
    if (s.coordinates && !isValidCoordinate(s.coordinates)) {
      errors.push({ code: 'INVALID_COORDINATE', entity: 'state', value: s.id, message: `State "${s.name}" has invalid coordinates` });
    }
    if (!s.imageRef) {
      warnings.push({ code: 'MISSING_IMAGE', entity: 'state', value: s.id, message: `State "${s.name}" has no verified image` });
    }
    if (s.classificationNote) {
      warnings.push({ code: 'CLASSIFICATION_NOTE', entity: 'state', value: s.id, message: `${s.name}: ${s.classificationNote}` });
    }
  }

  // 2b. Verify expected India national administrative structure (warning only for partial test subsets)
  const stateCount = catalog.states.filter((s) => s.administrativeType === ADMIN_TYPES.STATE).length;
  const utCount = catalog.states.filter((s) => s.administrativeType === ADMIN_TYPES.UNION_TERRITORY).length;
  if (stateCount !== 28 || utCount !== 8) {
    warnings.push({
      code: 'ADMIN_COVERAGE_PARTIAL',
      entity: 'catalog',
      message: `Catalog has ${stateCount} States and ${utCount} Union Territories (expected 28 States and 8 UTs nationally).`,
    });
  }

  // 3. State -> City relationship integrity
  const validLocationTypes = new Set(Object.values(LOCATION_TYPES));
  for (const c of catalog.cities) {
    if (!catalog.statesById.has(c.stateId)) {
      errors.push({ code: 'BROKEN_REF', entity: 'city', value: c.id, message: `City "${c.name}" references unknown stateId "${c.stateId}"` });
    }
    if (c.locationType && !validLocationTypes.has(c.locationType)) {
      errors.push({ code: 'INVALID_LOCATION_TYPE', entity: 'city', value: c.id, message: `City "${c.name}" has invalid locationType "${c.locationType}"` });
    }
    if (c.coordinates && !isValidCoordinate(c.coordinates)) {
      errors.push({ code: 'INVALID_COORDINATE', entity: 'city', value: c.id, message: `City "${c.name}" has invalid coordinates` });
    }
    for (const attrId of c.attractionIds) {
      if (!catalog.attractionsById.has(attrId)) {
        errors.push({ code: 'BROKEN_REF', entity: 'city', value: c.id, message: `City "${c.name}" references unknown attractionId "${attrId}"` });
      }
    }
  }

  // 4. Attraction -> City & State relationship integrity + taxonomy coverage
  const nameBuckets = new Map();
  for (const a of catalog.attractions) {
    if (!catalog.citiesById.has(a.cityId)) {
      errors.push({ code: 'BROKEN_REF', entity: 'attraction', value: a.id, message: `Attraction "${a.name}" references unknown cityId "${a.cityId}"` });
    }
    if (!catalog.statesById.has(a.stateId)) {
      errors.push({ code: 'BROKEN_REF', entity: 'attraction', value: a.id, message: `Attraction "${a.name}" references unknown stateId "${a.stateId}"` });
    }
    if (!a.name || !a.description) {
      errors.push({ code: 'MISSING_FIELD', entity: 'attraction', value: a.id, message: `Attraction ${a.id} missing name or description` });
    }
    if (a.category && !RAW_TYPE_TO_CATEGORY[a.category]) {
      warnings.push({ code: 'UNMAPPED_CATEGORY', entity: 'attraction', value: a.id, message: `Attraction "${a.name}" uses unmapped raw category "${a.category}"` });
    }
    if (a.coordinates && !isValidCoordinate(a.coordinates)) {
      errors.push({ code: 'INVALID_COORDINATE', entity: 'attraction', value: a.id, message: `Attraction "${a.name}" has invalid coordinates` });
    }
    const normName = a.name.trim().toLowerCase();
    if (!nameBuckets.has(normName)) nameBuckets.set(normName, []);
    nameBuckets.get(normName).push(a);
  }

  // Record shared display names (confirming canonical IDs keep them distinct)
  for (const [name, list] of nameBuckets.entries()) {
    if (list.length > 1) {
      info.push({
        code: 'SHARED_DISPLAY_NAME',
        entity: 'attraction',
        value: name,
        locations: list.map((x) => `${x.stateName}/${x.cityName}`),
        message: `Attraction display name "${name}" appears in ${list.length} cities (disambiguated by canonical ID).`,
      });
    }
  }

  // 5. Destination -> State / City integrity & region consistency
  for (const d of catalog.destinations) {
    if (d.stateId && !catalog.statesById.has(d.stateId)) {
      errors.push({ code: 'BROKEN_REF', entity: 'destination', value: d.id, message: `Destination "${d.name}" references unknown stateId "${d.stateId}"` });
    }
    if (!d.stateId) {
      warnings.push({ code: 'UNLINKED_STATE', entity: 'destination', value: d.id, message: `Destination "${d.name}" ("${d.country}") has no matching state/UT entry in indiaDestinations.` });
    } else {
      const state = catalog.statesById.get(d.stateId);
      if (state && d.region !== state.region) {
        errors.push({ code: 'REGION_MISMATCH', entity: 'destination', value: d.id, message: `Destination "${d.name}" region "${d.region}" conflicts with state "${state.name}" region "${state.region}".` });
      }
    }
    if (d.cityId && !catalog.citiesById.has(d.cityId)) {
      errors.push({ code: 'BROKEN_REF', entity: 'destination', value: d.id, message: `Destination "${d.name}" references unknown cityId "${d.cityId}"` });
    }
    if (!d.imageRefs.length) {
      warnings.push({ code: 'MISSING_IMAGE', entity: 'destination', value: d.id, message: `Destination "${d.name}" has no verified image` });
    }
    for (const pkgId of d.relatedPackageIds) {
      if (!catalog.packagesById.has(pkgId)) {
        errors.push({ code: 'BROKEN_REF', entity: 'destination', value: d.id, message: `Destination "${d.name}" references unknown packageId "${pkgId}"` });
      }
    }
  }

  // 6. Package -> Destination / State integrity
  for (const p of catalog.packages) {
    for (const refId of p.destinationIds) {
      const valid =
        catalog.destinationsById.has(refId) ||
        catalog.statesById.has(refId) ||
        catalog.citiesById.has(refId);
      if (!valid) {
        errors.push({
          code: 'BROKEN_REF',
          entity: 'package',
          value: p.id,
          message: `Package "${p.name}" references unknown destinationId "${refId}"`,
        });
      }
    }
    if (!p.destinationLabel) {
      warnings.push({ code: 'MISSING_DESTINATION_LABEL', entity: 'package', value: p.id, message: `Package "${p.name}" is missing destination label` });
    }
    if (!p.imageRefs.length) {
      warnings.push({ code: 'MISSING_IMAGE', entity: 'package', value: p.id, message: `Package "${p.name}" has no verified image` });
    }
    if (!p.pricing.verified) {
      info.push({ code: 'UNVERIFIED_PRICING', entity: 'package', value: p.id, message: `Package "${p.name}" pricing is unconfigured (inquiry-only).` });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    info,
    summary: {
      errors: errors.length,
      warnings: warnings.length,
      info: info.length,
    },
  };
}
