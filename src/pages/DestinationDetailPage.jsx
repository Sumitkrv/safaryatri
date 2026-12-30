// Reusable data-driven Individual Destination Detail Page (/destinations/:slug, Phase 11).
// Serves all featured destinations, states/UT entry, cities, and verified slug aliases.
// Zero fabricated prices, ratings, temperatures, visa rules, opening hours, or entry fees.

import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Heart,
  MapPin,
  Share2,
  Sun,
} from 'lucide-react';
import featuredDestinations from '../data/featuredDestinations.js';
import { travelCatalog } from '../data/travelCatalog.js';
import { BUSINESS, telHref } from '../config/business.js';
import {
  ROUTES,
  buildContactUrl,
  buildInquiryUrl,
  buildDestinationPageUrl,
  buildExploreStateUrl,
  buildPackageDetailUrl,
  buildPlanTripUrl,
} from '../config/routes.js';
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  isArrayOfStringsOrNumbers,
} from '../services/storageService.js';
import { sanitizeSavedIds } from '../domain/destinationFilters.js';
import {
  DESTINATION_COORDS,
  buildOpenStreetMapUrl,
} from '../domain/destinationMapData.js';
import {
  resolveDestinationDetail,
  buildDestinationSeo,
} from '../domain/destinationDetail.js';
import { slugify } from '../domain/travelSchema.js';
import { setMetaTag, setCanonicalLink, setJsonLdScript } from '../utils/seoDom.js';
import { buildBreadcrumbSchema, buildTouristDestinationSchema, buildFaqPageSchema } from '../domain/structuredData.js';
import { SEO_DEFAULTS } from '../config/seo.js';
import useTripSelection from '../hooks/useTripSelection.js';
import SafeImage from '../components/SafeImage.jsx';
import { Container } from '../components/ui/Layout.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { Badge, PackageCardShell } from '../components/ui/Card.jsx';
import { Accordion, Modal } from '../components/ui/Overlays.jsx';
import DestinationSectionNav from '../components/destination-detail/DestinationSectionNav.jsx';
import DestinationAttractions from '../components/destination-detail/DestinationAttractions.jsx';
import {
  DestinationSeasonCalendar,
  DestinationTransportCards,
} from '../components/destination-detail/DestinationSeasonAndTransport.jsx';
import {
  DestinationStickyPanel,
  DestinationMobileBar,
} from '../components/destination-detail/DestinationStickyPanel.jsx';

