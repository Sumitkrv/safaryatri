// Global Route-Aware SEO Manager (Phase 23).
// Updates <title>, description, robots, canonical, Open Graph, Twitter cards,
// and page-level JSON-LD (FAQPage / BreadcrumbList) for static, utility, and protected routes.
// Rich dynamic detail pages (/destinations/:slug, /packages/:slug) manage their own record metadata & schema.

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SEO_DEFAULTS, getRouteSeo, normalizeCanonicalUrl } from '../config/seo.js';
import { buildBreadcrumbSchema, buildFaqPageSchema } from '../domain/structuredData.js';
import { ALL_FAQS, HOME_FAQ_IDS, CONTACT_FAQ_IDS, getFaqsByIds } from '../data/faqs.js';
import { setCanonicalLink, setJsonLdScript, setMetaTag } from '../utils/seoDom.js';

const BREADCRUMB_LABELS = {
  '/destinations': 'Destinations',
  '/explore-india': 'Explore India',
  '/plan-your-trip': 'Custom Itinerary Builder',
  '/packages': 'Tour Packages',
  '/about': 'About Us',
  '/contact': 'Contact Us',
  '/faqs': 'FAQs',
};

export default function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const clean = pathname.replace(/\/+$/, '') || '/';
    // Let detail pages own record-specific tags and JSON-LD without racing.
    if (clean.startsWith('/destinations/') || clean.startsWith('/packages/')) {
      return undefined;
    }

    const seo = getRouteSeo(clean);
    if (!seo) {
      // Legacy /destination/:slug city planner pages canonicalize cleanly without duplicating index clutter.
      if (clean.startsWith('/destination/')) {
        const cleanups = [
          setMetaTag('meta[name="robots"]', 'name', 'robots', 'noindex, follow'),
          setCanonicalLink(normalizeCanonicalUrl(clean)),
        ];
        return () => cleanups.forEach((fn) => fn());
      }
      return undefined;
    }

    const prevTitle = document.title;
    document.title = seo.title;

    const cleanups = [
      setMetaTag('meta[name="description"]', 'name', 'description', seo.description),
      setMetaTag('meta[name="robots"]', 'name', 'robots', seo.robots),
      setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', SEO_DEFAULTS.siteName),
      setMetaTag('meta[property="og:type"]', 'property', 'og:type', seo.ogType || 'website'),
      setMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.ogTitle),
      setMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.ogDescription),
      setMetaTag('meta[property="og:image"]', 'property', 'og:image', seo.ogImage),
      setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', seo.ogTitle),
      setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', seo.ogDescription),
      setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', seo.ogImage),
      setCanonicalLink(seo.canonicalUrl),
    ];

    if (seo.canonicalUrl) {
      cleanups.push(setMetaTag('meta[property="og:url"]', 'property', 'og:url', seo.canonicalUrl));
    }

    const graphNodes = [];
    if (BREADCRUMB_LABELS[clean]) {
      const bc = buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: BREADCRUMB_LABELS[clean], path: clean },
      ]);
      if (bc) graphNodes.push(bc);
    }

    if (clean === '/') {
      const faq = buildFaqPageSchema(getFaqsByIds(HOME_FAQ_IDS));
      if (faq) graphNodes.push(faq);
    } else if (clean === '/contact') {
      const faq = buildFaqPageSchema(getFaqsByIds(CONTACT_FAQ_IDS));
      if (faq) graphNodes.push(faq);
    } else if (clean === '/faqs') {
      const faq = buildFaqPageSchema(ALL_FAQS);
      if (faq) graphNodes.push(faq);
    }

    if (graphNodes.length > 0) {
      cleanups.push(
        setJsonLdScript('sh-page-jsonld', graphNodes.length === 1 ? graphNodes[0] : { '@context': 'https://schema.org', '@graph': graphNodes })
      );
    } else {
      cleanups.push(setJsonLdScript('sh-page-jsonld', null));
    }

    return () => {
      document.title = prevTitle;
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return null;
}
