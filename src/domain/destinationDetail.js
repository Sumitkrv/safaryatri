// Pure canonical destination detail resolver & content helpers (Phase 11).
// Supports all featured destinations, states/UT entry, and cities via one data-driven model.
// Dependency-free (zero React/DOM/imageManifest imports) so tests run directly in Node.

import { expandSeasonMonths } from './destinationFilters.js';
import { LEGACY_REGION_ALIASES } from './travelSchema.js';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Stable slug aliases for common destination links.
export const SLUG_ALIASES = Object.freeze({
  kashmir: 'jammu-kashmir',
  varanasi: 'varanasi-banaras',
  banaras: 'varanasi-banaras',
  kashi: 'varanasi-banaras',
  leh: 'leh-ladakh',
  ladakh: 'ladakh',
  andaman: 'andaman-and-nicobar-islands',
  'port-blair': 'sri-vijaya-puram-port-blair',
  pondicherry: 'puducherry',
  'new-delhi': 'delhi',
});

// Verified general transport connectivity (no live schedules, fares, or travel-time guarantees).
export const DESTINATION_TRANSPORT_GUIDE = Object.freeze({
  goa: {
    air: 'Dabolim Airport (GOI) and Manohar International Airport (GOX) serve domestic and selected international flights.',
    train: 'Madgaon (MAO), Thivim (THVM), and Vasco da Gama are major Konkan Railway stations.',
    road: 'Connected via NH-66 along the western coast from Mumbai, Pune, and Karnataka.',
  },
  kerala: {
    air: 'Cochin (COK), Thiruvananthapuram (TRV), Kozhikode (CCJ), and Kannur (CNN) airports.',
    train: 'Ernakulam Junction, Thiruvananthapuram Central, Thrissur, and Kozhikode on the Southern Railway network.',
    road: 'National highways link Kerala cities with Tamil Nadu and Karnataka.',
  },
  jaipur: {
    air: 'Jaipur International Airport (JAI) connects to major Indian cities.',
    train: 'Jaipur Junction (JP) has frequent rail links to Delhi, Agra, Mumbai, and Rajasthan cities.',
    road: 'Connected to Delhi and Agra via NH-48 / NH-21 and regional highways.',
  },
  udaipur: {
    air: 'Maharana Pratap Airport (UDR) connects to Delhi, Mumbai, and Jaipur.',
    train: 'Udaipur City railway station (UDZ) links with Jaipur, Delhi, and Ahmedabad.',
    road: 'Connected via NH-48 and NH-27 across Rajasthan and Gujarat.',
  },
  agra: {
    air: 'Agra Airport (AGR) operates limited routes; Delhi IGI Airport (DEL) is commonly used as a hub.',
    train: 'Agra Cantt (AGC) is a major North Central Railway junction with frequent trains from Delhi.',
    road: 'Linked to Delhi via the Yamuna Expressway and to Jaipur via NH-21.',
  },
  manali: {
    air: 'Kullu–Manali Airport at Bhuntar (KUU) is the nearest domestic airport.',
    train: 'No direct rail line; nearest broad-gauge hubs include Chandigarh (CDG) and Pathankot.',
    road: 'Accessible by highway via Mandi and Kullu (mountain road conditions vary by season).',
  },
  shimla: {
    air: 'Shimla Airport at Jubbarhatti (SLV) operates seasonal/limited flights; Chandigarh (IXC) is a major hub.',
    train: 'Kalka–Shimla narrow-gauge railway connects from Kalka (KLK) broad-gauge junction.',
    road: 'Reached via NH-5 from Chandigarh and Kalka.',
  },
  rishikesh: {
    air: 'Jolly Grant Airport, Dehradun (DED) is the closest airport.',
    train: 'Yog Nagari Rishikesh (YNRK) and Haridwar Junction (HW) connect to Delhi and northern India.',
    road: 'Connected via NH-34 and NH-7 from Haridwar and Delhi.',
  },
  varanasi: {
    air: 'Lal Bahadur Shastri International Airport (VNS) connects to major Indian cities.',
    train: 'Varanasi Junction (BSB) and Pt. Deen Dayal Upadhyaya Junction (DDU) are major rail hubs.',
    road: 'Accessible via NH-19 and state highways across Uttar Pradesh and Bihar.',
  },
  'leh-ladakh': {
    air: 'Kushok Bakula Rimpochee Airport (IXL) in Leh operates weather-dependent flights.',
    train: 'No direct railway station in Ladakh; road connections are used from northern hubs.',
    road: 'Mountain highways from Srinagar and Manali remain seasonal and weather-dependent.',
  },
  darjeeling: {
    air: 'Bagdogra Airport (IXB) serves the Darjeeling region.',
    train: 'New Jalpaiguri (NJP) is the main broad-gauge hub; the Darjeeling Himalayan Railway operates on narrow gauge.',
    road: 'Hill roads connect Darjeeling with Siliguri and NJP.',
  },
  andaman: {
    air: 'Veer Savarkar International Airport, Port Blair (IXZ) links with mainland Indian hubs.',
    train: 'No railway network on the islands.',
    road: 'Inter-island travel relies on ferries; local road transport serves individual islands.',
  },
  'jammu-kashmir': {
    air: 'Srinagar International Airport (SXR) and Jammu Airport (IXJ).',
    train: 'Jammu Tawi (JAT) and Katra (SVDK) connect the region to northern India.',
    road: 'NH-44 links Jammu with the Kashmir Valley; mountain passes are weather-sensitive.',
  },
});