export default function DestinationDetailPage() {
  const { slug } = useParams();
  const [shareStatus, setShareStatus] = useState('');
  const [lightboxItem, setLightboxItem] = useState(null);

  const model = useMemo(
    () =>
      resolveDestinationDetail(slug, {
        featuredDestinations,
        states: travelCatalog.states,
        cities: travelCatalog.cities,
        attractions: travelCatalog.attractions,
        packages: travelCatalog.packages,
        coordsMap: DESTINATION_COORDS,
      }),
    [slug]
  );

  // Shared wishlist synchronized with /destinations
  const [wishlist, setWishlist] = useState(() =>
    sanitizeSavedIds(
      readStorage(STORAGE_KEYS.DESTINATION_WISHLIST, [], { validate: isArrayOfStringsOrNumbers }),
      featuredDestinations
    )
  );

  // Shared trip-builder attraction selection (canonical IDs, sessionStorage persisted)
  const { selectedPlaces, isSelected, togglePlace } = useTripSelection({ persist: true });

  // Reset transient feedback when route changes
  useEffect(() => {
    setShareStatus('');
    setLightboxItem(null);
  }, [slug]);

  // Dynamic SEO metadata + TouristDestination/Breadcrumb/FAQ JSON-LD + safe unmount cleanup
  useEffect(() => {
    const seo = buildDestinationSeo(model, BUSINESS.websiteUrl);
    const prevTitle = document.title;
    document.title = seo.title;

    const cleanups = [
      setMetaTag('meta[name="description"]', 'name', 'description', seo.description),
      setMetaTag('meta[name="robots"]', 'name', 'robots', seo.noindex ? 'noindex, follow' : 'index, follow'),
      setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', SEO_DEFAULTS.siteName),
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

    if (model) {
      const graph = [
        buildTouristDestinationSchema(model, BUSINESS.websiteUrl),
        buildBreadcrumbSchema(
          [
            { name: 'Home', path: '/' },
            { name: 'Destinations', path: '/destinations' },
            { name: model.name, path: `/destinations/${model.slug}` },
          ],
          BUSINESS.websiteUrl
        ),
        buildFaqPageSchema(model.faqs || []),
      ].filter(Boolean);
      cleanups.push(setJsonLdScript('sh-page-jsonld', { '@context': 'https://schema.org', '@graph': graph }));
    } else {
      cleanups.push(setJsonLdScript('sh-page-jsonld', null));
    }

    return () => {
      document.title = prevTitle;
      for (const fn of cleanups) fn();
    };
  }, [model]);

  if (!model) {
    return (
      <div className="min-h-[75vh] bg-[#F8F5EF] text-[#172822] pt-[calc(var(--nav-h)+3rem)] pb-20 flex items-center">
        <Container size="narrow">
          <div className="rounded-3xl bg-[#FFFDFA] border border-[#E4DFD5] p-8 sm:p-12 text-center shadow-[0_12px_32px_-12px_rgba(11,39,34,0.1)]">
            <p className="type-eyebrow text-[#983E25] mb-3">Destination Not Found</p>
            <h1
              className="text-3xl sm:text-4xl font-bold text-[#172822] tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              We couldn&apos;t find that destination.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#455A52] max-w-lg mx-auto leading-relaxed">
              The link may be outdated or misspelled. Explore our verified Indian destinations or browse every state and city in the India guide.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink to={ROUTES.DESTINATIONS} variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Browse Destinations
              </ButtonLink>
              <ButtonLink to={ROUTES.EXPLORE_INDIA} variant="outline" size="md" leftIcon={<Compass className="w-4 h-4" />}>
                Explore India Guide
              </ButtonLink>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  const isSaved = model.featuredId !== null && wishlist.includes(model.featuredId);
  const inquiryHref = buildInquiryUrl({ type: 'destination', destinationSlug: model.slug });
  const customHref = buildPlanTripUrl({ destination: model.slug });
  const osmUrl = model.geo ? buildOpenStreetMapUrl(model.geo.lat, model.geo.lng, 10) : null;

  const toggleSave = () => {
    if (model.featuredId === null) return;
    setWishlist((prev) => {
      const next = prev.includes(model.featuredId)
        ? prev.filter((id) => id !== model.featuredId)
        : [...prev, model.featuredId];
      const safe = sanitizeSavedIds(next, featuredDestinations);
      writeStorage(STORAGE_KEYS.DESTINATION_WISHLIST, safe);
      return safe;
    });
  };

  const handleShare = async () => {
    const shareUrl = `${BUSINESS.websiteUrl.replace(/\/$/, '')}${buildDestinationPageUrl(model.slug)}`;
    const shareData = {
      title: `${model.name} Travel Guide | ${BUSINESS.shortName}`,
      text: model.description || `Explore ${model.name} with ${BUSINESS.shortName}.`,
      url: shareUrl,
    };

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share(shareData);
        setShareStatus('Link shared');
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareStatus('Link copied');
        return;
      }
      setShareStatus('Copy URL from address bar');
    } catch (err) {
      // Never claim success when user cancels share dialog or clipboard is blocked.
      if (err?.name === 'AbortError') {
        setShareStatus('');
      } else {
        setShareStatus('Copy URL from address bar');
      }
    }
  };

  const presentSections = [
    { id: 'overview', label: 'Overview' },
    ...(model.attractions.length > 0 ? [{ id: 'attractions', label: 'Attractions' }] : []),
    ...(model.seasonCalendar.length > 0 ? [{ id: 'best-time', label: 'Best Time' }] : []),
    ...(model.transport ? [{ id: 'how-to-reach', label: 'How to Reach' }] : []),
    ...(model.itinerary.length > 0 ? [{ id: 'itinerary', label: 'Itinerary' }] : []),
    ...(model.gallery.length >= 2 ? [{ id: 'gallery', label: 'Gallery' }] : []),
    ...(model.geo && osmUrl ? [{ id: 'map', label: 'Location' }] : []),
    { id: 'packages', label: 'Packages' },
    ...(model.faqs.length > 0 ? [{ id: 'faqs', label: 'FAQs' }] : []),
    ...(model.relatedDestinations.length > 0 ? [{ id: 'related', label: 'Related' }] : []),
  ];

  const quickFacts = [
    model.durationDays ? { label: 'Suggested Duration', value: `${model.durationDays} Nights`, Icon: Clock } : null,
    model.bestSeason ? { label: 'Best Season', value: model.bestSeason, Icon: Sun } : null,
    model.category ? { label: 'Destination Type', value: model.category, Icon: Compass } : null,
    model.stateName ? { label: 'Region / State', value: model.stateName, Icon: MapPin } : null,
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822] pb-24 lg:pb-0">
      {/* ── 01 & 02. Breadcrumb + Cinematic Hero ── */}
      <section className="relative bg-[#0B2722] text-[#F8F5EF] pt-[calc(var(--nav-h)+1.5rem)] pb-12 sm:pb-16 lg:pb-20 overflow-hidden">
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <SafeImage
            src={model.heroImage}
            alt=""
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(120deg, rgba(11,39,34,0.95) 0%, rgba(18,61,54,0.78) 52%, rgba(11,39,34,0.92) 100%)',
            }}
          />
        </div>

        <Container className="relative z-10">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#D6E4DB]/90">
              <li>
                <Link to={ROUTES.HOME} className="hover:text-[#E7BE7B] transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" />
              </li>
              <li>
                <Link to={ROUTES.DESTINATIONS} className="hover:text-[#E7BE7B] transition-colors">
                  Destinations
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" />
              </li>
              <li>
                <span aria-current="page" className="font-semibold text-[#E7BE7B]">
                  {model.name}
                </span>
              </li>
            </ol>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="type-eyebrow text-[#E7BE7B] inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-6 h-px bg-[#E7BE7B]" />
              {model.region}
              {model.stateName && model.stateName !== model.name ? ` · ${model.stateName}` : ''}
            </p>

            <h1
              className="font-bold text-[#F8F5EF] tracking-tight [text-wrap:balance]"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-display)', lineHeight: 1.08 }}
            >
              {model.name}
            </h1>

            {model.description && (
              <p className="text-base sm:text-lg text-[#D6E4DB] leading-relaxed max-w-2xl">
                {model.description}
              </p>
            )}

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <ButtonLink
                to={inquiryHref}
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Plan My Trip
              </ButtonLink>

              {model.featuredId !== null && (
                <button
                  type="button"
                  onClick={toggleSave}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? `Remove ${model.name} from saved destinations` : `Save ${model.name} to saved destinations`}
                  className={`min-h-[44px] px-5 rounded-full text-sm font-semibold border inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B] ${
                    isSaved
                      ? 'bg-[#B64E32] border-[#B64E32] text-white'
                      : 'bg-[#0B2722]/65 border-[#E7BE7B]/55 text-[#F8F5EF] hover:bg-[#123D36]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="min-h-[44px] px-5 rounded-full text-sm font-semibold border border-[#E7BE7B]/45 bg-[#0B2722]/55 text-[#F8F5EF] hover:bg-[#123D36] inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
              >
                {shareStatus === 'Link copied' || shareStatus === 'Link shared' ? (
                  <Check className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
                ) : (
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{shareStatus || 'Share'}</span>
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 03. Quick Travel Information Bar ── */}
      {quickFacts.length > 0 && (
        <div className="bg-[#FFFDFA] border-b border-[#E4DFD5]">
          <Container>
            <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E4DFD5]">
              {quickFacts.map(({ label, value, Icon }) => (
                <div key={label} className="py-4 px-3 sm:px-5 first:pl-0 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#E6EFE9] text-[#123D36] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">
                      {label}
                    </dt>
                    <dd className="text-sm font-bold text-[#172822] mt-0.5 truncate">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Container>
        </div>
      )}

      {/* ── 05. Sticky In-Page Section Navigation ── */}
      <DestinationSectionNav sections={presentSections} />

      {/* ── Main Content + Sticky Desktop Conversion Sidebar ── */}
      <Container className="py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-10 xl:gap-12 items-start">
          <div className="min-w-0 space-y-16">
            {/* ── 04. Overview & Experiences ── */}
            <section id="overview" className="scroll-mt-36 space-y-6">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-2">Destination Overview</p>
                <h2
                  className="text-2xl sm:text-3xl font-bold text-[#172822]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Discover {model.name}
                </h2>
              </div>

              <p className="text-base text-[#455A52] leading-relaxed max-w-3xl">
                {model.description ||
                  `Explore ${model.name} in ${model.stateName} with a custom itinerary tailored around your pace, interests, and preferred travel season.`}
              </p>

              {model.experienceCategories.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#566A62]">
                    Featured Experience Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {model.experienceCategories.map((cat) => (
                      <Badge key={cat} variant="sage">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {model.relatedCities.length > 0 && (
                <div className="pt-2 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#566A62]">
                    Cities &amp; Towns in {model.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {model.relatedCities.map((city) => (
                      <Link
                        key={city.id}
                        to={buildDestinationPageUrl(city.slug)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFDFA] border border-[#D9D5CC] text-xs font-semibold text-[#172822] hover:border-[#123D36] hover:bg-[#E6EFE9] transition-colors"
                      >
                        <MapPin className="w-3 h-3 text-[#983E25]" aria-hidden="true" />
                        {city.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* ── 06. Top Attractions (integrated with useTripSelection) ── */}
            {model.attractions.length > 0 && (
              <section id="attractions" className="scroll-mt-36 space-y-6">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-2">Places to Visit</p>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Top attractions in {model.name}
                  </h2>
                  <p className="mt-2 text-sm text-[#455A52]">
                    Add places to your trip builder shortlist — your selections carry directly into Explore India and your inquiry.
                  </p>
                </div>

                <DestinationAttractions
                  attractions={model.attractions}
                  destinationName={model.name}
                  stateName={model.stateName}
                  selectedPlaces={selectedPlaces}
                  isSelected={isSelected}
                  onTogglePlace={togglePlace}
                />
              </section>
            )}

            {/* ── 08. Best Time to Visit ── */}
            {model.seasonCalendar.length > 0 && (
              <section id="best-time" className="scroll-mt-36 space-y-5">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-2">Seasonal Guide</p>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Best time to visit {model.name}
                  </h2>
                </div>
                <DestinationSeasonCalendar
                  bestSeason={model.bestSeason}
                  calendar={model.seasonCalendar}
                />
              </section>
            )}

            {/* ── 09. How to Reach ── */}
            {model.transport && (
              <section id="how-to-reach" className="scroll-mt-36 space-y-5">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-2">Connectivity</p>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    How to reach {model.name}
                  </h2>
                </div>
                <DestinationTransportCards transport={model.transport} />
              </section>
            )}

            {/* ── 10. Suggested Itinerary ── */}
            {model.itinerary.length > 0 && (
              <section id="itinerary" className="scroll-mt-36 space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="type-eyebrow text-[#983E25] mb-2">Sample Pacing</p>
                    <h2
                      className="text-2xl sm:text-3xl font-bold text-[#172822]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Suggested Itinerary
                    </h2>
                    <p className="mt-2 text-sm text-[#455A52]">
                      A starting outline built from verified attractions in our guide. Adjust days, stops, and stays before booking.
                    </p>
                  </div>
                  <ButtonLink to={customHref} variant="outline" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    Customize This Itinerary
                  </ButtonLink>
                </div>

                <ol className="space-y-4">
                  {model.itinerary.map((dayPlan) => (
                    <li
                      key={dayPlan.day}
                      className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6"
                    >
                      <div className="shrink-0">
                        <span className="inline-flex items-center justify-center rounded-full bg-[#123D36] text-[#E7BE7B] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.08em]">
                          Day {dayPlan.day}
                        </span>
                      </div>
                      <div className="min-w-0 space-y-3 flex-1">
                        <h3
                          className="text-lg font-bold text-[#172822]"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {dayPlan.title}
                        </h3>
                        <ul className="space-y-2">
                          {dayPlan.stops.map((stop) => (
                            <li key={stop.id} className="text-sm text-[#455A52] leading-relaxed">
                              <span className="font-semibold text-[#172822]">{stop.name}</span>
                              {stop.category ? (
                                <span className="text-xs text-[#566A62]"> · {stop.category}</span>
                              ) : null}
                              {stop.description ? (
                                <p className="text-xs text-[#566A62] mt-0.5">{stop.description}</p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* ── 11. Verified Gallery (rendered only when >=2 distinct verified assets exist) ── */}
            {model.gallery.length >= 2 && (
              <section id="gallery" className="scroll-mt-36 space-y-5">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-2">Photography</p>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Around {model.name}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {model.gallery.map((item) => (
                    <figure key={item.src} className="rounded-2xl overflow-hidden bg-[#123D36] border border-[#E4DFD5]">
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        aria-label={`View larger photo of ${item.label}`}
                        className="block w-full aspect-[16/10] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]"
                      >
                        <SafeImage
                          src={item.src}
                          alt={item.label}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                        />
                      </button>
                      <figcaption className="px-4 py-2.5 bg-[#FFFDFA] text-xs font-semibold text-[#455A52]">
                        {item.label}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* ── 12. Location & OpenStreetMap Coordinates ── */}
            {model.geo && osmUrl && (
              <section id="map" className="scroll-mt-36 space-y-5">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-2">Geography</p>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Location reference
                  </h2>
                </div>

                <div className="rounded-2xl bg-[#E6EFE9] border border-[#C3D4C9] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <p className="inline-flex items-center gap-2 text-sm font-bold text-[#123D36]">
                      <MapPin className="w-4 h-4 text-[#983E25]" aria-hidden="true" />
                      {model.geo.place || model.name}
                    </p>
                    <p className="text-xs font-mono text-[#455A52]">
                      WGS84: {model.geo.lat.toFixed(4)}° N, {model.geo.lng.toFixed(4)}° E
                    </p>
                    <p className="text-xs text-[#566A62]">
                      Approximate reference point only. Open external map for live routes and directions.
                    </p>
                  </div>
                  <ButtonLink
                    href={osmUrl}
                    external
                    variant="secondary"
                    size="sm"
                    rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
                    className="shrink-0"
                  >
                    Open in OpenStreetMap
                  </ButtonLink>
                </div>
              </section>
            )}

            {/* ── 13. Related Travel Packages ── */}
            <section id="packages" className="scroll-mt-36 space-y-6">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-2">Curated Options</p>
                <h2
                  className="text-2xl sm:text-3xl font-bold text-[#172822]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Tour packages for {model.name}
                </h2>
              </div>

              {model.relatedPackages.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {model.relatedPackages.map((pkg) => {
                    const inclusions = pkg.inclusions || pkg.features || [];
                    return (
                      <PackageCardShell
                        key={pkg.id || pkg.slug}
                        image={pkg.image}
                        alt={pkg.name}
                        eyebrow={pkg.tripType || pkg.style || 'Custom Package'}
                        title={pkg.name}
                        duration={pkg.durationText || (pkg.durationDays ? `${pkg.durationDays} Days` : '')}
                        badge={pkg.style ? <Badge variant="gold">{pkg.style}</Badge> : null}
                        highlights={
                          inclusions.length > 0 ? (
                            <ul className="space-y-1.5 text-xs">
                              {inclusions.slice(0, 4).map((inc) => (
                                <li key={inc} className="flex items-start gap-2">
                                  <Check className="w-3.5 h-3.5 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
                                  <span>{inc}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs">Tailored itinerary available on request.</p>
                          )
                        }
                        footer={
                          <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <Link
                              to={buildPackageDetailUrl(pkg.slug)}
                              className="text-xs font-bold text-[#123D36] hover:text-[#983E25] underline underline-offset-4"
                            >
                              View Package
                            </Link>
                            <ButtonLink
                              to={buildContactUrl({ type: 'package', packageSlug: pkg.slug })}
                              variant="primary"
                              size="sm"
                              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                            >
                              Request a Quote
                            </ButtonLink>
                          </div>
                        }
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5 max-w-lg">
                    <h3
                      className="text-xl font-bold text-[#172822]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Custom {model.name} itinerary on request
                    </h3>
                    <p className="text-sm text-[#455A52] leading-relaxed">
                      We do not list a pre-set package strictly for {model.name} right now. Share your dates and preferences and we will prepare a personalized plan.
                    </p>
                  </div>
                  <ButtonLink
                    to={inquiryHref}
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    className="shrink-0"
                  >
                    Plan Custom Trip
                  </ButtonLink>
                </div>
              )}
            </section>

            {/* ── 14. Frequently Asked Questions ── */}
            {model.faqs.length > 0 && (
              <section id="faqs" className="scroll-mt-36 space-y-5">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-2">Common Questions</p>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Planning FAQs for {model.name}
                  </h2>
                </div>
                <Accordion items={model.faqs} defaultOpenIndex={0} />
              </section>
            )}

            {/* ── 15. Related Destinations ── */}
            {model.relatedDestinations.length > 0 && (
              <section id="related" className="scroll-mt-36 space-y-6">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-2">Keep Exploring</p>
                  <h2
                    className="text-2xl sm:text-3xl font-bold text-[#172822]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Related destinations
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {model.relatedDestinations.map((dest) => {
                    const destSlug = slugify(dest.name);
                    return (
                      <Link
                        key={dest.id}
                        to={buildDestinationPageUrl(destSlug)}
                        className="group rounded-2xl overflow-hidden bg-[#FFFDFA] border border-[#E4DFD5] hover:border-[#123D36] transition-colors flex flex-col"
                      >
                        <div className="relative aspect-[4/3] bg-[#123D36] overflow-hidden">
                          <SafeImage
                            src={dest.image}
                            alt={dest.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        </div>
                        <div className="p-4 flex flex-col flex-1 justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#983E25]">
                              {dest.country}
                            </p>
                            <h3
                              className="text-lg font-bold text-[#172822] mt-0.5"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              {dest.name}
                            </h3>
                          </div>
                          <p className="text-xs text-[#566A62] inline-flex items-center gap-1 font-semibold group-hover:text-[#123D36]">
                            Explore Destination <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* ── 16. Personalized Inquiry CTA ── */}
            <section className="rounded-2xl bg-[#123D36] text-[#F8F5EF] p-7 sm:p-9 border border-[#E7BE7B]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="max-w-lg space-y-2">
                <p className="type-eyebrow text-[#E7BE7B]">Personal Assistance</p>
                <h2
                  className="text-2xl sm:text-3xl font-bold leading-tight text-[#F8F5EF]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Ready to plan {model.name}?
                </h2>
                <p className="text-sm text-[#D6E4DB] leading-relaxed">
                  Send your preferred dates, group size, and wishlist. Exact quotes and stay options are shared personally before confirmation.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <ButtonLink to={inquiryHref} variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Plan My Trip
                </ButtonLink>
                <ButtonLink href={telHref} variant="outline-inverse" size="md">
                  Call Us
                </ButtonLink>
              </div>
            </section>
          </div>

          {/* Sticky Desktop Inquiry Sidebar */}
          <DestinationStickyPanel
            model={model}
            inquiryHref={inquiryHref}
            customHref={customHref}
          />
        </div>
      </Container>

      {/* Mobile Bottom Conversion Bar */}
      <DestinationMobileBar model={model} inquiryHref={inquiryHref} />

      {/* Accessible Gallery Lightbox */}
      <Modal
        open={Boolean(lightboxItem)}
        onClose={() => setLightboxItem(null)}
        title={lightboxItem?.label || model.name}
        maxWidth="max-w-3xl"
      >
        {lightboxItem && (
          <div className="rounded-xl overflow-hidden bg-[#123D36]">
            <SafeImage
              src={lightboxItem.src}
              alt={lightboxItem.label}
              className="w-full h-auto max-h-[68vh] object-contain"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
