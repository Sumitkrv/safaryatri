// Data-driven Top Attractions Grid integrated with canonical useTripSelection (Phase 11).
// Uses canonical attraction IDs so same-named attractions never collide across cities.

import { useState, useMemo } from 'react';
import { Plus, Check, MapPin, ArrowRight } from 'lucide-react';
import { FilterChip } from '../ui/Overlays.jsx';
import { ButtonLink } from '../ui/Button.jsx';
import { Badge } from '../ui/Card.jsx';
import { buildExploreStateUrl } from '../../config/routes.js';

export default function DestinationAttractions({
  attractions,
  destinationName,
  stateName,
  selectedPlaces,
  isSelected,
  onTogglePlace,
}) {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const set = new Set(attractions.map((a) => a.category).filter(Boolean));
    return ['All', ...set];
  }, [attractions]);

  const visible = useMemo(
    () => (activeCategory === 'All' ? attractions : attractions.filter((a) => a.category === activeCategory)),
    [attractions, activeCategory]
  );

  const selectedCountForState = selectedPlaces.filter((p) => p.state === stateName).length;

  return (
    <div className="space-y-6">
      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter attractions by category">
          {categories.map((cat) => (
            <FilterChip
              key={cat}
              active={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </FilterChip>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visible.map((attr) => {
          const picked = isSelected(attr.name, attr.cityName, attr.stateName);
          return (
            <article
              key={attr.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                picked
                  ? 'bg-[#E6EFE9] border-[#123D36]'
                  : 'bg-[#FFFDFA] border-[#E4DFD5] hover:border-[#BFC5BD]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <Badge variant={picked ? 'forest' : 'sage'}>{attr.category}</Badge>
                  {attr.cityName && attr.cityName !== destinationName && (
                    <span className="text-[11px] font-medium text-[#566A62] inline-flex items-center gap-1 shrink-0">
                      <MapPin className="w-3 h-3 text-[#983E25]" aria-hidden="true" />
                      {attr.cityName}
                    </span>
                  )}
                </div>
                <h3
                  className="text-lg font-bold text-[#172822] leading-snug"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {attr.name}
                </h3>
                {attr.description && (
                  <p className="text-sm text-[#455A52] leading-relaxed">{attr.description}</p>
                )}
              </div>

              <button
                type="button"
                aria-pressed={picked}
                onClick={() => onTogglePlace({ name: attr.name }, attr.cityName, attr.stateName)}
                className={`w-fit min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
                  picked
                    ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                    : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36] hover:bg-[#E6EFE9]'
                }`}
              >
                {picked ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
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

      {selectedCountForState > 0 && (
        <div className="rounded-xl bg-[#123D36] text-[#F8F5EF] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold">
            {selectedCountForState} attraction{selectedCountForState === 1 ? '' : 's'} saved to your trip builder shortlist.
          </p>
          <ButtonLink
            to={buildExploreStateUrl(stateName)}
            variant="gold"
            size="sm"
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
          >
            Open in Trip Builder
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