function slugifySafe(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Expands a destination's verified bestSeason string into a 12-month visual calendar array.
 * Returns [] if no bestSeason text exists (never invents seasonal claims).
 */
export function buildSeasonalCalendar(bestSeason) {
  if (!bestSeason || typeof bestSeason !== 'string') return [];
  const active = new Set(expandSeasonMonths(bestSeason));
  if (active.size === 0) return [];
  return MONTH_KEYS.map((key, idx) => ({
    month: MONTH_LABELS[idx],
    key,
    status: active.has(key) ? 'recommended' : 'possible',
  }));
}

/**
 * Builds a geographically ordered "Suggested Itinerary" using REAL catalog attractions.
 * Returns [] if fewer than 2 attractions exist so empty itineraries never render.
 */
export function buildSuggestedItinerary({ name, durationDays, attractions = [] }) {
  if (!Array.isArray(attractions) || attractions.length < 2) return [];
  const targetDays = Math.max(2, Math.min(5, typeof durationDays === 'number' ? Math.min(durationDays, 4) : 3));
  const usable = attractions.slice(0, targetDays * 3);
  const perDay = Math.max(1, Math.ceil(usable.length / targetDays));

  const days = [];
  for (let d = 0; d < targetDays; d++) {
    const slice = usable.slice(d * perDay, (d + 1) * perDay);
    if (slice.length === 0) continue;
    const heading =
      d === 0
        ? `Arrival & Introduction to ${name}`
        : d === targetDays - 1
          ? `Local Highlights & Departure`
          : `Exploring ${name}`;
    days.push({
      day: d + 1,
      title: heading,
      stops: slice.map((a) => ({
        id: a.id,
        name: a.name,
        category: a.category || a.type || 'Sightseeing',
        description: a.description || a.desc || '',
        cityName: a.cityName || name,
      })),
    });
  }
  return days;
}

/**
 * Returns only packages genuinely linked to the destination via canonical IDs.
 */
export function getRelatedPackages(record, allPackages = []) {
  if (!record || !Array.isArray(allPackages)) return [];
  const matchIds = new Set(
    [record.canonicalId, record.stateId, record.cityId, ...(record.destinationIds || [])].filter(Boolean)
  );
  const destLower = String(record.name || '').toLowerCase();
  const stateLower = String(record.stateName || '').toLowerCase();

  return allPackages.filter((pkg) => {
    const ids = pkg.destinationIds || [];
    if (ids.some((id) => matchIds.has(id))) return true;
    const pkgDest = String(pkg.destinationLabel || pkg.destination || '').toLowerCase();
    return Boolean(pkgDest) && (pkgDest === destLower || (stateLower && pkgDest === stateLower));
  });
}

/**
 * Recommends genuinely related featured destinations (same region or matching style, excluding self).
 */
export function getRelatedDestinations(record, featuredDestinations = [], limit = 3) {
  if (!record) return [];
  const selfName = String(record.name || '').toLowerCase();
  const selfSlug = record.slug;
  return featuredDestinations
    .filter((d) => {
      const ds = slugifySafe(d.name);
      return ds !== selfSlug && String(d.name || '').toLowerCase() !== selfName;
    })
    .map((d) => {
      let score = 0;
      if (record.region && d.region === record.region) score += 2;
      if (record.category && d.tag === record.category) score += 2;
      if (record.stateName && d.country === record.stateName) score += 3;
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.d.popularScore || 0) - (a.d.popularScore || 0))
    .slice(0, limit)
    .map((x) => x.d);
}

/**
 * Generates concise, factual, destination-specific FAQs with zero invented rules/prices/visas.
 */
export function buildDestinationFaqs(model) {
  const faqs = [];
  if (model.bestSeason) {
    faqs.push({
      id: 'faq-season',
      question: `When is the best time to visit ${model.name}?`,
      answer: `Our guide highlights ${model.bestSeason} as the recommended window for ${model.name}. Weather can vary locally, so confirm seasonal road and activity conditions before finalizing dates.`,
    });
  }
  if (model.durationDays) {
    faqs.push({
      id: 'faq-duration',
      question: `How many nights should I plan for ${model.name}?`,
      answer: `A typical itinerary suggestion for ${model.name} is around ${model.durationDays} nights, which can be shortened or extended based on your pace and nearby stops.`,
    });
  }
  if (model.attractions.length > 0) {
    const names = model.attractions.slice(0, 4).map((a) => a.name).join(', ');
    faqs.push({
      id: 'faq-attractions',
      question: `What are some well-known places to include in ${model.name}?`,
      answer: `Popular attractions listed in our guide include ${names}. You can add specific places to your trip shortlist directly on this page before sending an inquiry.`,
    });
  }
  faqs.push({
    id: 'faq-custom',
    question: `Can I customize a trip to ${model.name}?`,
    answer: `Yes. Every inquiry can be adjusted for travel dates, group size, stay style, transport preferences, and additional stops. Exact pricing and booking terms are shared personally before confirmation.`,
  });
  return faqs;
}

/**
 * Builds unique SEO metadata for a destination detail page.
 */
export function buildDestinationSeo(model, siteUrl = 'https://safar-hamara-travel.vercel.app') {
  if (!model) {
    return {
      title: 'Destination Not Found | Safar Hamara',
      description: 'The requested destination could not be found in the Safar Hamara India travel guide.',
      canonicalUrl: null,
      ogTitle: 'Destination Not Found | Safar Hamara',
      ogDescription: 'Explore verified Indian destinations on Safar Hamara.',
      ogImage: `${siteUrl}/images/hero/hero-india-1280.jpg`,
      noindex: true,
    };
  }
  const regionSuffix = model.stateName && model.stateName !== model.name ? `, ${model.stateName}` : '';
  const title = `${model.name}${regionSuffix} Travel Guide | Safar Hamara`;
  const descBase = model.description || `Plan a custom trip to ${model.name}${regionSuffix} with Safar Hamara.`;
  const description = descBase.length > 155 ? `${descBase.slice(0, 152).trim()}…` : descBase;
  const canonicalUrl = `${siteUrl.replace(/\/$/, '')}/destinations/${encodeURIComponent(model.slug)}`;
  const ogImage = model.heroImage?.startsWith('http')
    ? model.heroImage
    : `${siteUrl.replace(/\/$/, '')}${model.heroImage || '/images/hero/hero-india-1280.jpg'}`;

  return {
    title,
    description,
    canonicalUrl,
    ogTitle: title,
    ogDescription: description,
    ogImage,
    noindex: false,
  };
}

/**
 * Unified canonical resolver for /destinations/:slug.
 * Accepts featured destination slugs, state/UT slugs, city slugs, and verified aliases.
 * Returns null for unknown slugs (never falls back to an unrelated destination).
 */
export function resolveDestinationDetail(
  rawSlug,
  { featuredDestinations = [], states = [], cities = [], attractions = [], packages = [], coordsMap = {} } = {}
) {
  const input = slugifySafe(decodeURIComponent(String(rawSlug || '')));
  if (!input) return null;

  const resolvedAlias = SLUG_ALIASES[input] || input;

  const featured =
    featuredDestinations.find((d) => slugifySafe(d.name) === input || slugifySafe(d.name) === resolvedAlias) || null;
  const city =
    cities.find((c) => c.slug === input || c.slug === resolvedAlias) || null;
  const featuredCountryAliasId = featured
    ? LEGACY_REGION_ALIASES[String(featured.country || '').toLowerCase().trim()] || null
    : null;
  const state =
    states.find((s) => s.slug === input || s.slug === resolvedAlias) ||
    (city ? states.find((s) => s.id === city.stateId) : null) ||
    (featured && slugifySafe(featured.name) === 'leh-ladakh'
      ? states.find((s) => s.id === 'state:ladakh')
      : null) ||
    (featuredCountryAliasId ? states.find((s) => s.id === featuredCountryAliasId) : null) ||
    (featured ? states.find((s) => s.name === featured.country) : null) ||
    null;

  if (!featured && !city && !state) return null;

  const entityType = featured ? 'destination' : city ? 'city' : 'state';
  const name = featured ? featured.name : city ? city.name : state.name;
  const canonicalSlug = featured ? slugifySafe(featured.name) : city ? city.slug : state.slug;
  const stateName = state?.name || featured?.country || name;
  const region = featured?.region || state?.region || 'India';
  const category = featured?.tag || city?.type || state?.administrativeType || 'Destination';
  const description = featured?.desc || city?.description || state?.description || '';
  const durationDays = featured?.durationDays || null;
  const bestSeason = featured?.bestSeason || '';
  const heroImage =
    featured?.image || city?.imageRef || state?.imageRef || '';

  // Gather real catalog attractions scoped to city or state (never invent places)
  const scopedAttractions = city
    ? attractions.filter((a) => a.cityId === city.id)
    : state
      ? attractions.filter((a) => a.stateId === state.id).slice(0, 12)
      : [];

  // Gallery includes distinct verified images only (no duplicates or filler)
  const gallery = [];
  const seenSrc = new Set();
  const pushImg = (src, label) => {
    if (!src || seenSrc.has(src)) return;
    seenSrc.add(src);
    gallery.push({ src, label });
  };
  pushImg(heroImage, name);
  if (state?.imageRef && state.imageRef !== heroImage) pushImg(state.imageRef, state.name);

  // Experiences derived from real attraction categories / travel style
  const experienceCats = [...new Set(scopedAttractions.map((a) => a.category).filter(Boolean))].slice(0, 6);

  const transportKey = DESTINATION_TRANSPORT_GUIDE[input]
    ? input
    : DESTINATION_TRANSPORT_GUIDE[canonicalSlug]
      ? canonicalSlug
      : DESTINATION_TRANSPORT_GUIDE[state?.slug]
        ? state.slug
        : null;

  const geo = featured && coordsMap[featured.id] ? coordsMap[featured.id] : null;

  const model = {
    kind: entityType,
    slug: canonicalSlug,
    canonicalId: featured ? `dest:${canonicalSlug}` : city?.id || state?.id,
    featuredId: featured?.id ?? null,
    stateId: state?.id || null,
    cityId: city?.id || null,
    name,
    stateName,
    region,
    category,
    tripType: featured?.tripType || '',
    description,
    durationDays,
    bestSeason,
    heroImage,
    gallery,
    attractions: scopedAttractions,
    experienceCategories: experienceCats,
    seasonCalendar: buildSeasonalCalendar(bestSeason),
    transport: transportKey ? DESTINATION_TRANSPORT_GUIDE[transportKey] : null,
    itinerary: buildSuggestedItinerary({ name, durationDays, attractions: scopedAttractions }),
    geo,
    destinationIds: [
      featured ? `dest:${canonicalSlug}` : null,
      state?.id || null,
      city?.id || null,
    ].filter(Boolean),
    relatedCities: state && !city ? cities.filter((c) => c.stateId === state.id).slice(0, 8) : [],
  };

  model.relatedPackages = getRelatedPackages(model, packages);
  model.relatedDestinations = getRelatedDestinations(model, featuredDestinations, 3);
  model.faqs = buildDestinationFaqs(model);

  return model;
}
