// Pure, canonical Individual Tour Package Detail Engine (Phase 16).
// Zero React/DOM/imageManifest dependencies so every rule executes cleanly in Node tests.
// Never invents prices, discounts, hotel names, confirmed reservations, driving times, or visa rules.

import { normalizeUnifiedPackage, resolveFlightStatus, resolveMealPlan, resolveTransferStatus } from './packageDiscovery.js';
import { createDay, createEmptyDraft } from './itineraryBuilder.js';
import { slugify } from './travelSchema.js';
import { REGION_COORDINATES } from '../data/verifiedCoordinates.js';

const STAY_PREF_OPTIONS = new Set([
  'Standard Stay',
  'Premium Stay',
  'Luxury Stay',
  'Heritage Property',
  'Resort',
  'Homestay',
  'Budget Stay',
  'Need Accommodation',
]);

/**
 * Normalizes and validates a route slug, rejecting traversal/empty/invalid forms.
 */
export function normalizePackageSlug(rawSlug) {
  if (typeof rawSlug !== 'string') return '';
  let decoded = rawSlug;
  try {
    decoded = decodeURIComponent(rawSlug);
  } catch {
    return '';
  }
  const trimmed = decoded.trim().toLowerCase();
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    return '';
  }
  return /^[a-z0-9-]+$/.test(trimmed) ? trimmed : '';
}

function parseDayNumber(label, fallbackIndex) {
  const m = String(label || '').match(/(\d+)/);
  return m ? Number(m[1]) : fallbackIndex + 1;
}

function inferCityForDay(dayTitle, dayDesc, resolvedDestinations, cities) {
  const text = `${dayTitle} ${dayDesc}`.toLowerCase();
  const matchedCity = cities.find((c) => {
    const n = c.name.toLowerCase();
    return n.length >= 3 && new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text);
  });
  if (matchedCity) return matchedCity;
  return resolvedDestinations.find((d) => d.kind === 'city') || null;
}

function matchAttractionsInText(dayTitle, dayDesc, scopedAttractions, dayCityMatch) {
  const text = `${dayTitle} ${dayDesc}`.toLowerCase();
  const matched = [];
  const seenNames = new Set();
  // Prefer attractions belonging to the specific city mentioned in the day title/last city token
  const titleLower = String(dayTitle || '').toLowerCase();
  const ranked = [...scopedAttractions].sort((a, b) => {
    const aInTitle = a.cityName && titleLower.includes(a.cityName.toLowerCase()) ? 1 : 0;
    const bInTitle = b.cityName && titleLower.includes(b.cityName.toLowerCase()) ? 1 : 0;
    if (aInTitle !== bInTitle) return bInTitle - aInTitle;
    const aMatchesDay = dayCityMatch && a.citySlug === dayCityMatch.slug ? 1 : 0;
    const bMatchesDay = dayCityMatch && b.citySlug === dayCityMatch.slug ? 1 : 0;
    return bMatchesDay - aMatchesDay;
  });
  for (const attr of ranked) {
    const name = attr.name.toLowerCase();
    if (name.length < 5) continue;
    const core = name.split('(')[0].trim();
    if (core.length >= 5 && text.includes(core) && !seenNames.has(core)) {
      seenNames.add(core);
      matched.push({
        id: attr.id,
        name: attr.name,
        slug: attr.slug,
        cityName: attr.cityName,
        citySlug: attr.citySlug || slugify(attr.cityName || ''),
        stateName: attr.stateName,
        category: attr.category,
        description: attr.description || '',
      });
    }
  }
  return matched.slice(0, 6);
}

/**
 * Resolves a package detail model strictly from canonical records.
 * Returns null for unknown, empty, or invalid slugs (never falls back to another package).
 */
