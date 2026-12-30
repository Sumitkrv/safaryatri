// Controlled travel taxonomy mapping raw dataset labels into consistent categories
// and accurate location types (Phase 13). Pure JS, zero React/DOM/imageManifest imports.

export const CANONICAL_CATEGORIES = Object.freeze([
  'Heritage',
  'Spiritual',
  'Nature',
  'Wildlife',
  'Beaches',
  'Mountains',
  'Adventure',
  'Culture',
  'Lakes & Water',
  'Urban & Markets',
]);

// Maps all 33+ raw attraction `type` labels to one controlled canonical category.
export const RAW_TYPE_TO_CATEGORY = Object.freeze({
  Heritage: 'Heritage',
  Fort: 'Heritage',
  Museum: 'Heritage',
  Palace: 'Heritage',
  Landmark: 'Heritage',
  Cave: 'Heritage',
  Unique: 'Heritage',
  Temple: 'Spiritual',
  'Temple/Ghat': 'Spiritual',
  Ghat: 'Spiritual',
  Monastery: 'Spiritual',
  Pilgrimage: 'Spiritual',
  Gurudwara: 'Spiritual',
  Ashram: 'Spiritual',
  Shrine: 'Spiritual',
  Mosque: 'Spiritual',
  Church: 'Spiritual',
  Nature: 'Nature',
  Garden: 'Nature',
  Village: 'Nature',
  Desert: 'Nature',
  Island: 'Nature',
  Wildlife: 'Wildlife',
  Beach: 'Beaches',
  Lake: 'Lakes & Water',
  Waterfall: 'Lakes & Water',
  Mountain: 'Mountains',
  Viewpoint: 'Mountains',
  'Hill Station': 'Mountains',
  Adventure: 'Adventure',
  Trekking: 'Adventure',
  Sports: 'Adventure',
  Culture: 'Culture',
  Festival: 'Culture',
  Market: 'Urban & Markets',
  Shopping: 'Urban & Markets',
  Town: 'Urban & Markets',
  Entertainment: 'Urban & Markets',
});

export function mapCanonicalCategory(rawType) {
  if (!rawType) return 'Heritage';
  return RAW_TYPE_TO_CATEGORY[rawType] || RAW_TYPE_TO_CATEGORY[String(rawType).split('/')[0]] || 'Culture';
}

export const LOCATION_TYPES = Object.freeze({
  CITY: 'city',
  TOWN: 'town',
  VILLAGE: 'village',
  HILL_STATION: 'hill-station',
  NATIONAL_PARK: 'national-park',
  ISLAND: 'island',
  VALLEY: 'valley',
  PILGRIMAGE: 'pilgrimage-destination',
  OTHER: 'other',
});

