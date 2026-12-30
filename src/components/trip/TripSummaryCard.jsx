// Shared selected-attractions Trip Workspace card (Phase 12).
// Groups selections by state/city when showCity is true, keeps remove controls always visible
// (never hidden behind hover), supports Clear All, and offers helpful empty guidance.

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, ListChecks, MapPin, Send, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { groupSelectedByStateAndCity } from '../../domain/exploreIndia.js';

export default function TripSummaryCard({
  selectedPlaces,
  removePlace,
  onClearAll,
  onScrollToForm,
  subtitle,
  showCity = false,
  generalInquiryHref = null,
}) {
  const groups = showCity ? groupSelectedByStateAndCity(selectedPlaces) : null;
  const distinctCities = new Set(selectedPlaces.map((p) => p.city).filter(Boolean)).size;

  return (
    <div className="rounded-2xl overflow-hidden border border-[#D9D5CC] bg-[#FFFDFA] shadow-[0_12px_32px_-10px_rgba(18,61,54,0.14)]">
      <div className="px-5 py-4 bg-[#123D36] text-[#F8F5EF] border-b border-[#E7BE7B]/30">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-[#E7BE7B] shrink-0" aria-hidden="true" />
            <h3 className="font-bold text-[#F8F5EF] text-sm" style={{ fontFamily: 'var(--font-display)' }}>
              Your Trip
            </h3>
          </div>
          {selectedPlaces.length > 0 && (
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E7BE7B] text-[#172822]">
              {selectedPlaces.length}
            </span>
          )}
        </div>
        <p className="text-[#D6E4DB] text-xs">
          {subtitle || (selectedPlaces.length > 0
            ? `${distinctCities} ${distinctCities === 1 ? 'city' : 'cities'} in shortlist`
            : 'Handpick places to build your plan')}
        </p>
      </div>

      <div className="p-4">
        {selectedPlaces.length === 0 ? (
          <div className="text-center py-5 space-y-3">
            <div className="w-11 h-11 rounded-full flex items-center justify-center mx-auto bg-[#E6EFE9] text-[#123D36]">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-[#172822] font-semibold">No places selected yet</p>
              <p className="text-[11px] text-[#566A62] mt-1 leading-relaxed">
                Explore any state and city, then tap <strong>Add to Trip</strong> on attractions you want to visit.
              </p>
            </div>
            {generalInquiryHref && (
              <Link
                to={generalInquiryHref}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#983E25] hover:underline underline-offset-2 pt-1"
              >
                Or send a general inquiry
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold text-[#455A52] uppercase tracking-[0.08em]">
                Selected Places
              </p>
              {onClearAll && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#983E25] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  Clear all
                </button>
              )}
            </div>

            <div className="space-y-3 mb-4 max-h-72 overflow-y-auto pr-1">
              {groups ? (
                groups.map((stateGroup) => (
                  <div key={stateGroup.state} className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#983E25]">
                      {stateGroup.state}
                    </p>
                    {stateGroup.cities.map((cityGroup) => (
                      <div key={`${stateGroup.state}-${cityGroup.city}`} className="space-y-1.5 pl-2 border-l-2 border-[#D6E4DB]">
                        <p className="text-[11px] font-semibold text-[#566A62]">{cityGroup.city}</p>
                        <AnimatePresence initial={false}>
                          {cityGroup.places.map((place) => (
                            <motion.div
                              key={place.id}
                              layout
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 8, height: 0 }}
                              className="flex items-center gap-2"
                            >
                              <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 bg-[#123D36] text-[#E7BE7B]">
                                <Check className="w-2.5 h-2.5" strokeWidth={3} aria-hidden="true" />
                              </span>
                              <span className="text-xs text-[#172822] font-medium flex-1 leading-snug min-w-0 break-words">
                                {place.name}
                              </span>
                              <button
                                type="button"
                                onClick={() => removePlace(place)}
                                aria-label={`Remove ${place.name}, ${place.city}`}
                                className="w-7 h-7 rounded-full flex items-center justify-center bg-[#FAEDEC] hover:bg-[#F5D6D4] text-[#A2302B] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#A2302B]"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <AnimatePresence initial={false}>
                  {selectedPlaces.map((place) => (
                    <motion.div
                      key={place.id}
                      layout
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8, height: 0 }}
                      className="flex items-center gap-2"
                    >
                      <span className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 bg-[#123D36] text-[#E7BE7B]">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span className="text-xs text-[#172822] font-medium flex-1 leading-snug min-w-0 break-words">
                        {place.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => removePlace(place)}
                        aria-label={`Remove ${place.name}`}
                        className="w-7 h-7 rounded-full flex items-center justify-center bg-[#FAEDEC] hover:bg-[#F5D6D4] text-[#A2302B] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#A2302B]"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            <div className="pt-3 border-t border-[#E4DFD5] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#566A62]">Total Selected</span>
                <span className="font-bold text-[#123D36]">
                  {selectedPlaces.length} {selectedPlaces.length === 1 ? 'Place' : 'Places'}
                </span>
              </div>
              <button
                type="button"
                onClick={onScrollToForm}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-full text-xs font-bold bg-[#B64E32] hover:bg-[#9B3F26] active:bg-[#84331D] text-white flex items-center justify-center gap-2 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                Fill Trip Details
              </button>
              <Link
                to="/plan-your-trip"
                className="w-full min-h-[38px] px-4 rounded-full text-xs font-semibold border border-[#123D36] text-[#123D36] hover:bg-[#E6EFE9] flex items-center justify-center gap-1.5 transition-colors"
              >
                Open Day-by-Day Planner
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
