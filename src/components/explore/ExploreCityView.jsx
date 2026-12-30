// Dedicated City Detail & Accessible Attraction Discovery Workspace (Phase 12).
// Provides in-city category filter chips, in-city search, semantic Add/Added buttons,
// highlight targeting from global search suggestions, and progressive rendering for large lists.

import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, MapPin, Plus, Search, X } from 'lucide-react';
import { Badge } from '../ui/Card.jsx';
import { Button, ButtonLink } from '../ui/Button.jsx';
import { FilterChip } from '../ui/Overlays.jsx';
import { getAttractionTypeColor } from '../trip/attractionTypes.js';
import { buildContactUrl, buildDestinationPageUrl } from '../../config/routes.js';
import {
  filterCityAttractions,
  getCityCategories,
  getCitySlug,
  getStateSlug,
} from '../../domain/exploreIndia.js';

const INITIAL_RENDER_LIMIT = 18;

export default function ExploreCityView({
  stateObj,
  cityObj,
  highlightAttraction = '',
  selectedPlaces,
  isSelected,
  onTogglePlace,
  onBackToState,
  onBackToRegions,
}) {
  const [category, setCategory] = useState('All');
  const [localQuery, setLocalQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_RENDER_LIMIT);

  const citySlug = getCitySlug(cityObj.name);
  const stateSlug = getStateSlug(stateObj.state);

  // Reset local filters when switching cities
  useEffect(() => {
    setCategory('All');
    setLocalQuery('');
    setVisibleLimit(INITIAL_RENDER_LIMIT);
  }, [citySlug, stateSlug]);

  const categories = useMemo(() => getCityCategories(cityObj), [cityObj]);
  const filteredPlaces = useMemo(
    () => filterCityAttractions(cityObj.places || [], { category, query: localQuery }),
    [cityObj, category, localQuery]
  );

  // Ensure highlighted attraction from global search is always visible immediately
  const visiblePlaces = useMemo(() => {
    const slice = filteredPlaces.slice(0, visibleLimit);
    if (highlightAttraction) {
      const target = filteredPlaces.find(
        (p) => p.name.toLowerCase() === highlightAttraction.toLowerCase()
      );
      if (target && !slice.some((p) => p.name === target.name)) {
        return [target, ...slice];
      }
    }
    return slice;
  }, [filteredPlaces, visibleLimit, highlightAttraction]);

  const selectedCount = selectedPlaces.filter(
    (p) => p.city === cityObj.name && p.state === stateObj.state
  ).length;

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToState}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-full text-xs font-semibold bg-[#FFFDFA] border border-[#D9D5CC] text-[#172822] hover:border-[#123D36] hover:bg-[#E6EFE9] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to {stateObj.state}
          </button>
          <button
            type="button"
            onClick={onBackToRegions}
            className="text-xs font-semibold text-[#566A62] hover:text-[#123D36] px-2 cursor-pointer"
          >
            All Regions
          </button>
        </div>

        <span className="text-xs font-semibold text-[#123D36] inline-flex items-center gap-1.5">
          {selectedCount > 0 ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#983E25]" aria-hidden="true" />
              {selectedCount} selected in {cityObj.name}
            </>
          ) : (
            `${(cityObj.places || []).length} attractions available`
          )}
        </span>
      </div>

      {/* City Header Panel */}
      <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-7 space-y-4 shadow-[0_8px_24px_-10px_rgba(18,61,54,0.1)]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="forest">{stateObj.state}</Badge>
              {cityObj.type && <Badge variant="sage">{cityObj.type}</Badge>}
            </div>
            <h2
              className="text-3xl sm:text-4xl font-bold text-[#172822] leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {cityObj.name}
            </h2>
            <p className="text-sm text-[#455A52] max-w-2xl leading-relaxed">
              {cityObj.description ||
                `Handpick attractions in ${cityObj.name}, ${stateObj.state} to build your custom trip shortlist.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <ButtonLink to={buildDestinationPageUrl(citySlug)} variant="outline" size="sm">
              City Guide
            </ButtonLink>
            <ButtonLink
              to={buildContactUrl({ type: 'destination', destinationSlug: citySlug })}
              variant="secondary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Plan {cityObj.name} Trip
            </ButtonLink>
          </div>
        </div>

        {/* In-City Search + Category Filter Strip */}
        <div className="pt-4 border-t border-[#E4DFD5] space-y-3">
          <div className="relative max-w-md">
            <label htmlFor="city-attraction-search" className="sr-only">
              Search attractions in {cityObj.name}
            </label>
            <Search
              className="w-4 h-4 text-[#566A62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="city-attraction-search"
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder={`Filter places in ${cityObj.name}…`}
              className="w-full min-h-[42px] pl-10 pr-9 rounded-full bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822] placeholder-[#566A62] focus:outline-none focus:border-[#123D36] focus:ring-2 focus:ring-[#123D36]/15"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => setLocalQuery('')}
                aria-label="Clear attraction filter"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#E6EFE9] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {categories.length > 2 && (
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1" role="group" aria-label={`Filter ${cityObj.name} attractions by category`}>
              {categories.map((cat) => (
                <FilterChip
                  key={cat.value}
                  active={category === cat.value}
                  onClick={() => setCategory(cat.value)}
                >
                  {cat.label} ({cat.count})
                </FilterChip>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Attractions Grid */}
      {filteredPlaces.length === 0 ? (
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-10 text-center space-y-3">
          <p className="text-base font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            No matching attractions in {cityObj.name}
          </p>
          <p className="text-xs text-[#566A62]">
            Clear your filter or select another category to view all {(cityObj.places || []).length} listed places.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCategory('All');
              setLocalQuery('');
            }}
          >
            Reset City Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {visiblePlaces.map((place) => {
              const selected = isSelected(place.name, cityObj.name, stateObj.state);
              const tone = getAttractionTypeColor(place.type);
              const isHighlighted =
                Boolean(highlightAttraction) &&
                place.name.toLowerCase() === highlightAttraction.toLowerCase();

              return (
                <article
                  key={`${citySlug}-${place.name}`}
                  className={`rounded-2xl border flex flex-col justify-between gap-4 p-5 transition-colors ${
                    selected
                      ? 'bg-[#E6EFE9] border-[#123D36] ring-1 ring-[#123D36]/25'
                      : isHighlighted
                        ? 'bg-[#FBF3E2] border-[#B64E32] ring-1 ring-[#B64E32]/35'
                        : 'bg-[#FFFDFA] border-[#E4DFD5] hover:border-[#BFC5BD]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.06em] border"
                        style={{ backgroundColor: tone.bg, color: tone.text, borderColor: tone.border }}
                      >
                        {place.type || 'Attraction'}
                      </span>
                      {isHighlighted && (
                        <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#983E25]">
                          Match
                        </span>
                      )}
                    </div>

                    <h3
                      className="text-lg font-bold text-[#172822] leading-snug"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {place.name}
                    </h3>

                    {place.desc && (
                      <p className="text-xs text-[#455A52] leading-relaxed">{place.desc}</p>
                    )}

                    <p className="text-[11px] font-medium text-[#566A62] inline-flex items-center gap-1 pt-0.5">
                      <MapPin className="w-3 h-3 text-[#983E25]" aria-hidden="true" />
                      {cityObj.name}, {stateObj.state}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onTogglePlace(place, cityObj.name, stateObj.state)}
                    className={`w-full min-h-[42px] px-4 rounded-full text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
                      selected
                        ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                        : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36] hover:bg-[#E6EFE9]'
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E7BE7B]" strokeWidth={3} aria-hidden="true" />
                        Added to Trip
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add to Trip
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>

          {filteredPlaces.length > visiblePlaces.length && (
            <div className="text-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setVisibleLimit((prev) => prev + INITIAL_RENDER_LIMIT)}
              >
                Show more attractions ({filteredPlaces.length - visiblePlaces.length} remaining)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
