// Packages.jsx — Phase 15 Complete Tour Packages Listing & Comparison Experience.
// Unifies all 10 unique canonical records (3 Service Tiers + 7 Destination Packages),
// fixes legacy Kerala search omission & Silver meal contradiction, adds URL-persisted filters,
// honest "Request a Quote" pricing, max-3 comparison table, modal details, and FAQs.

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, Compass, Phone, Scale, Search, X } from 'lucide-react';
import { packages, addons, featuredPackages, featuredOffer } from '../data/packages.js';
import { ROUTES, buildContactUrl, buildPackageDetailUrl, buildPlanTripUrl } from '../config/routes.js';
import { telHref } from '../config/business.js';
import { STORAGE_KEYS, readStorage, writeStorage, isArrayOfStringsOrNumbers } from '../services/storageService.js';
import {
  MAX_COMPARE_PACKAGES,
  PACKAGE_DURATION_OPTIONS,
  PACKAGE_FAQS,
  PACKAGE_KIND_OPTIONS,
  PACKAGE_SORT_OPTIONS,
  buildUnifiedPackageCatalog,
  filterAndSortPackages,
  getPackageFilterOptions,
  parsePackageParams,
  serializePackageParams,
  toggleCompareSlug,
} from '../domain/packageDiscovery.js';
import SafeImage from '../components/SafeImage.jsx';
import { Container, Section, SectionHeader } from '../components/ui/Layout.jsx';
import { Button, ButtonLink } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Card.jsx';
import { Select } from '../components/ui/FormControls.jsx';
import { Accordion, FilterChip } from '../components/ui/Overlays.jsx';
import { EmptyResultState } from '../components/ui/StatusStates.jsx';
import { Toast } from '../components/FeedbackState.jsx';
import PackageCard from '../components/packages/PackageCard.jsx';
import PackageComparison from '../components/packages/PackageComparison.jsx';
import PackageDetailModal from '../components/packages/PackageDetailModal.jsx';

