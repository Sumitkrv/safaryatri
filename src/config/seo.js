// Centralized Technical SEO Configuration & Metadata Registry (Phase 23).
// Every title, description, canonical, and robots directive derives from verified business data.
// Zero fabricated rankings, discounts, ratings, search volumes, or unapproved legal claims.

import { BUSINESS } from './business.js';

export const SEO_DEFAULTS = Object.freeze({
  siteName: 'Safar Hamara',
  siteUrl: BUSINESS.websiteUrl.replace(/\/+$/, ''),
  defaultTitle: 'Safar Hamara | India Tour Packages & Personalized Travel Planning',
  defaultDescription:
    'Discover India across 28 states and 8 Union Territories with curated tour packages, destination guides, and personalized custom itinerary planning.',
  defaultOgImage: `${BUSINESS.websiteUrl.replace(/\/+$/, '')}/images/social/og-1200x630.jpg`,
  locale: 'en_IN',
});

// Deterministic content baseline timestamp (update when meaningful content changes — never runtime new Date()).
export const SITEMAP_LASTMOD = '2026-12-29';

/**
 * Normalizes a pathname into a clean absolute canonical URL, stripping query strings,
 * hashes, tracking parameters, and redundant trailing slashes (preserving root `/`).
 */
export function normalizeCanonicalUrl(pathname = '/', siteUrl = SEO_DEFAULTS.siteUrl) {
  const base = String(siteUrl || SEO_DEFAULTS.siteUrl).replace(/\/+$/, '');
  const cleanPath = String(pathname || '/').split('?')[0].split('#')[0].trim() || '/';
  if (cleanPath === '/') return `${base}/`;
  const normalized = `/${cleanPath.replace(/^\/+|\/+$/g, '')}`;
  return `${base}${normalized}`;
}