const LOCATION_OVERRIDES = Object.freeze({
  'jim-corbett': LOCATION_TYPES.NATIONAL_PARK,
  ranthambore: LOCATION_TYPES.NATIONAL_PARK,
  bandhavgarh: LOCATION_TYPES.NATIONAL_PARK,
  kanha: LOCATION_TYPES.NATIONAL_PARK,
  'gir-national-park': LOCATION_TYPES.NATIONAL_PARK,
  sundarbans: LOCATION_TYPES.NATIONAL_PARK,
  kaziranga: LOCATION_TYPES.NATIONAL_PARK,
  'majuli-island': LOCATION_TYPES.ISLAND,
  'swaraj-dweep-havelock-island': LOCATION_TYPES.ISLAND,
  'shaheed-dweep-neil-island': LOCATION_TYPES.ISLAND,
  'sri-vijaya-puram-port-blair': LOCATION_TYPES.ISLAND,
  baratang: LOCATION_TYPES.ISLAND,
  kavaratti: LOCATION_TYPES.ISLAND,
  'agatti-bangaram': LOCATION_TYPES.ISLAND,
  diu: LOCATION_TYPES.ISLAND,
  mawlynnong: LOCATION_TYPES.VILLAGE,
  'spiti-valley': LOCATION_TYPES.VALLEY,
  'valley-of-flowers': LOCATION_TYPES.VALLEY,
  'ziro-valley': LOCATION_TYPES.VALLEY,
  pahalgam: LOCATION_TYPES.VALLEY,
  sonmarg: LOCATION_TYPES.VALLEY,
  'lachung-yumthang': LOCATION_TYPES.VALLEY,
  'leh-ladakh': LOCATION_TYPES.VALLEY,
  kedarnath: LOCATION_TYPES.PILGRIMAGE,
  badrinath: LOCATION_TYPES.PILGRIMAGE,
  haridwar: LOCATION_TYPES.PILGRIMAGE,
  'mathura-vrindavan': LOCATION_TYPES.PILGRIMAGE,
  ayodhya: LOCATION_TYPES.PILGRIMAGE,
  pushkar: LOCATION_TYPES.PILGRIMAGE,
  'bodh-gaya': LOCATION_TYPES.PILGRIMAGE,
  deoghar: LOCATION_TYPES.PILGRIMAGE,
  dwarka: LOCATION_TYPES.PILGRIMAGE,
  tirupati: LOCATION_TYPES.PILGRIMAGE,
  rameswaram: LOCATION_TYPES.PILGRIMAGE,
  'chopta-tungnath': LOCATION_TYPES.HILL_STATION,
  shimla: LOCATION_TYPES.HILL_STATION,
  manali: LOCATION_TYPES.HILL_STATION,
  mussoorie: LOCATION_TYPES.HILL_STATION,
  nainital: LOCATION_TYPES.HILL_STATION,
  auli: LOCATION_TYPES.HILL_STATION,
  almora: LOCATION_TYPES.HILL_STATION,
  dalhousie: LOCATION_TYPES.HILL_STATION,
  'dharamshala-mcleodganj': LOCATION_TYPES.HILL_STATION,
  gulmarg: LOCATION_TYPES.HILL_STATION,
  'mount-abu': LOCATION_TYPES.HILL_STATION,
  pachmarhi: LOCATION_TYPES.HILL_STATION,
  mahabaleshwar: LOCATION_TYPES.HILL_STATION,
  munnar: LOCATION_TYPES.HILL_STATION,
  'coorg-kodagu': LOCATION_TYPES.HILL_STATION,
  'ooty-udhagamandalam': LOCATION_TYPES.HILL_STATION,
  kodaikanal: LOCATION_TYPES.HILL_STATION,
  darjeeling: LOCATION_TYPES.HILL_STATION,
  pelling: LOCATION_TYPES.HILL_STATION,
  tawang: LOCATION_TYPES.HILL_STATION,
  'statue-of-unity': LOCATION_TYPES.OTHER,
  'kutch-rann-of-kutch': LOCATION_TYPES.OTHER,
  'old-goa-velha-goa': LOCATION_TYPES.TOWN,
  orchha: LOCATION_TYPES.TOWN,
  sirpur: LOCATION_TYPES.VILLAGE,
  unakoti: LOCATION_TYPES.OTHER,
  daman: LOCATION_TYPES.TOWN,
  silvassa: LOCATION_TYPES.TOWN,
  'auroville-ariyankuppam': LOCATION_TYPES.TOWN,
});

export function inferLocationType(slug, rawType = '') {
  if (LOCATION_OVERRIDES[slug]) return LOCATION_OVERRIDES[slug];
  const lower = String(rawType || '').toLowerCase();
  if (lower.includes('national park') || lower.includes('tiger') || lower.includes('wildlife') || lower.includes('mangrove')) {
    return LOCATION_TYPES.NATIONAL_PARK;
  }
  if (lower.includes('hill station')) return LOCATION_TYPES.HILL_STATION;
  if (lower.includes('valley')) return LOCATION_TYPES.VALLEY;
  if (lower.includes('island')) return LOCATION_TYPES.ISLAND;
  if (lower.includes('village')) return LOCATION_TYPES.VILLAGE;
  if (lower.includes('pilgrimage') || lower.includes('char dham')) return LOCATION_TYPES.PILGRIMAGE;
  if (lower.includes('town')) return LOCATION_TYPES.TOWN;
  return LOCATION_TYPES.CITY;
}
