// Reusable Individual Tour Package Detail Page (/packages/:slug, Phase 16).
// Dynamically serves all canonical package records with zero duplicated per-package pages.
// Honest quotation pricing, zero invented discounts/urgency/hotel names, accessible gallery & accordions.

import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Car,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Heart,
  Info,
  MapPin,
  Plane,
  Share2,
  ShieldAlert,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { allPackageRecords } from '../data/packages.js';
import featuredDestinations from '../data/featuredDestinations.js';
import { travelCatalog } from '../data/travelCatalog.js';
import { BUSINESS, telHref } from '../config/business.js';
import {
  ROUTES,
  buildContactUrl,
  buildInquiryUrl,
  buildPackageDetailUrl,
  buildPlanTripUrl,
} from '../config/routes.js';
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  isArrayOfStringsOrNumbers,
} from '../services/storageService.js';
import { DESTINATION_COORDS, buildOpenStreetMapUrl } from '../domain/destinationMapData.js';
import {
  buildPackageSeo,
  resolvePackageDetail,
} from '../domain/packageDetail.js';
import { downloadPackageItineraryPDF } from '../utils/generatePackagePDF.js';
import { setMetaTag, setCanonicalLink, setJsonLdScript } from '../utils/seoDom.js';
import { buildBreadcrumbSchema, buildTouristTripSchema, buildFaqPageSchema } from '../domain/structuredData.js';
import { SEO_DEFAULTS } from '../config/seo.js';
import SafeImage from '../components/SafeImage.jsx';
import { Container, Section } from '../components/ui/Layout.jsx';
import { Button, ButtonLink } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Card.jsx';
import { Accordion } from '../components/ui/Overlays.jsx';
import PackageSectionNav from '../components/package-detail/PackageSectionNav.jsx';
import PackageGallery from '../components/package-detail/PackageGallery.jsx';
import PackageItinerary from '../components/package-detail/PackageItinerary.jsx';
import { PackageInquiryPanel, PackageMobileBar } from '../components/package-detail/PackageInquiryPanel.jsx';

