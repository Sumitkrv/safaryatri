/**
 * Destinations.jsx — Phase 10 Advanced Destination Discovery
 * Connects centralized search/alias engine, grouped suggestions combobox, multi-select
 * AND/OR filters (region, style, duration in nights, travel season), URL-persisted state,
 * sanitized local favorites + Saved Destinations drawer, and WGS84-synchronized map view.
 */

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Compass,
  Grid as GridIcon,
  Heart,
  Map as MapIcon,
  Phone,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import destinations from '../data/featuredDestinations.js';
import { BANNER_IMAGE_MAP, DESTINATION_IMAGE_MAP } from '../data/imageManifest.js';
import { travelCatalog, getCatalogStats } from '../data/travelCatalog.js';
import {
  ROUTES,
  buildContactUrl,
  buildDestinationPageUrl,
} from '../config/routes.js';
import { telHref } from '../config/business.js';
import { STORAGE_KEYS, readStorage, writeStorage, isArrayOfStringsOrNumbers } from '../services/storageService.js';
import {
  DURATION_FILTER_OPTIONS,
  SEASON_OPTIONS,
  UI_SORT_OPTIONS,
  filterAndSortDestinations,
  parseDiscoveryParams,
  serializeDiscoveryParams,
  sanitizeSavedIds,
} from '../domain/destinationFilters.js';
import SafeImage from '../components/SafeImage.jsx';
import { Section, SectionHeader, Container } from '../components/ui/Layout.jsx';
import { Button, ButtonLink } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Card.jsx';
import { Select } from '../components/ui/FormControls.jsx';
import { Drawer } from '../components/ui/Overlays.jsx';
import { EmptyResultState } from '../components/ui/StatusStates.jsx';
import DestinationCard from '../components/destinations/DestinationCard.jsx';
import DestinationFilters from '../components/destinations/DestinationFilters.jsx';
import DestinationMapView from '../components/destinations/DestinationMapView.jsx';
import SearchCombobox from '../components/destinations/SearchCombobox.jsx';
import SavedDestinationsDrawer from '../components/destinations/SavedDestinationsDrawer.jsx';
import {
  REGION_OPTIONS,
  STYLE_OPTIONS,
  CURATED_COLLECTIONS,
  FEATURED_ESCAPE,
  getDestinationExploreHref,
} from '../components/destinations/destinationHelpers.js';

const stats = getCatalogStats();
const VALID_REGIONS = REGION_OPTIONS.filter((r) => r !== 'All');
const VALID_TAGS = STYLE_OPTIONS.filter((s) => s.value !== 'All').map((s) => s.value);

