// Editorial Forest Green Hero for Explore India (Phase 12).
// Replaces legacy dark-navy / cyan overlapping card stack with a single clean hero,
// accurate catalog stats (with national classification disclosure), and live grouped search.

import { Link } from 'react-router-dom';
import { ChevronRight, Compass, Download, Loader2 } from 'lucide-react';
import SafeImage from '../SafeImage.jsx';
import { Container } from '../ui/Layout.jsx';
import { Button } from '../ui/Button.jsx';
import { ROUTES } from '../../config/routes.js';
import ExploreSearchBar from './ExploreSearchBar.jsx';

export default function ExploreHero({
  heroImage,
  stats,
  searchQuery,
  onSearchChange,
  onClearSearch,
  onSelectSuggestion,
  states,
  onBrowseClick,
  onDownloadPDF,
  isGeneratingPDF,
  activeStateName = null,
  activeCityName = null,
  onResetToAll,
  onResetToState,
}) {
  return (
    <section className="relative bg-[#0B2722] text-[#F8F5EF] pt-[calc(var(--nav-h)+1.5rem)] pb-10 sm:pb-12 border-b border-[#E7BE7B]/25">
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <SafeImage
          src={heroImage}
          alt=""
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="w-full h-full object-cover object-center opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(11,39,34,0.96) 0%, rgba(18,61,54,0.82) 55%, rgba(11,39,34,0.95) 100%)',
          }}
        />
      </div>

      <Container className="relative z-20">
        {/* Dynamic Hierarchical Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5">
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
              {activeStateName ? (
                <button
                  type="button"
                  onClick={onResetToAll}
                  className="hover:text-[#E7BE7B] transition-colors cursor-pointer"
                >
                  Explore India
                </button>
              ) : (
                <span aria-current="page" className="font-semibold text-[#E7BE7B]">
                  Explore India
                </span>
              )}
            </li>
            {activeStateName && (
              <>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" />
                </li>
                <li>
                  {activeCityName ? (
                    <button
                      type="button"
                      onClick={onResetToState}
                      className="hover:text-[#E7BE7B] transition-colors cursor-pointer"
                    >
                      {activeStateName}
                    </button>
                  ) : (
                    <span aria-current="page" className="font-semibold text-[#E7BE7B]">
                      {activeStateName}
                    </span>
                  )}
                </li>
              </>
            )}
            {activeCityName && (
              <>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-[#E7BE7B]/65" />
                </li>
                <li>
                  <span aria-current="page" className="font-semibold text-[#E7BE7B]">
                    {activeCityName}
                  </span>
                </li>
              </>
            )}
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="type-eyebrow text-[#E7BE7B] inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-6 h-px bg-[#E7BE7B]" />
              Interactive India Trip Planner
            </p>
            <h1
              className="font-bold text-[#F8F5EF] tracking-tight [text-wrap:balance]"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h1)', lineHeight: 1.1 }}
            >
              India, one extraordinary journey at a time.
            </h1>
            <p className="text-sm sm:text-base text-[#D6E4DB] leading-relaxed max-w-xl">
              Discover destinations across our structured guide, handpick your favorite places, and create a journey that&apos;s uniquely yours.
            </p>

            {/* Live Grouped Search */}
            <div className="pt-2 max-w-xl">
              <ExploreSearchBar
                value={searchQuery}
                onChange={onSearchChange}
                onClear={onClearSearch}
                onSelectSuggestion={onSelectSuggestion}
                states={states}
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="md"
                leftIcon={<Compass className="w-4 h-4" />}
                onClick={onBrowseClick}
              >
                Browse Regions
              </Button>
              <Button
                variant="outline-inverse"
                size="md"
                loading={isGeneratingPDF}
                loadingText="Generating PDF…"
                leftIcon={!isGeneratingPDF ? <Download className="w-4 h-4" /> : <Loader2 className="w-4 h-4 animate-spin" />}
                onClick={onDownloadPDF}
              >
                Download PDF Guide
              </Button>
            </div>
          </div>

          {/* Strictly Accurate Live Catalog Statistics */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#123D36]/85 border border-[#E7BE7B]/30 p-5 sm:p-6 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#E7BE7B]">
                Current Catalog Coverage
              </p>
              <dl className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-4">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#D6E4DB]/80">
                    States
                  </dt>
                  <dd className="text-2xl sm:text-3xl font-bold text-[#F8F5EF] mt-0.5" style={{ fontFamily: 'var(--font-display)' }}>
                    {stats.totalStates}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#D6E4DB]/80">
                    Union Territories
                  </dt>
                  <dd className="text-2xl sm:text-3xl font-bold text-[#F8F5EF] mt-0.5" style={{ fontFamily: 'var(--font-display)' }}>
                    {stats.totalUnionTerritories}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#D6E4DB]/80">
                    Cities Listed
                  </dt>
                  <dd className="text-2xl sm:text-3xl font-bold text-[#F8F5EF] mt-0.5" style={{ fontFamily: 'var(--font-display)' }}>
                    {stats.totalCities}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#D6E4DB]/80">
                    Attractions
                  </dt>
                  <dd className="text-2xl sm:text-3xl font-bold text-[#F8F5EF] mt-0.5" style={{ fontFamily: 'var(--font-display)' }}>
                    {stats.totalPlaces}
                  </dd>
                </div>
              </dl>
              <p className="text-[11px] text-[#D6E4DB]/80 leading-relaxed border-t border-[#25574E] pt-3">
                {stats.totalStates === 28 && stats.totalUnionTerritories === 8
                  ? 'Covers all 28 Indian States and 8 Union Territories with curated locations and verified attractions (not an exhaustive list of every place in India).'
                  : `India has 28 states and 8 Union Territories. This catalog currently covers ${stats.totalStates} states and ${stats.totalUnionTerritories} Union Territories.`}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
