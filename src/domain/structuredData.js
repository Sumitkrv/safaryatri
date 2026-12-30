// Valid, Truthful Schema.org JSON-LD Structured Data Builders (Phase 23).
// Includes strictly verified business facts and visible catalog content.
// Zero fabricated aggregateRating, reviews, awards, foundingDate, addresses, or prices.

import { BUSINESS } from '../config/business.js';
import { SEO_DEFAULTS, normalizeCanonicalUrl } from '../config/seo.js';

export function buildOrganizationSchema(business = BUSINESS) {
  const siteUrl = String(business.websiteUrl || SEO_DEFAULTS.siteUrl).replace(/\/+$/, '');
  const sameAs = Object.entries(business.socialProfiles || {})
    .filter(([key, url]) => key !== 'whatsapp' && typeof url === 'string' && url.startsWith('https://'))
    .map(([, url]) => url);

  const schema = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'TravelAgency'],
    '@id': `${siteUrl}/#organization`,
    name: business.name,
    alternateName: business.shortName,
    url: `${siteUrl}/`,
    logo: `${siteUrl}/logo-256.png`,
    telephone: business.phoneE164,
    email: business.email,
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: business.phoneE164,
      email: business.email,
      contactType: 'customer support',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi'],
    },
  };

  if (business.verifiedAddresses?.length) {
    schema.address = business.verifiedAddresses[0];
  }
  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }
  return schema;
}

export function buildWebSiteSchema(siteUrl = SEO_DEFAULTS.siteUrl) {
  const base = String(siteUrl).replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#website`,
    name: SEO_DEFAULTS.siteName,
    url: `${base}/`,
    inLanguage: 'en-IN',
    publisher: { '@id': `${base}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${base}/search?destination={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(items = [], siteUrl = SEO_DEFAULTS.siteUrl) {
  const valid = items.filter((it) => it && it.name);
  if (valid.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: valid.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      ...(item.path ? { item: normalizeCanonicalUrl(item.path, siteUrl) } : {}),
    })),
  };
}

export function buildTouristDestinationSchema(model, siteUrl = SEO_DEFAULTS.siteUrl) {
  if (!model || !model.name || !model.slug) return null;
  const base = String(siteUrl).replace(/\/+$/, '');
  const canonicalUrl = `${base}/destinations/${encodeURIComponent(model.slug)}`;
  const imageUrl = model.heroImage
    ? (model.heroImage.startsWith('http') ? model.heroImage : `${base}${model.heroImage}`)
    : SEO_DEFAULTS.defaultOgImage;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: model.name,
    description: model.description || `Travel guide and custom trip planning for ${model.name}, India.`,
    url: canonicalUrl,
    image: imageUrl,
  };

  if (Number.isFinite(model.coords?.lat) && Number.isFinite(model.coords?.lng)) {
    schema.geo = {
      '@type': 'GeoCoordinates',
      latitude: model.coords.lat,
      longitude: model.coords.lng,
    };
  }

  if (Array.isArray(model.attractions) && model.attractions.length > 0) {
    schema.containsPlace = model.attractions.slice(0, 10).map((a) => ({
      '@type': 'TouristAttraction',
      name: a.name,
      ...(a.desc ? { description: a.desc } : {}),
    }));
  }

  return schema;
}

export function buildTouristTripSchema(model, siteUrl = SEO_DEFAULTS.siteUrl) {
  if (!model || !model.name || !model.slug) return null;
  const base = String(siteUrl).replace(/\/+$/, '');
  const canonicalUrl = `${base}/packages/${encodeURIComponent(model.slug)}`;
  const imageUrl = model.image
    ? (model.image.startsWith('http') ? model.image : `${base}${model.image}`)
    : SEO_DEFAULTS.defaultOgImage;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: model.name,
    description: `${model.name}: ${model.durationLabel} ${String(model.tripType || 'tour').toLowerCase()} in ${model.destination}.`,
    url: canonicalUrl,
    image: imageUrl,
    provider: { '@id': `${base}/#organization` },
  };

  if (Array.isArray(model.itinerary) && model.itinerary.length > 0) {
    schema.itinerary = {
      '@type': 'ItemList',
      numberOfItems: model.itinerary.length,
      itemListElement: model.itinerary.map((step, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: step.title || step.day || `Day ${idx + 1}`,
        ...(step.desc ? { description: step.desc } : {}),
      })),
    };
  }

  return schema;
}

export function buildFaqPageSchema(faqs = []) {
  const valid = faqs.filter((f) => f && f.question && f.answer);
  if (valid.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: valid.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}