export const PAGE_SEO = Object.freeze({
  '/': {
    title: 'Safar Hamara | India Tour Packages & Personalized Travel Planning',
    description:
      'Explore India across 28 states and 8 Union Territories. Browse destination guides, compare curated tour packages, build a custom itinerary, and request a personalized quotation.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/destinations': {
    title: 'India Destinations Guide | Top Places to Visit | Safar Hamara',
    description:
      'Browse curated Indian destinations across mountains, heritage cities, beaches, backwaters, and islands. Filter by region, season, and travel style.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/explore-india': {
    title: 'Explore India: 28 States, 8 Union Territories & Attractions | Safar Hamara',
    description:
      'Interactive guide spanning all 28 Indian states and 8 Union Territories. Discover cities and attractions, save places to your trip list, and export a PDF summary.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/plan-your-trip': {
    title: 'Custom India Itinerary Builder | Plan Your Trip | Safar Hamara',
    description:
      'Design a personalized multi-city India trip day by day. Choose destinations, attractions, dates, travelers, and stay preferences, then download a PDF or request a quote.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/packages': {
    title: 'India Tour Packages & Side-by-Side Comparison | Safar Hamara',
    description:
      'Compare curated India tour packages including Rajasthan heritage circuits, Kerala backwaters, Goa beach escapes, Kashmir, and Himalayan treks. Request a written quotation.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/about': {
    title: 'About Safar Hamara | Personalized India Travel Planning',
    description:
      'Learn how Safar Hamara approaches calm, transparent India travel planning with flexible itineraries, direct human support, and written quotations before commitment.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/contact': {
    title: 'Contact Safar Hamara | Trip Inquiries & Travel Support',
    description:
      'Contact Safar Hamara by phone, email, WhatsApp, or online inquiry form for custom India itineraries, package quotations, and direct travel planning assistance.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/faqs': {
    title: 'Travel Planning FAQs & Customer Support | Safar Hamara',
    description:
      'Find clear answers about custom itineraries, package quotations, booking steps, payments, accommodation, transport, and draft cancellation rules.',
    robots: 'index, follow',
    ogType: 'website',
  },
  '/photo-credits': {
    title: 'Photo Credits & Image Attributions | Safar Hamara',
    description:
      'Open-license Wikimedia Commons attributions and original brand editorial artwork disclosures for photographs displayed across Safar Hamara.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  // Draft legal pages — noindex until legally reviewed & signed off by the business owner.
  '/privacy-policy': {
    title: 'Privacy Policy (Draft) | Safar Hamara',
    description:
      'Draft overview of how Safar Hamara collects, handles, and protects inquiry and optional newsletter information pending formal legal review.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  '/terms-of-service': {
    title: 'Terms & Conditions (Draft) | Safar Hamara',
    description:
      'Draft website terms explaining informational travel guides, inquiry rules, and attribution requirements pending business owner and legal approval.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  '/booking-policy': {
    title: 'Booking Policy (Draft) | Safar Hamara',
    description:
      'Draft outline separating travel inquiries, written quotations, booking requests, and formal confirmations pending approved commercial terms.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  '/cancellation-policy': {
    title: 'Cancellation Policy (Draft) | Safar Hamara',
    description:
      'Draft cancellation guidelines distinguishing free inquiry withdrawal from confirmed booking terms pending approved fee slabs.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  '/refund-policy': {
    title: 'Refund Policy (Draft) | Safar Hamara',
    description:
      'Draft refund overview reflecting zero online website payment collection and pending approved refund timelines.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  '/cookie-policy': {
    title: 'Cookie & Browser Storage Policy (Draft) | Safar Hamara',
    description:
      'Technical inventory of essential staff session cookies and local convenience storage keys used by Safar Hamara.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  // Non-indexable utility, inquiry, and protected administrative routes.
  '/search': {
    title: 'Search Destinations | Safar Hamara',
    description: 'Search Indian states, cities, and attractions across the Safar Hamara travel catalog.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  '/inquiry': {
    title: 'Trip Inquiry & Quotation Request | Safar Hamara',
    description: 'Submit a customized travel inquiry or quotation request directly to Safar Hamara.',
    robots: 'noindex, follow',
    ogType: 'website',
  },
  '/admin/login': {
    title: 'Staff Sign In | Safar Hamara',
    description: 'Protected staff authentication workspace.',
    robots: 'noindex, nofollow',
    ogType: 'website',
  },
  '/admin': {
    title: 'Admin CRM | Safar Hamara',
    description: 'Protected administrative lead management workspace.',
    robots: 'noindex, nofollow',
    ogType: 'website',
  },
});

export function getRouteSeo(pathname = '/') {
  const clean = String(pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  const direct = PAGE_SEO[clean];
  if (direct) {
    return {
      ...direct,
      canonicalUrl: direct.robots.includes('noindex') && clean.startsWith('/admin')
        ? ''
        : normalizeCanonicalUrl(clean),
      ogTitle: direct.title,
      ogDescription: direct.description,
      ogImage: SEO_DEFAULTS.defaultOgImage,
    };
  }
  if (clean.startsWith('/inquiry/')) {
    return {
      title: 'Trip Inquiry & Quotation Request | Safar Hamara',
      description: 'Submit a package or destination inquiry directly to Safar Hamara.',
      robots: 'noindex, follow',
      ogType: 'website',
      canonicalUrl: normalizeCanonicalUrl('/inquiry'),
      ogTitle: 'Trip Inquiry & Quotation Request | Safar Hamara',
      ogDescription: 'Submit a package or destination inquiry directly to Safar Hamara.',
      ogImage: SEO_DEFAULTS.defaultOgImage,
    };
  }
  if (clean.startsWith('/admin/')) {
    return {
      title: 'Staff Workspace | Safar Hamara',
      description: 'Protected administrative area.',
      robots: 'noindex, nofollow',
      ogType: 'website',
      canonicalUrl: '',
      ogTitle: 'Staff Workspace | Safar Hamara',
      ogDescription: 'Protected administrative area.',
      ogImage: SEO_DEFAULTS.defaultOgImage,
    };
  }
  return null;
}