export default function PackageDetailPage() {
  const { slug } = useParams();
  const [shareStatus, setShareStatus] = useState('');
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  const model = useMemo(
    () =>
      resolvePackageDetail(slug, {
        rawPackages: allPackageRecords,
        states: travelCatalog.states,
        cities: travelCatalog.cities,
        attractions: travelCatalog.attractions,
        featuredDestinations,
        coordsMap: DESTINATION_COORDS,
      }),
    [slug]
  );

  const [wishlist, setWishlist] = useState(() =>
    readStorage(STORAGE_KEYS.PACKAGE_WISHLIST, [], { validate: isArrayOfStringsOrNumbers })
  );

  useEffect(() => {
    setShareStatus('');
  }, [slug]);

  useEffect(() => {
    const seo = buildPackageSeo(model, BUSINESS.websiteUrl);
    const prevTitle = document.title;
    document.title = seo.title;

    const cleanups = [
      setMetaTag('meta[name="description"]', 'name', 'description', seo.description),
      setMetaTag('meta[name="robots"]', 'name', 'robots', model ? 'index, follow' : 'noindex, follow'),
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
        buildTouristTripSchema(model, BUSINESS.websiteUrl),
        buildBreadcrumbSchema(
          [
            { name: 'Home', path: '/' },
            { name: 'Tour Packages', path: '/packages' },
            { name: model.name, path: `/packages/${model.slug}` },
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
      cleanups.forEach((fn) => fn());
    };
  }, [model]);

  const sections = useMemo(() => {
    if (!model) return [];
    return [
      { id: 'overview', label: 'Overview' },
      ...(model.gallery.length > 0 ? [{ id: 'gallery', label: 'Gallery' }] : []),
      ...(model.itineraryDays.length > 0 ? [{ id: 'itinerary', label: 'Itinerary' }] : []),
      { id: 'stay-transport', label: 'Stay & Transport' },
      { id: 'inclusions', label: 'Inclusions' },
      ...(model.geoStops.length > 0 ? [{ id: 'route', label: 'Route Map' }] : []),
      { id: 'pricing', label: 'Quotation' },
      { id: 'faqs', label: 'FAQs' },
      ...(model.relatedPackages.length > 0 ? [{ id: 'related', label: 'Related' }] : []),
    ];
  }, [model]);

  // Lightweight IntersectionObserver highlights active sticky nav section
  useEffect(() => {
    if (!model || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [model, sections]);

  if (!model) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] pt-[calc(var(--nav-h)+3rem)] pb-24">
        <Container className="max-w-xl text-center">
          <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-8 sm:p-10 space-y-4 shadow-[0_12px_32px_-12px_rgba(11,39,34,0.1)]">
            <p className="type-eyebrow text-[#983E25]">Package Not Found</p>
            <h1
              className="text-3xl font-bold text-[#172822]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              We couldn&apos;t find that tour package
            </h1>
            <p className="text-sm text-[#455A52] leading-relaxed">
              The package link may be outdated or mistyped. Explore all available Safar Hamara tour packages or design a custom itinerary instead.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <ButtonLink to={ROUTES.PACKAGES} variant="primary" size="md">
                Browse Tour Packages
              </ButtonLink>
              <ButtonLink to={ROUTES.PLAN_TRIP} variant="outline" size="md" leftIcon={<Compass className="w-4 h-4" />}>
                Build Custom Itinerary
              </ButtonLink>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  const isSaved = wishlist.includes(model.slug);
  const toggleSave = () => {
    setWishlist((prev) => {
      const next = prev.includes(model.slug) ? prev.filter((x) => x !== model.slug) : [...prev, model.slug];
      writeStorage(STORAGE_KEYS.PACKAGE_WISHLIST, next);
      return next;
    });
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: model.name, text: model.overviewText, url: shareUrl });
        setShareStatus('Shared');
        return;
      } catch {
        // User cancelled or share unsupported
      }
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShareStatus('Link copied');
        return;
      } catch {
        setShareStatus('Copy link from address bar');
      }
    } else {
      setShareStatus('Copy link from address bar');
    }
  };

  const handleDownloadPdf = () => {
    setIsDownloadingPdf(true);
    try {
      downloadPackageItineraryPDF(model);
    } finally {
      setTimeout(() => setIsDownloadingPdf(false), 350);
    }
  };

  const primaryInquiryHref = buildInquiryUrl({ type: 'package', packageSlug: model.slug, prefs: { flexible: true } });
  const customizeHref = buildPlanTripUrl({ packageSlug: model.slug });

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822] pb-20 lg:pb-0">
      {/* ── 01 & 02. Breadcrumb + Cinematic Package Hero ── */}
      <section className="relative bg-[#0B2722] text-[#F8F5EF] pt-[calc(var(--nav-h)+1.5rem)] pb-12 sm:pb-16 border-b border-[#E7BE7B]/25 overflow-hidden">
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <SafeImage
            src={model.image}
            alt=""
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(115deg, rgba(11,39,34,0.95) 0%, rgba(18,61,54,0.78) 52%, rgba(11,39,34,0.9) 100%)',
            }}
          />
        </div>

        <Container className="relative z-10 space-y-6">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#D6E4DB]/90">
              <li><Link to={ROUTES.HOME} className="hover:text-[#E7BE7B]">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" /></li>
              <li><Link to={ROUTES.PACKAGES} className="hover:text-[#E7BE7B]">Tour Packages</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" /></li>
              <li><span aria-current="page" className="font-semibold text-[#E7BE7B]">{model.name}</span></li>
            </ol>
          </nav>

          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold">{model.kindLabel}</Badge>
              <Badge variant="sage">{model.style}</Badge>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7BE7B]">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {model.durationLabel}
              </span>
            </div>

            <h1
              className="font-bold text-[#F8F5EF] tracking-tight [text-wrap:balance]"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4.4vw, 3.25rem)', lineHeight: 1.08 }}
            >
              {model.name}
            </h1>

            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#E7BE7B]">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              {model.destination} · {model.tripType}
            </p>

            <p className="text-sm sm:text-base text-[#D6E4DB] leading-relaxed max-w-2xl">
              {model.overviewText}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ButtonLink
                to={primaryInquiryHref}
                variant="primary"
                size="md"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="focus-visible:outline-[#E7BE7B]"
              >
                Request Personalized Quote
              </ButtonLink>
              <ButtonLink
                to={customizeHref}
                variant="outline-inverse"
                size="md"
                leftIcon={<Compass className="w-4 h-4" />}
              >
                Customize This Package
              </ButtonLink>
              <button
                type="button"
                onClick={toggleSave}
                aria-pressed={isSaved}
                aria-label={isSaved ? `Remove ${model.name} from saved packages` : `Save ${model.name}`}
                className={`min-h-[42px] px-4 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isSaved
                    ? 'bg-[#B64E32] border-[#B64E32] text-white'
                    : 'bg-[#F8F5EF]/10 border-[#E7BE7B]/40 text-[#F8F5EF] hover:bg-[#F8F5EF]/20'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[42px] px-4 rounded-full text-xs font-semibold border bg-[#F8F5EF]/10 border-[#E7BE7B]/40 text-[#F8F5EF] hover:bg-[#F8F5EF]/20 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
                {shareStatus || 'Share'}
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 03. Quick Package Summary Facts Strip ── */}
      <section aria-label="Quick package summary" className="bg-[#E6EFE9] border-b border-[#C3D4C9]">
        <Container className="py-5">
          <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {model.quickFacts.map((fact) => (
              <div key={fact.key} className="min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#566A62]">
                  {fact.label}
                </dt>
                <dd className="text-sm font-bold text-[#172822] mt-0.5 leading-snug">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── 05. Sticky In-Page Navigation ── */}
      <PackageSectionNav sections={sections} activeId={activeSection} />

      {/* ── Main Content + Sticky Desktop Sidebar ── */}
      <Container className="py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-8 space-y-12 sm:space-y-14 min-w-0">
            {/* ── 06 & 07. Overview & Highlights ── */}
            <section id="overview" className="scroll-mt-36 space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1.5">Overview &amp; Highlights</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  About the {model.name}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#455A52] leading-relaxed">
                {model.overviewText}
              </p>

              {model.highlights.length > 0 && (
                <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 sm:p-6 space-y-3">
                  <h3 className="text-sm font-bold text-[#123D36] inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#983E25]" aria-hidden="true" />
                    Configured Highlights
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#455A52]">
                    {model.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {model.resolvedDestinations.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#566A62]">
                    Covered Regions:
                  </span>
                  {model.resolvedDestinations.map((dest) => (
                    <Link
                      key={dest.id}
                      to={dest.href}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#E6EFE9] border border-[#C3D4C9] text-[#123D36] hover:bg-[#D6E4DB] transition-colors"
                    >
                      <MapPin className="w-3 h-3 text-[#983E25]" aria-hidden="true" />
                      {dest.name}
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* ── 04. Photo Gallery ── */}
            {model.gallery.length > 0 && (
              <section id="gallery" className="scroll-mt-36 space-y-4">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-1.5">Visual Preview</p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                    Destination photography
                  </h2>
                </div>
                <PackageGallery items={model.gallery} packageName={model.name} />
              </section>
            )}

            {/* ── 08. Day-Wise Itinerary ── */}
            {model.itineraryDays.length > 0 && (
              <section id="itinerary" className="scroll-mt-36 space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="type-eyebrow text-[#983E25] mb-1.5">Day-by-Day Outline</p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                      Proposed itinerary
                    </h2>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadPdf}
                    disabled={isDownloadingPdf}
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                  >
                    {isDownloadingPdf ? 'Generating…' : 'Download PDF'}
                  </Button>
                </div>
                <PackageItinerary days={model.itineraryDays} />
              </section>
            )}

            {/* ── 09 & 10. Accommodation & Transportation ── */}
            <section id="stay-transport" className="scroll-mt-36 space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1.5">Logistics</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  Accommodation &amp; transportation
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <article className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#123D36]">
                    <BedDouble className="w-5 h-5" aria-hidden="true" />
                    <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                      Accommodation
                    </h3>
                  </div>
                  <dl className="space-y-2 text-sm text-[#455A52]">
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">Category</dt>
                      <dd className="font-semibold text-[#172822]">{model.accommodation.category}</dd>
                    </div>
                    {typeof model.accommodation.nights === 'number' && (
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">Nights</dt>
                        <dd className="font-semibold text-[#172822]">{model.accommodation.nights} Night{model.accommodation.nights === 1 ? '' : 's'}</dd>
                      </div>
                    )}
                    <div className="flex items-start gap-2 pt-1">
                      <Utensils className="w-4 h-4 text-[#983E25] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">Meal Plan</dt>
                        <dd className="font-semibold text-[#172822]">{model.accommodation.mealPlan}</dd>
                      </div>
                    </div>
                  </dl>
                  <p className="text-xs text-[#566A62] leading-relaxed pt-2 border-t border-[#ECE7DD]">
                    {model.accommodation.note}
                  </p>
                </article>

                <article className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#123D36]">
                    <Car className="w-5 h-5" aria-hidden="true" />
                    <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                      Transportation
                    </h3>
                  </div>
                  <dl className="space-y-2 text-sm text-[#455A52]">
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">Transfers</dt>
                      <dd className="font-semibold text-[#172822]">{model.transport.transfers}</dd>
                    </div>
                    <div className="flex items-start gap-2 pt-1">
                      <Plane className="w-4 h-4 text-[#983E25] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">Flights</dt>
                        <dd className="font-semibold text-[#172822]">{model.transport.flights}</dd>
                      </div>
                    </div>
                  </dl>
                  <p className="text-xs text-[#566A62] leading-relaxed pt-2 border-t border-[#ECE7DD]">
                    {model.transport.note}
                  </p>
                </article>
              </div>
            </section>

            {/* ── 11 & 12. Inclusions & Exclusions ── */}
            <section id="inclusions" className="scroll-mt-36 space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1.5">Transparency</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  Inclusions &amp; exclusions
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-[#E6EFE9] border border-[#C3D4C9] p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#123D36]">Configured Inclusions</h3>
                  {model.inclusions.length > 0 ? (
                    <ul className="space-y-2 text-sm text-[#172822]">
                      {model.inclusions.map((inc) => (
                        <li key={inc} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#455A52]">
                      Inclusions are tailored to your travel dates and confirmed inside your personalized quotation.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl bg-[#F9EFEA] border border-[#E5C9BC] p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#983E25]">Exclusions / Confirm on Quote</h3>
                  {model.exclusions.length > 0 ? (
                    <ul className="space-y-2 text-sm text-[#455A52] list-disc pl-5">
                      {model.exclusions.map((exc) => (
                        <li key={exc}>{exc}</li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="space-y-2 text-sm text-[#455A52] list-disc pl-5">
                      <li>Personal expenses, gratuities, and optional activities</li>
                      <li>Monument/activity entry fees unless confirmed in writing</li>
                      <li>Applicable taxes and unconfigured flights or rail tickets</li>
                      <li>Items not explicitly listed under Configured Inclusions</li>
                    </ul>
                  )}
                </div>
              </div>

              {model.auditNotices.length > 0 && (
                <p className="text-xs text-[#566A62] flex items-start gap-2 bg-[#FFFDFA] border border-[#E4DFD5] rounded-xl p-3.5">
                  <ShieldAlert className="w-4 h-4 text-[#983E25] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Exact scope, eligibility, and availability of special listed inclusions are confirmed in writing during quotation.</span>
                </p>
              )}
            </section>

            {/* ── 13. Verified Route & Destination Map References ── */}
            {model.geoStops.length > 0 && (
              <section id="route" className="scroll-mt-36 space-y-5">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-1.5">Geography</p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                    Destination coordinates &amp; map links
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {model.geoStops.map((stop) => (
                    <div
                      key={`${stop.lat}-${stop.lng}`}
                      className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-[#172822] inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#983E25]" aria-hidden="true" />
                          {stop.place}
                        </p>
                        <p className="text-xs font-mono text-[#566A62]">
                          {stop.lat.toFixed(4)}° N, {stop.lng.toFixed(4)}° E
                        </p>
                      </div>
                      <a
                        href={buildOpenStreetMapUrl(stop.lat, stop.lng, 10)}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#123D36] hover:text-[#983E25] shrink-0"
                      >
                        Map <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#566A62]">
                  Approximate WGS84 reference points only — not verified road routes or driving distances.
                </p>
              </section>
            )}

            {/* ── 14 & 15. Pricing Quotation & Customization Banner ── */}
            <section id="pricing" className="scroll-mt-36 space-y-5">
              <div className="rounded-2xl bg-[#123D36] text-[#F8F5EF] border border-[#E7BE7B]/40 p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-xl">
                    <p className="type-eyebrow text-[#E7BE7B] inline-flex items-center gap-2">
                      <Info className="w-3.5 h-3.5" aria-hidden="true" />
                      Transparent Quotation Policy
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#F8F5EF]" style={{ fontFamily: 'var(--font-display)' }}>
                      {model.pricing.status}
                    </h2>
                    <p className="text-sm text-[#D6E4DB] leading-relaxed">
                      {model.pricing.note}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <ButtonLink
                    to={primaryInquiryHref}
                    variant="primary"
                    size="md"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="focus-visible:outline-[#E7BE7B]"
                  >
                    Request Personalized Quote
                  </ButtonLink>
                  <ButtonLink
                    to={customizeHref}
                    variant="gold"
                    size="md"
                    leftIcon={<Compass className="w-4 h-4" />}
                  >
                    Customize This Package
                  </ButtonLink>
                  <Button
                    variant="outline-inverse"
                    size="md"
                    onClick={handleDownloadPdf}
                    disabled={isDownloadingPdf}
                    leftIcon={<Download className="w-4 h-4" />}
                  >
                    Download PDF Outline
                  </Button>
                </div>
              </div>
            </section>

            {/* ── 16. Package FAQs ── */}
            <section id="faqs" className="scroll-mt-36 space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1.5">Questions</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  Frequently asked questions
                </h2>
              </div>
              <Accordion items={model.faqs} defaultOpenIndex={0} />
            </section>

            {/* ── 17. Related Tour Packages ── */}
            {model.relatedPackages.length > 0 && (
              <section id="related" className="scroll-mt-36 space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="type-eyebrow text-[#983E25] mb-1.5">Explore More</p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                      Related tour packages
                    </h2>
                  </div>
                  <Link
                    to={ROUTES.PACKAGES}
                    className="text-xs font-bold text-[#123D36] hover:text-[#983E25] underline underline-offset-4"
                  >
                    Compare All Packages
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {model.relatedPackages.map((rel) => (
                    <article
                      key={rel.slug}
                      className="group flex flex-col rounded-2xl overflow-hidden bg-[#FFFDFA] border border-[#E4DFD5] hover:border-[#123D36] transition-colors shadow-[0_6px_18px_-8px_rgba(18,61,54,0.08)]"
                    >
                      <Link to={buildPackageDetailUrl(rel.slug)} className="block aspect-[16/10] bg-[#123D36] overflow-hidden relative">
                        <SafeImage
                          src={rel.image}
                          alt={rel.name}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/75 via-transparent to-transparent" aria-hidden="true" />
                        <span className="absolute bottom-2.5 left-3 right-3 text-[11px] font-bold uppercase tracking-[0.1em] text-[#E7BE7B]">
                          {rel.destination} · {rel.durationLabel}
                        </span>
                      </Link>
                      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#983E25]">
                            {rel.kindLabel}
                          </p>
                          <h3 className="text-lg font-bold text-[#172822] leading-snug mt-0.5" style={{ fontFamily: 'var(--font-display)' }}>
                            <Link to={buildPackageDetailUrl(rel.slug)} className="hover:text-[#123D36]">
                              {rel.name}
                            </Link>
                          </h3>
                        </div>
                        <ButtonLink
                          to={buildPackageDetailUrl(rel.slug)}
                          variant="outline"
                          size="sm"
                          fullWidth
                          rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                        >
                          View Package
                        </ButtonLink>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ── 17/18. Sticky Desktop Inquiry Sidebar ── */}
          <div className="lg:col-span-4 lg:self-stretch">
            <PackageInquiryPanel
              model={model}
              onDownloadPdf={handleDownloadPdf}
              isDownloadingPdf={isDownloadingPdf}
            />
          </div>
        </div>
      </Container>

      {/* ── 18. Final Conversion Strip ── */}
      <Section tone="sage" spacing="md">
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#C3D4C9] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-1.5">
            <p className="type-eyebrow text-[#983E25]">Ready When You Are</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
              Let&apos;s tailor the {model.name} for you.
            </h2>
            <p className="text-sm text-[#455A52]">
              Share your approximate travel dates, group size, and preferences — our team replies personally with options.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <ButtonLink to={primaryInquiryHref} variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Request a Quote
            </ButtonLink>
            <ButtonLink href={telHref} variant="outline" size="md">
              Call Us
            </ButtonLink>
            <ButtonLink to={buildContactUrl({ type: 'custom' })} variant="ghost" size="md">
              Custom Trip
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* Compact safe-area mobile conversion bar */}
      <PackageMobileBar model={model} />
    </div>
  );
}
