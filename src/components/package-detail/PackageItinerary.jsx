// Expandable Day-Wise Package Itinerary Timeline (Phase 16).
// Accessible accordion controls with Expand All / Collapse All and verified attraction links.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, MapPin, BedDouble, Car, Utensils, ArrowUpRight } from 'lucide-react';
import { buildDestinationPageUrl } from '../../config/routes.js';

export default function PackageItinerary({ days = [] }) {
  const [openIndices, setOpenIndices] = useState(() => new Set(days.length > 0 ? [0] : []));

  if (days.length === 0) return null;

  const allExpanded = openIndices.size === days.length;

  const toggleDay = (idx) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleAll = () => {
    setOpenIndices(allExpanded ? new Set() : new Set(days.map((_, idx) => idx)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[#566A62]">
          {days.length} planned day block{days.length === 1 ? '' : 's'} — adjust pace or stops during customization.
        </p>
        <button
          type="button"
          onClick={toggleAll}
          className="text-xs font-bold text-[#123D36] hover:text-[#983E25] underline underline-offset-4 cursor-pointer"
        >
          {allExpanded ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      <ol className="relative space-y-3 border-l-2 border-[#C3D4C9] pl-5 ml-2">
        {days.map((day, idx) => {
          const isOpen = openIndices.has(idx);
          const panelId = `pkg-day-panel-${idx}`;
          const btnId = `pkg-day-btn-${idx}`;

          return (
            <li key={`${day.label}-${idx}`} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[27px] top-5 w-3 h-3 rounded-full border-2 ${
                  isOpen
                    ? 'bg-[#B64E32] border-[#B64E32]'
                    : 'bg-[#F8F5EF] border-[#123D36]'
                }`}
              />
              <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] overflow-hidden shadow-[0_4px_14px_-8px_rgba(18,61,54,0.08)]">
                <h3 className="m-0">
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleDay(idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F8F5EF]/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#123D36]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#983E25]">
                          {day.label}
                        </span>
                        {day.cityName && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E6EFE9] text-[#123D36]">
                            <MapPin className="w-3 h-3" aria-hidden="true" />
                            {day.cityName}
                          </span>
                        )}
                      </div>
                      <span
                        className="block text-base sm:text-lg font-bold text-[#172822] mt-1 leading-snug"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {day.title}
                      </span>
                    </div>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-5 h-5 text-[#123D36] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                  className="px-5 pb-5 pt-1 border-t border-[#ECE7DD] space-y-4"
                >
                  <p className="text-sm text-[#455A52] leading-relaxed">{day.description}</p>

                  {day.matchedAttractions.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#566A62]">
                        Referenced Catalog Attractions
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {day.matchedAttractions.map((attr) => (
                          <Link
                            key={attr.id}
                            to={attr.citySlug ? buildDestinationPageUrl(attr.citySlug) : `/explore-india?state=${encodeURIComponent(attr.stateName)}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#E6EFE9] text-[#123D36] hover:bg-[#D6E4DB] transition-colors"
                          >
                            <span>{attr.name}</span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#ECE7DD] text-xs text-[#455A52]">
                    <div className="flex items-start gap-2">
                      <BedDouble className="w-3.5 h-3.5 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="font-bold text-[#172822]">Stay</dt>
                        <dd>{day.accommodationNote}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Car className="w-3.5 h-3.5 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="font-bold text-[#172822]">Transfers</dt>
                        <dd>{day.transportNote}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Utensils className="w-3.5 h-3.5 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <dt className="font-bold text-[#172822]">Meals</dt>
                        <dd>{day.mealHint || 'Per configured package meal plan'}</dd>
                      </div>
                    </div>
                  </dl>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