export default function Destinations() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [highlightedId, setHighlightedId] = useState(null);

  const [wishlist, setWishlist] = useState(() =>
    sanitizeSavedIds(
      readStorage(STORAGE_KEYS.DESTINATION_WISHLIST, [], { validate: isArrayOfStringsOrNumbers }),
      destinations
    )
  );

  // Parsed, validated, deduplicated URL state (single source of truth across refreshes & Back/Forward)
  const parsed = useMemo(
    () => parseDiscoveryParams(searchParams, { validRegions: VALID_REGIONS, validTags: VALID_TAGS }),
    [searchParams]
  );

  // Local buffered search input prevents dropped characters during debounced URL writes
  const [searchInput, setSearchInput] = useState(parsed.q);
  const lastWrittenQueryRef = useRef(parsed.q);
  const searchTimerRef = useRef(null);

  useEffect(() => {
    if (parsed.q !== lastWrittenQueryRef.current) {
      lastWrittenQueryRef.current = parsed.q;
      setSearchInput(parsed.q);
    }
  }, [parsed.q]);

  useEffect(() => () => clearTimeout(searchTimerRef.current), []);

  const commitState = useCallback(
    (patch, { replace = true } = {}) => {
      setSearchParams(
        (prev) => {
          const current = parseDiscoveryParams(prev, {
            validRegions: VALID_REGIONS,
            validTags: VALID_TAGS,
          });
          const next = { ...current, ...patch };
          if ('q' in patch) lastWrittenQueryRef.current = String(next.q || '').trim();
          return serializeDiscoveryParams(next);
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  const handleSearchChange = (value) => {
    setSearchInput(value);
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      commitState({ q: value });
    }, 180);
  };

  const clearSearch = () => {
    clearTimeout(searchTimerRef.current);
    setSearchInput('');
    commitState({ q: '' });
  };

  const handleSelectSuggestion = (item) => {
    if (item.type === 'destination') {
      navigate(getDestinationExploreHref(item.dest));
    } else if (item.type === 'category') {
      clearTimeout(searchTimerRef.current);
      setSearchInput('');
      commitState({ q: '', tags: [item.value], saved: false }, { replace: false });
    } else if (item.type === 'state') {
      navigate(buildDestinationPageUrl(item.slug));
    } else if (item.type === 'city') {
      navigate(buildDestinationPageUrl(item.slug));
    } else if (item.type === 'attraction') {
      navigate(buildDestinationPageUrl(item.citySlug));
    }
  };

  const toggleWishlist = (id, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setWishlist((prev) => {
      const updated = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      const safe = sanitizeSavedIds(updated, destinations);
      writeStorage(STORAGE_KEYS.DESTINATION_WISHLIST, safe);
      return safe;
    });
  };

  const clearWishlist = () => {
    setWishlist([]);
    writeStorage(STORAGE_KEYS.DESTINATION_WISHLIST, []);
    if (parsed.saved) commitState({ saved: false });
  };

  const toggleMulti = (key, currentList, value) => {
    const next = currentList.includes(value)
      ? currentList.filter((v) => v !== value)
      : [...currentList, value];
    commitState({ [key]: next }, { replace: false });
  };

  const filtered = useMemo(
    () =>
      filterAndSortDestinations(destinations, {
        searchQuery: searchInput,
        regions: parsed.regions,
        tags: parsed.tags,
        duration: parsed.duration,
        season: parsed.season,
        sortBy: parsed.sort,
        savedIds: parsed.saved ? wishlist : null,
      }),
    [searchInput, parsed.regions, parsed.tags, parsed.duration, parsed.season, parsed.sort, parsed.saved, wishlist]
  );

  // Saved destination objects for drawer
  const savedDestinations = useMemo(
    () => wishlist.map((id) => destinations.find((d) => d.id === id)).filter(Boolean),
    [wishlist]
  );

  // Catalog bundle passed into grouped SearchCombobox
  const searchCatalog = useMemo(
    () => ({
      destinations,
      states: travelCatalog.states,
      cities: travelCatalog.cities,
      attractions: travelCatalog.attractions,
    }),
    []
  );

  // Build individual dismissible active filter chips
  const activeChips = [
    ...(searchInput.trim() ? [{ key: 'q', label: `Search: "${searchInput.trim()}"`, clear: clearSearch }] : []),
    ...parsed.regions.map((r) => ({
      key: `region-${r}`,
      label: r,
      clear: () => commitState({ regions: parsed.regions.filter((x) => x !== r) }, { replace: false }),
    })),
    ...parsed.tags.map((t) => ({
      key: `tag-${t}`,
      label: t,
      clear: () => commitState({ tags: parsed.tags.filter((x) => x !== t) }, { replace: false }),
    })),
    ...(parsed.duration !== 'All'
      ? [{
          key: 'duration',
          label: DURATION_FILTER_OPTIONS.find((o) => o.value === parsed.duration)?.label || parsed.duration,
          clear: () => commitState({ duration: 'All' }, { replace: false }),
        }]
      : []),
    ...(parsed.season !== 'All'
      ? [{
          key: 'season',
          label: SEASON_OPTIONS.find((o) => o.value === parsed.season)?.label || parsed.season,
          clear: () => commitState({ season: 'All' }, { replace: false }),
        }]
      : []),
    ...(parsed.saved ? [{ key: 'saved', label: 'Saved Only', clear: () => commitState({ saved: false }, { replace: false }) }] : []),
  ];

  const hasFilters = activeChips.length > 0;

  const clearAllFilters = () => {
    clearTimeout(searchTimerRef.current);
    setSearchInput('');
    lastWrittenQueryRef.current = '';
    setSelectedMarker(null);
    commitState(
      { q: '', regions: [], tags: [], duration: 'All', season: 'All', sort: 'recommended', saved: false },
      { replace: false }
    );
  };

  // Clear selected marker if active filters exclude it
  useEffect(() => {
    if (selectedMarker && !filtered.some((d) => d.id === selectedMarker)) {
      setSelectedMarker(null);
    }
  }, [filtered, selectedMarker]);

  const filterProps = {
    selectedRegions: parsed.regions,
    selectedTags: parsed.tags,
    selectedDuration: parsed.duration,
    selectedSeason: parsed.season,
    showSavedOnly: parsed.saved,
    savedCount: wishlist.length,
    hasFilters,
    resultCount: filtered.length,
    onToggleRegion: (r) => toggleMulti('regions', parsed.regions, r),
    onClearRegions: () => commitState({ regions: [] }, { replace: false }),
    onToggleTag: (t) => toggleMulti('tags', parsed.tags, t),
    onClearTags: () => commitState({ tags: [] }, { replace: false }),
    onDurationChange: (duration) => commitState({ duration }, { replace: false }),
    onSeasonChange: (season) => commitState({ season }, { replace: false }),
    onToggleSavedOnly: () => commitState({ saved: !parsed.saved }, { replace: false }),
    onClearAll: clearAllFilters,
  };

  const countText =
    filtered.length === 0
      ? 'No destinations match your search'
      : `${filtered.length} destination${filtered.length === 1 ? '' : 's'} found`;

  const alternativeDestinations = useMemo(
    () => (filtered.length === 0 ? destinations.slice(0, 3) : []),
    [filtered.length]
  );

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#172822]">
      {/* ── 01 & 02. Compact Editorial Hero + Breadcrumb + Grouped Combobox ── */}
      <section className="relative bg-[#0B2722] text-[#F8F5EF] pt-[calc(var(--nav-h)+1.5rem)] pb-10 sm:pb-12 border-b border-[#E7BE7B]/25">
        <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <SafeImage
            src={BANNER_IMAGE_MAP.destinations}
            alt=""
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="w-full h-full object-cover object-center opacity-35"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(120deg, rgba(11,39,34,0.96) 0%, rgba(18,61,54,0.84) 55%, rgba(11,39,34,0.94) 100%)',
            }}
          />
        </div>

        <Container className="relative z-20">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#D6E4DB]/85">
              <li>
                <Link to={ROUTES.HOME} className="hover:text-[#E7BE7B] transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/60" />
              </li>
              <li>
                <span aria-current="page" className="font-semibold text-[#E7BE7B]">
                  Destinations
                </span>
              </li>
            </ol>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7">
            <div className="max-w-2xl">
              <p className="type-eyebrow text-[#E7BE7B] mb-2.5 inline-flex items-center gap-2">
                <span aria-hidden="true" className="w-6 h-px bg-[#E7BE7B]" />
                Curated India Hub
              </p>
              <h1
                className="font-bold text-[#F8F5EF] tracking-tight [text-wrap:balance]"
                style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h1)', lineHeight: 1.12 }}
              >
                Discover India&apos;s extraordinary destinations.
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#D6E4DB] leading-relaxed max-w-xl">
                Search across {destinations.length} featured escapes, {stats.totalCities} cities, and {stats.totalPlaces}+ attractions — filter by region, style, duration, or travel season.
              </p>
            </div>

            <div className="w-full lg:max-w-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <SearchCombobox
                id="destinations-search"
                value={searchInput}
                onChange={handleSearchChange}
                onClear={clearSearch}
                onSelectItem={handleSelectSuggestion}
                catalog={searchCatalog}
                className="flex-1"
              />
              <ButtonLink
                to={ROUTES.EXPLORE_INDIA}
                variant="gold"
                size="md"
                leftIcon={<Compass className="w-4 h-4" />}
                className="shrink-0"
              >
                Full India Guide
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* ── 03. Sticky Category Strip (matches internal-page .navbar-solid height) ── */}
      <div className="bg-[#FFFDFA] border-b border-[#E4DFD5] sticky top-[var(--nav-h)] z-10">
        <Container className="py-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
            {STYLE_OPTIONS.map((style) => {
              const active =
                style.value === 'All'
                  ? !parsed.saved && parsed.tags.length === 0
                  : !parsed.saved && parsed.tags.includes(style.value);

              return (
                <button
                  key={style.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    if (style.value === 'All') {
                      commitState({ tags: [], saved: false }, { replace: false });
                    } else {
                      toggleMulti('tags', parsed.tags, style.value);
                      if (parsed.saved) commitState({ saved: false }, { replace: false });
                    }
                  }}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
                    active
                      ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                      : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36] hover:bg-[#E6EFE9]'
                  }`}
                >
                  {style.label}
                  <span className={`ml-1.5 ${active ? 'text-[#E7BE7B]' : 'text-[#566A62]'}`}>
                    {style.count}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSavedDrawerOpen(true)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer ml-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
                parsed.saved
                  ? 'bg-[#B64E32] text-white border-[#B64E32]'
                  : 'bg-[#FFFDFA] text-[#172822] border-[#D9D5CC] hover:border-[#B64E32]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${wishlist.length > 0 ? 'fill-current text-[#B64E32]' : 'text-[#983E25]'} ${parsed.saved ? '!text-white' : ''}`} aria-hidden="true" />
              Saved ({wishlist.length})
            </button>
          </div>
        </Container>
      </div>

      {/* ── 04. Featured Escape (hidden when active filters/search exist) ── */}
      {!hasFilters && FEATURED_ESCAPE && (
        <section aria-label="Featured Escape" className="pt-10 sm:pt-12">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#C3D4C9] bg-[#FFFDFA] shadow-[0_12px_32px_-12px_rgba(11,39,34,0.12)]">
              <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[300px] bg-[#123D36] overflow-hidden">
                <SafeImage
                  src={FEATURED_ESCAPE.dest.image}
                  alt="Lake Pichola, Udaipur, Rajasthan"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                  <Badge variant="forest">{FEATURED_ESCAPE.eyebrow}</Badge>
                </div>
              </div>
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5">
                <div>
                  <p className="type-eyebrow text-[#983E25] mb-2">
                    {FEATURED_ESCAPE.dest.region} · {FEATURED_ESCAPE.dest.country}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#172822] leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
                    {FEATURED_ESCAPE.title}
                  </h2>
                  <p className="mt-3 text-sm text-[#455A52] leading-relaxed">{FEATURED_ESCAPE.desc}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#566A62]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#123D36]" aria-hidden="true" />
                      {FEATURED_ESCAPE.dest.durationDays} Nights · Customizable
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-[#983E25]" aria-hidden="true" />
                      Best: {FEATURED_ESCAPE.dest.bestSeason}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E4DFD5]">
                  <ButtonLink to={FEATURED_ESCAPE.exploreHref} variant="secondary" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    Explore Udaipur
                  </ButtonLink>
                  <ButtonLink to={FEATURED_ESCAPE.inquiryHref} variant="primary" size="sm">
                    Plan This Trip
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ── 05, 06 & 07. Discovery Workspace ── */}
      <Section id="discovery-results" tone="ivory" spacing="md">
        <div className="grid grid-cols-1 lg:grid-cols-[276px_minmax(0,1fr)] gap-8 items-start">
          {/* Desktop Sticky Sidebar */}
          <aside
            aria-label="Filter destinations"
            className="hidden lg:block sticky top-[calc(var(--nav-h)+5.25rem)] rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 shadow-[0_6px_20px_-10px_rgba(18,61,54,0.08)]"
          >
            <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-[#E4DFD5]">
              <h2 className="text-base font-bold text-[#172822] inline-flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
                <SlidersHorizontal className="w-4 h-4 text-[#123D36]" aria-hidden="true" />
                Refine Results
              </h2>
              {hasFilters && (
                <button type="button" onClick={clearAllFilters} className="text-xs font-semibold text-[#983E25] hover:underline cursor-pointer">
                  Reset
                </button>
              )}
            </div>
            <DestinationFilters {...filterProps} />
          </aside>

          {/* Results Column */}
          <div className="min-w-0 space-y-5">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-4 border-b border-[#E4DFD5]">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <p className="text-sm font-semibold text-[#172822]" aria-live="polite">
                  {countText}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden"
                >
                  Filters{hasFilters ? ` (${activeChips.length})` : ''}
                </Button>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
                <div className="flex items-center gap-2 flex-1 sm:flex-none min-w-[190px]">
                  <label htmlFor="destinations-sort" className="text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] shrink-0">
                    Sort
                  </label>
                  <Select
                    id="destinations-sort"
                    name="sort"
                    value={parsed.sort}
                    onChange={(e) => commitState({ sort: e.target.value }, { replace: false })}
                    className="!min-h-[40px] !py-1.5 !text-xs font-semibold"
                  >
                    {UI_SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </Select>
                </div>

                <div role="group" aria-label="View mode" className="inline-flex items-center p-1 rounded-full bg-[#E6EFE9] border border-[#C3D4C9] shrink-0">
                  <button
                    type="button"
                    aria-pressed={parsed.view === 'grid'}
                    onClick={() => commitState({ view: 'grid' }, { replace: false })}
                    className={`min-h-[32px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      parsed.view === 'grid' ? 'bg-[#123D36] text-[#F8F5EF]' : 'text-[#172822] hover:text-[#123D36]'
                    }`}
                  >
                    <GridIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    Grid
                  </button>
                  <button
                    type="button"
                    aria-pressed={parsed.view === 'map'}
                    onClick={() => commitState({ view: 'map' }, { replace: false })}
                    className={`min-h-[32px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      parsed.view === 'map' ? 'bg-[#123D36] text-[#F8F5EF]' : 'text-[#172822] hover:text-[#123D36]'
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    Map
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasFilters && (
              <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.clear}
                    aria-label={`Remove filter ${chip.label}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6EFE9] border border-[#C3D4C9] text-xs font-semibold text-[#123D36] hover:bg-[#D6E4DB] cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                ))}
                <button type="button" onClick={clearAllFilters} className="text-xs font-semibold text-[#983E25] hover:underline px-2 py-1 cursor-pointer">
                  Clear all filters
                </button>
              </div>
            )}

            {/* Main Grid / Map View */}
            {parsed.view === 'map' ? (
              <DestinationMapView
                destinations={filtered}
                allDestinations={destinations}
                selectedMarker={selectedMarker}
                onSelectMarker={setSelectedMarker}
                highlightedId={highlightedId}
                onHighlight={setHighlightedId}
                wishlist={wishlist}
                onToggleSave={toggleWishlist}
                onReturnToGrid={() => commitState({ view: 'grid' }, { replace: false })}
              />
            ) : filtered.length === 0 ? (
              <div className="space-y-8">
                <EmptyResultState
                  title={parsed.saved ? 'No saved destinations match' : 'No destinations match your search'}
                  description={
                    parsed.saved
                      ? 'Save destinations with the heart icon or adjust your filters to see more matches.'
                      : 'Try removing a filter, checking spelling, or searching a broader region.'
                  }
                  action={
                    <div className="flex flex-wrap justify-center gap-2.5">
                      <Button variant="primary" size="sm" onClick={clearAllFilters}>
                        Clear All Filters
                      </Button>
                      <ButtonLink to={ROUTES.EXPLORE_INDIA} variant="outline" size="sm">
                        Browse Full India Guide
                      </ButtonLink>
                    </div>
                  }
                />

                {!parsed.saved && alternativeDestinations.length > 0 && (
                  <div className="pt-2">
                    <p className="type-eyebrow text-[#566A62] mb-4">
                      Suggested Alternatives (Not Matching Your Active Filters)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      {alternativeDestinations.map((dest) => (
                        <DestinationCard
                          key={dest.id}
                          dest={dest}
                          isSaved={wishlist.includes(dest.id)}
                          onToggleSave={toggleWishlist}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((dest) => (
                  <DestinationCard
                    key={dest.id}
                    dest={dest}
                    isSaved={wishlist.includes(dest.id)}
                    isHighlighted={highlightedId === dest.id}
                    onHighlight={() => setHighlightedId(dest.id)}
                    onClearHighlight={() => setHighlightedId(null)}
                    onToggleSave={toggleWishlist}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* Mobile Filter Drawer */}
      <Drawer open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="Filter Destinations" side="bottom">
        <DestinationFilters {...filterProps} onApplyMobile={() => setMobileFiltersOpen(false)} />
      </Drawer>

      {/* Saved Destinations Drawer */}
      <SavedDestinationsDrawer
        open={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        savedDestinations={savedDestinations}
        onRemove={(id) => toggleWishlist(id)}
        onClearAll={clearWishlist}
        onShowSavedInGrid={() => commitState({ saved: true, view: 'grid' }, { replace: false })}
      />

      {/* ── 08. Curated Collections ── */}
      <Section id="collections" tone="sage" spacing="lg">
        <SectionHeader
          eyebrow="Themed Circuits"
          title="Curated"
          accent="collections."
          subtitle="Start a tailored inquiry around three popular Indian travel styles — adjust stops, pace, and stays to fit your trip."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CURATED_COLLECTIONS.map((col) => (
            <article key={col.id} className="group flex flex-col rounded-2xl overflow-hidden bg-[#FFFDFA] border border-[#C3D4C9] shadow-[0_6px_20px_-8px_rgba(18,61,54,0.08)]">
              <div className="relative aspect-[16/10] bg-[#123D36] overflow-hidden">
                <SafeImage src={col.image} alt={col.title} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/90 via-[#0B2722]/25 to-transparent" aria-hidden="true" />
                <h3 className="absolute bottom-4 left-5 right-5 text-xl sm:text-2xl font-semibold text-[#F8F5EF]" style={{ fontFamily: 'var(--font-display)' }}>
                  {col.title}
                </h3>
              </div>
              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                <div className="space-y-3">
                  <p className="text-sm text-[#455A52] leading-relaxed">{col.desc}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {col.locations.map((loc) => (
                      <span key={loc} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E6EFE9] text-[#123D36]">
                        {loc}
                      </span>
                    ))}
                  </div>
                </div>
                <ButtonLink to={col.to} variant="outline" size="sm" fullWidth rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Plan This Theme
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* ── 09. Personal Travel Assistance ── */}
      <Section tone="ivory" spacing="md">
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="type-eyebrow text-[#983E25] mb-2">Personal Assistance</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172822] leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
              Not sure where to travel next?
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#455A52] leading-relaxed">
              Browse all {stats.totalStates} states and {stats.totalUnionTerritories} union territories in our interactive guide, or share your travel window with our team directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <ButtonLink to={buildContactUrl({ type: 'custom' })} variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Plan a Custom Trip
            </ButtonLink>
            <ButtonLink href={telHref} variant="outline" size="md" leftIcon={<Phone className="w-4 h-4" />}>
              Speak to a Travel Expert
            </ButtonLink>
          </div>
        </div>
      </Section>
    </div>
  );
}