export default function Packages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [detailPkg, setDetailPkg] = useState(null);
  const [compareSlugs, setCompareSlugs] = useState([]);
  const [toast, setToast] = useState(null);

  const [wishlist, setWishlist] = useState(() =>
    readStorage(STORAGE_KEYS.PACKAGE_WISHLIST, [], { validate: isArrayOfStringsOrNumbers })
  );

  const catalog = useMemo(
    () => buildUnifiedPackageCatalog({ packages, addons, featuredPackages, featuredOffer }),
    []
  );
  const filterOptions = useMemo(() => getPackageFilterOptions(catalog), [catalog]);
  const validStyles = useMemo(() => filterOptions.styles.map((s) => s.value), [filterOptions]);
  const validDestinations = filterOptions.destinations;

  const parsed = useMemo(
    () => parsePackageParams(searchParams, { validStyles, validDestinations }),
    [searchParams, validStyles, validDestinations]
  );

  // Buffered search prevents dropped characters during debounced URL writes
  const [searchInput, setSearchInput] = useState(parsed.q);
  const lastWrittenRef = useRef(parsed.q);
  const timerRef = useRef(null);

  useEffect(() => {
    if (parsed.q !== lastWrittenRef.current) {
      lastWrittenRef.current = parsed.q;
      setSearchInput(parsed.q);
    }
  }, [parsed.q]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const commitParams = useCallback(
    (patch, { replace = true } = {}) => {
      setSearchParams(
        (prev) => {
          const current = parsePackageParams(prev, { validStyles, validDestinations });
          const next = { ...current, ...patch };
          if ('q' in patch) lastWrittenRef.current = String(next.q || '').trim();
          return serializePackageParams(next);
        },
        { replace }
      );
    },
    [setSearchParams, validStyles, validDestinations]
  );

  const handleSearchChange = (value) => {
    setSearchInput(value);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => commitParams({ q: value }), 180);
  };

  const clearSearch = () => {
    clearTimeout(timerRef.current);
    setSearchInput('');
    commitParams({ q: '' });
  };

  const filtered = useMemo(
    () =>
      filterAndSortPackages(catalog, {
        q: searchInput,
        kind: parsed.kind,
        style: parsed.style,
        dest: parsed.dest,
        duration: parsed.duration,
        sort: parsed.sort,
      }),
    [catalog, searchInput, parsed.kind, parsed.style, parsed.dest, parsed.duration, parsed.sort]
  );

  const featuredJourney = useMemo(
    () => catalog.find((p) => p.slug === featuredOffer?.slug) || null,
    [catalog]
  );

  const comparedPackages = useMemo(
    () => compareSlugs.map((slug) => catalog.find((p) => p.slug === slug)).filter(Boolean),
    [compareSlugs, catalog]
  );

  const toggleSave = (slug) => {
    setWishlist((prev) => {
      const next = prev.includes(slug) ? prev.filter((x) => x !== slug) : [...prev, slug];
      writeStorage(STORAGE_KEYS.PACKAGE_WISHLIST, next);
      return next;
    });
  };

  const handleToggleCompare = (slug) => {
    const res = toggleCompareSlug(compareSlugs, slug, MAX_COMPARE_PACKAGES);
    if (res.limitReached) {
      setToast({
        message: `You can compare up to ${MAX_COMPARE_PACKAGES} packages at a time. Remove one first.`,
        type: 'error',
      });
      return;
    }
    setCompareSlugs(res.list);
  };

  const resetAll = () => {
    clearTimeout(timerRef.current);
    setSearchInput('');
    lastWrittenRef.current = '';
    commitParams({ q: '', kind: 'All', style: 'All', dest: 'All', duration: 'All', sort: 'recommended' }, { replace: false });
  };

  const activeChips = [
    ...(searchInput.trim() ? [{ key: 'q', label: `Search: "${searchInput.trim()}"`, clear: clearSearch }] : []),
    ...(parsed.kind !== 'All' ? [{ key: 'kind', label: PACKAGE_KIND_OPTIONS.find((k) => k.value === parsed.kind)?.label || parsed.kind, clear: () => commitParams({ kind: 'All' }, { replace: false }) }] : []),
    ...(parsed.style !== 'All' ? [{ key: 'style', label: parsed.style, clear: () => commitParams({ style: 'All' }, { replace: false }) }] : []),
    ...(parsed.dest !== 'All' ? [{ key: 'dest', label: parsed.dest, clear: () => commitParams({ dest: 'All' }, { replace: false }) }] : []),
    ...(parsed.duration !== 'All' ? [{ key: 'duration', label: PACKAGE_DURATION_OPTIONS.find((d) => d.value === parsed.duration)?.label || parsed.duration, clear: () => commitParams({ duration: 'All' }, { replace: false }) }] : []),
  ];

  const hasFilters = activeChips.length > 0;
  const tierCount = catalog.filter((p) => p.kind === 'tier').length;
  const destPkgCount = catalog.filter((p) => p.kind === 'destination').length;

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822]">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* 01–03. Breadcrumb, Compact Editorial Hero & Search */}
      <section className="relative bg-[#0B2722] text-[#F8F5EF] pt-[calc(var(--nav-h)+1.5rem)] pb-10 sm:pb-12 border-b border-[#E7BE7B]/25 overflow-hidden">
        <div className="absolute inset-0 z-0" aria-hidden="true">
          {featuredOffer?.image && (
            <SafeImage
              src={featuredOffer.image}
              alt=""
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className="w-full h-full object-cover opacity-28"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(120deg, rgba(11,39,34,0.96) 0%, rgba(18,61,54,0.84) 55%, rgba(11,39,34,0.95) 100%)',
            }}
          />
        </div>

        <Container className="relative z-10">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#D6E4DB]/90">
              <li><Link to={ROUTES.HOME} className="hover:text-[#E7BE7B]">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" /></li>
              <li><span aria-current="page" className="font-semibold text-[#E7BE7B]">Tour Packages</span></li>
            </ol>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7">
            <div className="max-w-2xl space-y-3">
              <p className="type-eyebrow text-[#E7BE7B] inline-flex items-center gap-2">
                <span aria-hidden="true" className="w-6 h-px bg-[#E7BE7B]" />
                {tierCount} Service Tiers · {destPkgCount} Destination Packages
              </p>
              <h1
                className="font-bold text-[#F8F5EF] tracking-tight [text-wrap:balance]"
                style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h1)', lineHeight: 1.1 }}
              >
                Extraordinary journeys, thoughtfully planned.
              </h1>
              <p className="text-sm sm:text-base text-[#D6E4DB] leading-relaxed max-w-xl">
                Explore curated Indian travel offerings, compare configured inclusions side by side, or customize any trip with our team.
              </p>
            </div>

            <div className="w-full lg:max-w-md space-y-2.5">
              <label htmlFor="packages-search" className="sr-only">
                Search packages by destination, style, or name
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#E7BE7B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="packages-search"
                  type="text"
                  value={searchInput}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search Goa, Kerala, Rajasthan, heritage…"
                  className="w-full min-h-[48px] pl-11 pr-11 rounded-full bg-[#FFFDFA] text-[#172822] placeholder-[#566A62] text-sm font-medium border border-[#D9D5CC] focus:outline-none focus:border-[#E7BE7B] focus:ring-2 focus:ring-[#E7BE7B]/40"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear package search"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#E6EFE9] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="text-[11px] text-[#D6E4DB]/80">
                All offerings are inquiry-based — exact quotations are tailored to your dates &amp; travelers.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 04. Sticky Travel Category Navigation Strip */}
      <div className="bg-[#FFFDFA] border-b border-[#E4DFD5] sticky top-[var(--nav-h)] z-20">
        <Container className="py-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5" role="group" aria-label="Filter packages by travel style">
            {filterOptions.styles.map((opt) => (
              <FilterChip
                key={opt.value}
                active={parsed.style === opt.value}
                onClick={() => commitParams({ style: opt.value }, { replace: false })}
              >
                {opt.label} ({opt.count})
              </FilterChip>
            ))}

            {compareSlugs.length > 0 && (
              <a
                href="#package-comparison"
                className="ml-auto min-h-[36px] px-4 rounded-full bg-[#E7BE7B] text-[#172822] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                Compare ({compareSlugs.length}/{MAX_COMPARE_PACKAGES})
              </a>
            )}
          </div>
        </Container>
      </div>

      {/* 05. Featured Journey (neutral label, zero fake countdowns or scarcity) */}
      {!hasFilters && featuredJourney && (
        <section aria-label="Featured Journey" className="pt-10 sm:pt-12">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#C3D4C9] bg-[#FFFDFA] shadow-[0_12px_32px_-12px_rgba(11,39,34,0.12)]">
              <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:min-h-[260px] bg-[#123D36] overflow-hidden">
                <SafeImage
                  src={featuredJourney.image}
                  alt={featuredJourney.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                  <Badge variant="gold">Featured Journey</Badge>
                </div>
              </div>
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center gap-4">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-1.5">{featuredJourney.destination} · {featuredJourney.style}</p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                    {featuredJourney.name}
                  </h2>
                  <p className="mt-2.5 text-sm text-[#455A52] leading-relaxed">
                    {featuredJourney.description || 'Personalized itinerary options available upon quotation.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <ButtonLink
                    to={buildContactUrl({ type: 'package', packageSlug: featuredJourney.slug })}
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Request a Quote
                  </ButtonLink>
                  <ButtonLink to={buildPackageDetailUrl(featuredJourney.slug)} variant="outline" size="sm">
                    View Details
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* 06 & 07. Filters, Sorting & Results Grid */}
      <Section tone="ivory" spacing="md">
        <div className="space-y-6">
          {/* Controls bar */}
          <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
            <div className="space-y-1">
              <label htmlFor="pkg-filter-kind" className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">
                Offering Type
              </label>
              <Select id="pkg-filter-kind" value={parsed.kind} onChange={(e) => commitParams({ kind: e.target.value }, { replace: false })} className="!min-h-[40px] !py-1.5 !text-xs font-semibold">
                {PACKAGE_KIND_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </div>

            <div className="space-y-1">
              <label htmlFor="pkg-filter-dest" className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">
                Destination
              </label>
              <Select id="pkg-filter-dest" value={parsed.dest} onChange={(e) => commitParams({ dest: e.target.value }, { replace: false })} className="!min-h-[40px] !py-1.5 !text-xs font-semibold">
                {validDestinations.map((d) => <option key={d} value={d}>{d === 'All' ? 'All Destinations' : d}</option>)}
              </Select>
            </div>

            <div className="space-y-1">
              <label htmlFor="pkg-filter-duration" className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">
                Duration
              </label>
              <Select id="pkg-filter-duration" value={parsed.duration} onChange={(e) => commitParams({ duration: e.target.value }, { replace: false })} className="!min-h-[40px] !py-1.5 !text-xs font-semibold">
                {PACKAGE_DURATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </div>

            <div className="space-y-1">
              <label htmlFor="pkg-sort" className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#566A62]">
                Sort By
              </label>
              <Select id="pkg-sort" value={parsed.sort} onChange={(e) => commitParams({ sort: e.target.value }, { replace: false })} className="!min-h-[40px] !py-1.5 !text-xs font-semibold">
                {PACKAGE_SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </div>
          </div>

          {/* Count + active filter chips */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#172822]" aria-live="polite">
              {filtered.length === 0
                ? 'No packages match your current filters'
                : `Showing ${filtered.length} package${filtered.length === 1 ? '' : 's'}`}
            </p>
            {hasFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.clear}
                    aria-label={`Remove filter ${chip.label}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6EFE9] border border-[#C3D4C9] text-xs font-semibold text-[#123D36] cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                ))}
                <button type="button" onClick={resetAll} className="text-xs font-semibold text-[#983E25] hover:underline cursor-pointer">
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Package Results Grid */}
          {filtered.length === 0 ? (
            <EmptyResultState
              title="No matching tour packages"
              description="Try clearing a filter or design a custom day-by-day itinerary tailored around your destinations and travel window."
              action={
                <div className="flex flex-wrap justify-center gap-2.5">
                  <Button variant="primary" size="sm" onClick={resetAll}>Clear All Filters</Button>
                  <ButtonLink to={ROUTES.PLAN_TRIP} variant="outline" size="sm" leftIcon={<Compass className="w-3.5 h-3.5" />}>
                    Build Custom Itinerary
                  </ButtonLink>
                </div>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((pkg) => (
                <PackageCard
                  key={pkg.slug}
                  pkg={pkg}
                  isSaved={wishlist.includes(pkg.slug)}
                  isCompared={compareSlugs.includes(pkg.slug)}
                  onToggleSave={toggleSave}
                  onToggleCompare={handleToggleCompare}
                  onOpenDetails={(p) => setDetailPkg(p)}
                />
              ))}
            </div>
          )}

          {/* 08. Side-by-Side Comparison Table */}
          <PackageComparison
            comparedPackages={comparedPackages}
            onRemove={(slug) => setCompareSlugs((prev) => prev.filter((s) => s !== slug))}
            onClearAll={() => setCompareSlugs([])}
          />
        </div>
      </Section>

      {/* 09. Custom Trip Builder Integration */}
      <Section tone="forest" spacing="lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="max-w-xl space-y-2.5">
            <p className="type-eyebrow text-[#E7BE7B]">Tailor-Made Travel</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#F8F5EF] leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
              Create a journey that&apos;s entirely yours.
            </h2>
            <p className="text-sm sm:text-base text-[#D6E4DB] leading-relaxed">
              Mix multiple Indian states, cities, and attractions in our interactive itinerary builder, or share your travel style for a personalized quote.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <ButtonLink to={buildPlanTripUrl()} variant="gold" size="md" leftIcon={<Compass className="w-4 h-4" />}>
              Build Custom Itinerary
            </ButtonLink>
            <ButtonLink to={buildContactUrl({ type: 'custom' })} variant="outline-inverse" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Request Personalized Quote
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* 10. Package FAQs */}
      <Section tone="sage" spacing="md">
        <SectionHeader
          eyebrow="Planning Questions"
          title="Frequently asked"
          accent="questions."
          align="center"
        />
        <div className="max-w-3xl mx-auto">
          <Accordion items={PACKAGE_FAQS} defaultOpenIndex={0} />
        </div>
      </Section>

      {/* 11. Final Conversion Strip */}
      <Section tone="ivory" spacing="md">
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1 max-w-lg">
            <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
              Need help choosing between tiers?
            </h2>
            <p className="text-sm text-[#455A52]">
              Speak directly with our team to compare stays, transport, and inclusions for your dates.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <ButtonLink to={buildContactUrl({ type: 'general' })} variant="primary" size="md">
              Send an Inquiry
            </ButtonLink>
            <ButtonLink href={telHref} variant="outline" size="md" leftIcon={<Phone className="w-4 h-4" />}>
              Call Us
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* Package Details Modal */}
      <PackageDetailModal
        pkg={detailPkg}
        open={Boolean(detailPkg)}
        onClose={() => setDetailPkg(null)}
      />
    </div>
  );
}
