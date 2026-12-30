// Step 1: Multi-Destination, Multi-City & Attraction Picker (Phase 14).
// Consumes the canonical 36-entity travelCatalog; duplicate-safe via canonical IDs.

import { useState, useMemo } from 'react';
import { Check, MapPin, Plus, Search, X } from 'lucide-react';
import { Badge } from '../ui/Card.jsx';
import { normalizeText } from '../../domain/destinationSearch.js';

export default function StepDestinations({
  draft,
  states,
  cities,
  attractions,
  citiesById,
  attractionsById,
  error,
  onTitleChange,
  onToggleCity,
  onAddAttraction,
  onRemoveAttraction,
}) {
  const [query, setQuery] = useState('');
  const [activeStateId, setActiveStateId] = useState('');
  const [activeCityId, setActiveCityId] = useState('');

  const filteredStates = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return states;
    return states.filter(
      (s) =>
        normalizeText(s.name).includes(q) ||
        normalizeText(s.region).includes(q) ||
        cities.some((c) => c.stateId === s.id && normalizeText(c.name).includes(q)) ||
        attractions.some((a) => a.stateId === s.id && normalizeText(a.name).includes(q))
    );
  }, [states, cities, attractions, query]);

  const visibleCities = useMemo(() => {
    if (activeStateId) return cities.filter((c) => c.stateId === activeStateId);
    const q = normalizeText(query);
    if (q.length >= 2) {
      return cities
        .filter((c) => normalizeText(`${c.name} ${c.stateName}`).includes(q))
        .slice(0, 18);
    }
    return [];
  }, [cities, activeStateId, query]);

  const visibleAttractions = useMemo(() => {
    if (activeCityId) return attractions.filter((a) => a.cityId === activeCityId);
    const q = normalizeText(query);
    if (q.length >= 3) {
      return attractions
        .filter((a) => normalizeText(`${a.name} ${a.cityName} ${a.canonicalCategory}`).includes(q))
        .slice(0, 20);
    }
    return [];
  }, [attractions, activeCityId, query]);

  const selectedCities = draft.selectedCityIds.map((id) => citiesById.get(id)).filter(Boolean);
  const selectedAttractions = draft.selectedAttractionIds.map((id) => attractionsById.get(id)).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-6 space-y-4">
        <div>
          <label htmlFor="trip-title-input" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
            Trip Title
          </label>
          <input
            id="trip-title-input"
            type="text"
            maxLength={120}
            value={draft.title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g., Rajasthan & Goa Family Escape"
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm font-semibold text-[#172822] focus:outline-none focus:border-[#123D36] focus:ring-2 focus:ring-[#123D36]/15"
          />
        </div>

        <div className="relative">
          <label htmlFor="planner-dest-search" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
            Search states, UTs, cities, or attractions
          </label>
          <Search className="w-4 h-4 text-[#566A62] absolute left-3.5 bottom-3.5 pointer-events-none" aria-hidden="true" />
          <input
            id="planner-dest-search"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.trim()) {
                setActiveStateId('');
                setActiveCityId('');
              }
            }}
            placeholder="Try Goa, Jaipur, Ladakh, Amber Fort, Puducherry…"
            className="w-full min-h-[44px] pl-10 pr-10 rounded-full bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822] placeholder-[#566A62] focus:outline-none focus:border-[#123D36] focus:ring-2 focus:ring-[#123D36]/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#E6EFE9] absolute right-2.5 bottom-2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-[#A2302B] bg-[#FAEDEC] border border-[#E4BFBC] rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}
      </div>

      {/* Selected Summary Chips */}
      {(selectedCities.length > 0 || selectedAttractions.length > 0) && (
        <div className="rounded-2xl bg-[#E6EFE9] border border-[#C3D4C9] p-4 sm:p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#123D36]">
            Your Trip Selections ({selectedCities.length} {selectedCities.length === 1 ? 'location' : 'locations'} · {selectedAttractions.length} {selectedAttractions.length === 1 ? 'attraction' : 'attractions'})
          </p>
          {selectedCities.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedCities.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#123D36] text-[#F8F5EF] text-xs font-semibold"
                >
                  <MapPin className="w-3 h-3 text-[#E7BE7B]" aria-hidden="true" />
                  {c.name}
                  <button
                    type="button"
                    aria-label={`Remove ${c.name} from trip`}
                    onClick={() => onToggleCity(c)}
                    className="hover:text-[#E7BE7B] cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}
          {selectedAttractions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {selectedAttractions.map((a) => (
                <span
                  key={a.id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFDFA] border border-[#C3D4C9] text-[11px] font-semibold text-[#172822]"
                >
                  {a.name} ({a.cityName})
                  <button
                    type="button"
                    aria-label={`Remove ${a.name}`}
                    onClick={() => onRemoveAttraction(a.id)}
                    className="text-[#A2302B] hover:text-[#721F1B] cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Region/State selector chips */}
      <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Browse by State or Union Territory ({filteredStates.length})
          </h2>
          {activeStateId && (
            <button
              type="button"
              onClick={() => {
                setActiveStateId('');
                setActiveCityId('');
              }}
              className="text-xs font-semibold text-[#983E25] hover:underline cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
          {filteredStates.map((s) => {
            const active = activeStateId === s.id;
            const hasSelection = draft.selectedStateIds.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setActiveStateId(active ? '' : s.id);
                  setActiveCityId('');
                }}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                    : hasSelection
                      ? 'bg-[#E6EFE9] text-[#123D36] border-[#123D36]/50'
                      : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36]'
                }`}
              >
                {s.name}
                {s.administrativeType === 'union-territory' ? ' (UT)' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Matching / Scoped Cities */}
      {visibleCities.length > 0 && (
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 space-y-4">
          <h2 className="text-base font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Select Locations ({visibleCities.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleCities.map((c) => {
              const added = draft.selectedCityIds.includes(c.id);
              const viewing = activeCityId === c.id;
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                    viewing ? 'bg-[#E6EFE9] border-[#123D36]' : 'bg-[#F8F5EF] border-[#E4DFD5]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveCityId(viewing ? '' : c.id)}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <span className="block text-sm font-bold text-[#172822] truncate">{c.name}</span>
                    <span className="block text-[11px] text-[#566A62]">
                      {c.stateName} · {c.attractionIds.length} places
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={added}
                    onClick={() => onToggleCity(c)}
                    className={`min-h-[34px] px-3 rounded-full text-xs font-semibold border shrink-0 inline-flex items-center gap-1 cursor-pointer ${
                      added
                        ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                        : 'bg-[#FFFDFA] text-[#172822] border-[#D9D5CC] hover:border-[#123D36]'
                    }`}
                  >
                    {added ? <><Check className="w-3 h-3 text-[#E7BE7B]" aria-hidden="true" /> Added</> : <><Plus className="w-3 h-3" aria-hidden="true" /> Add</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Matching / Scoped Attractions */}
      {visibleAttractions.length > 0 && (
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 space-y-4">
          <h2 className="text-base font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Add Attractions ({visibleAttractions.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {visibleAttractions.map((a) => {
              const picked = draft.selectedAttractionIds.includes(a.id);
              return (
                <div
                  key={a.id}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                    picked ? 'bg-[#E6EFE9] border-[#123D36]' : 'bg-[#F8F5EF] border-[#E4DFD5]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={picked ? 'forest' : 'sage'}>{a.canonicalCategory || a.category}</Badge>
                      <span className="text-[11px] text-[#566A62] truncate">{a.cityName}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#172822]">{a.name}</h3>
                    {a.description && <p className="text-xs text-[#455A52] line-clamp-2">{a.description}</p>}
                  </div>
                  <button
                    type="button"
                    aria-pressed={picked}
                    onClick={() => (picked ? onRemoveAttraction(a.id) : onAddAttraction(a))}
                    className={`w-fit min-h-[34px] px-3.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 cursor-pointer ${
                      picked
                        ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                        : 'bg-[#FFFDFA] text-[#172822] border-[#D9D5CC] hover:border-[#123D36]'
                    }`}
                  >
                    {picked ? <><Check className="w-3 h-3 text-[#E7BE7B]" aria-hidden="true" /> Added</> : <><Plus className="w-3 h-3" aria-hidden="true" /> Add to Trip</>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