export function resolvePackageDetail(
  rawSlug,
  {
    rawPackages = [],
    states = [],
    cities = [],
    attractions = [],
    featuredDestinations = [],
    coordsMap = {},
  } = {}
) {
  const cleanSlug = normalizePackageSlug(rawSlug);
  if (!cleanSlug) return null;

  const entry = rawPackages.find((item) => {
    const rec = item?.raw || item;
    return rec?.slug === cleanSlug;
  });
  if (!entry) return null;

  const raw = entry.raw || entry;
  const kind = entry.kind === 'tier' || ['silver-getaway', 'gold-experience', 'platinum-journey'].includes(raw.slug)
    ? 'tier'
    : 'destination';
  const base = normalizeUnifiedPackage(raw, kind);

  const statesById = new Map(states.map((s) => [s.id, s]));
  const statesBySlug = new Map(states.map((s) => [s.slug, s]));
  const citiesBySlug = new Map(cities.map((c) => [c.slug, c]));
  const featuredBySlug = new Map(featuredDestinations.map((d) => [slugify(d.name), d]));

  // Resolve canonical destinationIds -> states, cities, featured destinations
  const resolvedDestinations = [];
  const missingRelationships = [];
  const stateIds = new Set();
  const cityIds = new Set();
  const seenDestKeys = new Set();

  for (const destId of base.destinationIds) {
    if (destId.startsWith('state:')) {
      const s = statesById.get(destId) || statesBySlug.get(destId.slice(6));
      if (!s) {
        missingRelationships.push(`Unresolved state reference: ${destId}`);
        continue;
      }
      stateIds.add(s.id);
      if (!seenDestKeys.has(s.id)) {
        seenDestKeys.add(s.id);
        resolvedDestinations.push({
          id: s.id,
          kind: 'state',
          name: s.name,
          slug: s.slug,
          region: s.region,
          administrativeType: s.administrativeType || 'State',
          image: s.imageRef || s.image || '',
          href: `/explore-india?state=${encodeURIComponent(s.name)}`,
        });
      }
    } else if (destId.startsWith('dest:')) {
      const dSlug = destId.slice(5);
      const feat = featuredBySlug.get(dSlug);
      const city = citiesBySlug.get(dSlug) || cities.find((c) => c.slug.startsWith(dSlug));
      const state = statesBySlug.get(dSlug);
      if (feat) {
        const key = `feat:${dSlug}`;
        if (!seenDestKeys.has(key)) {
          seenDestKeys.add(key);
          if (city) {
            cityIds.add(city.id);
            stateIds.add(city.stateId);
          } else if (state) {
            stateIds.add(state.id);
          }
          resolvedDestinations.push({
            id: key,
            kind: city ? 'city' : state ? 'state' : 'destination',
            featuredId: feat.id,
            name: feat.name,
            slug: dSlug,
            region: feat.region || '',
            stateName: feat.country || city?.stateName || state?.name || '',
            image: feat.image || city?.imageRef || state?.imageRef || '',
            href: `/destinations/${encodeURIComponent(dSlug)}`,
          });
        }
      } else if (city) {
        cityIds.add(city.id);
        stateIds.add(city.stateId);
        if (!seenDestKeys.has(city.id)) {
          seenDestKeys.add(city.id);
          resolvedDestinations.push({
            id: city.id,
            kind: 'city',
            name: city.name,
            slug: city.slug,
            stateName: city.stateName,
            image: city.imageRef || '',
            href: `/destinations/${encodeURIComponent(city.slug)}`,
          });
        }
      } else if (state) {
        stateIds.add(state.id);
        if (!seenDestKeys.has(state.id)) {
          seenDestKeys.add(state.id);
          resolvedDestinations.push({
            id: state.id,
            kind: 'state',
            name: state.name,
            slug: state.slug,
            region: state.region,
            image: state.imageRef || '',
            href: `/explore-india?state=${encodeURIComponent(state.name)}`,
          });
        }
      } else {
        missingRelationships.push(`Unresolved destination reference: ${destId}`);
      }
    }
  }

  // Deduplicate display Covered Regions by name (preferring /destinations/:slug links over generic state links)
  const dedupedDestinations = [];
  const seenDestNames = new Set();
  for (const dest of resolvedDestinations) {
    const nKey = dest.name.toLowerCase();
    if (seenDestNames.has(nKey)) continue;
    seenDestNames.add(nKey);
    dedupedDestinations.push(dest);
  }

  // Fallback label state match if no stateIds populated yet
  if (stateIds.size === 0 && base.destination) {
    const fallbackState = states.find((s) => s.name.toLowerCase() === base.destination.toLowerCase());
    if (fallbackState) stateIds.add(fallbackState.id);
  }

  const scopedAttractions = attractions.filter(
    (a) => cityIds.has(a.cityId) || stateIds.has(a.stateId)
  );
  const scopedCities = cities.filter((c) => cityIds.has(c.id) || stateIds.has(c.stateId));

  // Build structured day-wise itinerary with verified attraction linking
  const itineraryDays = base.itinerary.map((item, idx) => {
    const cityMatch = inferCityForDay(item.title || '', item.desc || '', dedupedDestinations, scopedCities);
    const matchedAttractions = matchAttractionsInText(item.title || '', item.desc || '', scopedAttractions, cityMatch);
    const descText = String(item.desc || '').toLowerCase();
    const mealHint = descText.includes('dinner') || descText.includes('lunch') || descText.includes('breakfast')
      ? [
          descText.includes('breakfast') ? 'Breakfast mentioned' : null,
          descText.includes('lunch') ? 'Lunch mentioned' : null,
          descText.includes('dinner') ? 'Dinner mentioned' : null,
        ].filter(Boolean).join(' · ')
      : null;
    return {
      dayNumber: parseDayNumber(item.day, idx),
      label: item.day || `Day ${idx + 1}`,
      title: item.title || `Day ${idx + 1}`,
      description: item.desc || '',
      cityName: cityMatch?.name || '',
      citySlug: cityMatch?.slug || '',
      stateName: cityMatch?.stateName || '',
      matchedAttractions,
      mealHint,
      accommodationNote: base.hotelTier
        ? `Category: ${base.hotelTier} (exact property confirmed in quotation)`
        : 'Confirmed during quotation',
      transportNote: resolveTransferStatus(base),
    };
  });

  // Collect distinct representative gallery items (package photo + resolved destination/state photos)
  const gallery = [];
  const seenSrc = new Set();
  const seenCaptions = new Set();
  const pushGallery = (src, caption, note) => {
    if (!src || seenSrc.has(src)) return;
    seenSrc.add(src);
    const uniqueCaption = seenCaptions.has(caption) ? `${caption} — regional view` : caption;
    seenCaptions.add(uniqueCaption);
    gallery.push({ src, caption: uniqueCaption, note });
  };
  pushGallery(base.image, `${base.name} — ${base.destination}`, 'Representative regional photograph (not a confirmed hotel or vehicle)');
  for (const dest of dedupedDestinations) {
    if (dest.image) {
      pushGallery(
        dest.image,
        dest.stateName && dest.stateName !== dest.name ? `${dest.name}, ${dest.stateName}` : dest.name,
        'Associated destination photograph from the Safar Hamara catalog'
      );
    }
  }

  // Verified WGS84 reference stops for map section (never fabricates coordinates or road distances)
  const geoStops = [];
  const seenGeo = new Set();
  for (const dest of resolvedDestinations) {
    const coordKey = dest.slug || slugify(dest.name);
    const pt =
      (dest.featuredId ? coordsMap[dest.featuredId] : null) ||
      coordsMap[coordKey] ||
      REGION_COORDINATES[coordKey] ||
      REGION_COORDINATES[slugify(dest.name)];
    if (pt && typeof pt.lat === 'number' && typeof pt.lng === 'number' && !seenGeo.has(`${pt.lat},${pt.lng}`)) {
      seenGeo.add(`${pt.lat},${pt.lng}`);
      geoStops.push({
        name: dest.name,
        lat: pt.lat,
        lng: pt.lng,
        place: pt.place || dest.name,
        href: dest.href,
      });
    }
  }

  // Honest highlights derived strictly from configured inclusions and itinerary outline
  const highlights = base.inclusions.length > 0
    ? base.inclusions
    : itineraryDays.map((d) => d.title).slice(0, 6);

  // Quick package summary facts (only non-empty configured fields)
  const quickFacts = [
    { key: 'duration', label: 'Duration', value: base.durationLabel },
    { key: 'destination', label: 'Destination', value: base.destination },
    { key: 'type', label: 'Tour Type', value: base.tripType },
    { key: 'kind', label: 'Offering', value: base.kindLabel },
    ...(base.hotelTier ? [{ key: 'stay', label: 'Accommodation', value: base.hotelTier }] : []),
    { key: 'meals', label: 'Meals', value: resolveMealPlan(base) },
    { key: 'transport', label: 'Transfers', value: resolveTransferStatus(base) },
    { key: 'customization', label: 'Customization', value: 'Fully customizable' },
  ];

  // Accommodation & Transport structured sections
  const accommodation = {
    category: base.hotelTier || 'Confirmed during quotation',
    nights: base.durationNights,
    mealPlan: resolveMealPlan(base),
    namedHotelsConfigured: false,
    note: 'Specific hotel names, room categories, and availability are verified and confirmed personally in your quotation based on travel dates and budget.',
  };

  const transport = {
    flights: resolveFlightStatus(base),
    transfers: resolveTransferStatus(base),
    transfersIncluded: base.transfersIncluded,
    flightsIncluded: base.flightsIncluded,
    note: 'Vehicle type, pickup point, railway/airport transfers, and intercity routing are finalized with you before confirmation.',
  };

  // Package-specific overview prose (original, factual, no fabricated promises)
  const destPhrase = base.destination === 'Multi-State'
    ? 'multiple Indian states and regions'
    : base.destination;
  const overviewText = base.description
    ? base.description
    : itineraryDays.length > 0
      ? `${base.name} is a ${base.durationLabel.toLowerCase()} ${base.tripType} itinerary spanning ${destPhrase}. Review the day-wise outline below, customize stops in our trip planner, or request a personalized quotation tailored to your dates and group size.`
      : `${base.name} is a ${base.durationLabel.toLowerCase()} ${base.tripType} focused on ${destPhrase}. Because itineraries are adapted to your travel season and pace, exact day-by-day plans, stays, and pricing are confirmed during your inquiry.`;

  // Package-specific factual FAQs (zero fabricated refund/cancellation/payment rules)
  const faqs = [
    {
      id: 'pkg-faq-customize',
      question: `Can I customize the ${base.name}?`,
      answer: `Yes. Use "Customize This Package" to open ${base.name} inside our trip planner, adjust duration, add or reorder attractions, or tell our team your preferred pace and stops during inquiry.`,
    },
    {
      id: 'pkg-faq-quote',
      question: `How is the ${base.name} priced?`,
      answer: 'This package is quoted personally on request rather than showing an automated fixed fare. Final pricing depends on travel dates, group size, accommodation category, and transport preferences.',
    },
    {
      id: 'pkg-faq-stay',
      question: 'Are specific hotels pre-assigned?',
      answer: base.hotelTier
        ? `This offering targets the "${base.hotelTier}" category, and exact property options are shared and confirmed in your quotation based on live availability for your dates.`
        : 'Hotel names and room configurations are recommended and finalized in your personalized quotation based on your preferences and dates.',
    },
    {
      id: 'pkg-faq-inclusions',
      question: 'What is included and excluded?',
      answer: 'Every configured inclusion is listed explicitly in the Inclusions section above. Any item not listed — including taxes, optional activities, entry fees, and unconfigured flights — is clarified clearly before you confirm anything.',
    },
    {
      id: 'pkg-faq-dates',
      question: 'Can I inquire with flexible travel dates?',
      answer: 'Yes. You can leave your dates flexible and still receive tailored itinerary options and an estimate from our team.',
    },
  ];

  // Related packages ranked by shared destinations, travel style, duration, or offering kind
  const relatedPackages = rawPackages
    .map((item) => normalizeUnifiedPackage(item.raw || item, item.kind))
    .filter((candidate) => candidate.slug !== base.slug)
    .map((candidate) => {
      let score = 0;
      const sharedDests = candidate.destinationIds.filter((d) => base.destinationIds.includes(d)).length;
      score += sharedDests * 5;
      if (candidate.destination.toLowerCase() === base.destination.toLowerCase()) score += 4;
      if (candidate.style === base.style) score += 3;
      if (candidate.kind === base.kind) score += 1;
      if (
        typeof candidate.durationDays === 'number' &&
        typeof base.durationDays === 'number' &&
        Math.abs(candidate.durationDays - base.durationDays) <= 2
      ) {
        score += 1;
      }
      return { candidate, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name))
    .slice(0, 3)
    .map(({ candidate }) => candidate);

  // Detect any legacy inclusion flags needing business confirmation
  const auditNotices = [];
  if (base.inclusions.some((inc) => /insurance/i.test(inc))) {
    auditNotices.push('Verify travel insurance coverage wording with business owner before publishing final terms.');
  }
  if (base.inclusions.some((inc) => /helicopter|yacht|unlimited|butler/i.test(inc))) {
    auditNotices.push('Confirm availability and scope of premium inclusions during quotation.');
  }

  return {
    ...base,
    overviewText,
    highlights,
    quickFacts,
    resolvedDestinations: dedupedDestinations,
    itineraryDays,
    gallery,
    geoStops,
    accommodation,
    transport,
    pricing: {
      status: 'Request Personalized Quote',
      verified: false,
      amount: null,
      currency: null,
      note: 'No fixed fare is published online. Pricing depends on travel dates, traveler count, room configuration, and transport preferences.',
    },
    faqs,
    relatedPackages,
    missingRelationships,
    auditNotices,
    allAttractionIds: [...new Set(itineraryDays.flatMap((d) => d.matchedAttractions.map((a) => a.id)))],
    resolvedStateIds: [...stateIds],
    resolvedCityIds: [...cityIds],
  };
}

/**
 * Builds package-specific SEO metadata (zero invented prices/availability in meta tags).
 */
export function buildPackageSeo(model, websiteUrl = 'https://safar-hamara-travel.vercel.app') {
  const baseUrl = String(websiteUrl || '').replace(/\/+$/, '');
  if (!model) {
    return {
      title: 'Package Not Found | Safar Hamara',
      description: 'The requested tour package could not be found. Browse our curated Indian tour packages or build a custom itinerary.',
      ogTitle: 'Package Not Found | Safar Hamara',
      ogDescription: 'Explore Safar Hamara tour packages across India.',
      ogImage: `${baseUrl}/images/social/og-1200x630.jpg`,
      canonicalUrl: '',
    };
  }
  const title = `${model.name} (${model.durationLabel}) | Safar Hamara`;
  const description = `${model.name}: ${model.durationLabel} ${model.tripType.toLowerCase()} in ${model.destination}. Review itinerary highlights, configured inclusions, and request a personalized quotation.`;
  const canonicalUrl = `${baseUrl}/packages/${encodeURIComponent(model.slug)}`;
  const ogImage = model.image ? `${baseUrl}${model.image}` : `${baseUrl}/images/social/og-1200x630.jpg`;
  return {
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage,
    canonicalUrl,
  };
}

/**
 * Builds a Contact inquiry URL preserving non-PII package preferences only.
 */
export function buildPackageInquiryUrl(slug, prefs = {}) {
  const params = new URLSearchParams();
  params.set('type', 'package');
  params.set('package', slug);
  if (prefs.flexible === true) params.set('flexible', '1');
  else if (prefs.date && /^\d{4}-\d{2}-\d{2}$/.test(prefs.date)) params.set('date', prefs.date);
  const travelers = Number(prefs.travelers);
  if (Number.isInteger(travelers) && travelers >= 1 && travelers <= 50) {
    params.set('travelers', String(travelers));
  }
  if (prefs.groupType && ['Solo', 'Couple', 'Family', 'Friends / Group'].includes(prefs.groupType)) {
    params.set('group', prefs.groupType);
  }
  if (prefs.stay && STAY_PREF_OPTIONS.has(prefs.stay)) {
    params.set('stay', prefs.stay);
  }
  return `/contact?${params.toString()}`;
}

/**
 * Builds an immutable Phase 14 TripPlanner draft seeded from a package detail model.
 * Never mutates the original package record.
 */
export function buildPackageDraftFromModel(model, { citiesById = new Map(), attractionsById = new Map() } = {}) {
  const safeDuration = Math.max(1, Math.min(21, model.durationDays || model.itineraryDays.length || 3));
  const draft = createEmptyDraft({
    title: `${model.name} (Custom)`,
    durationDays: safeDuration,
  });

  const cityIds = model.resolvedCityIds.filter((id) => citiesById.has(id));
  const matchedAttrIds = model.allAttractionIds.filter((id) => attractionsById.has(id));

  const days = Array.from({ length: safeDuration }, (_, i) => {
    const srcDay = model.itineraryDays[i];
    if (!srcDay) return createDay(i + 1);
    return createDay(i + 1, {
      cityName: srcDay.cityName,
      stateName: srcDay.stateName,
      attractionIds: srcDay.matchedAttractions.map((a) => a.id).filter((id) => attractionsById.has(id)),
      notes: `${srcDay.title}: ${srcDay.description}`.slice(0, 500),
    });
  });

  return {
    ...draft,
    sourcePackageSlug: model.slug,
    sourcePackageName: model.name,
    selectedStateIds: [...new Set(model.resolvedStateIds)],
    selectedCityIds: [...new Set(cityIds)],
    selectedAttractionIds: [...new Set(matchedAttrIds)],
    travelStyles: model.style ? [model.style] : [],
    days,
  };
}

export function buildPackagePdfFilename(name = 'package') {
  const slug = slugify(name || 'package') || 'tour-package';
  return `safar-hamara-${slug}-itinerary.pdf`;
}
