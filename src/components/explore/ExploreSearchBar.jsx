// Accessible Grouped Search Combobox for Explore India (Phase 12).
// Groups real catalog matches into States & UT, Cities, Attractions, and Categories.
// Keyboard navigation: ArrowUp, ArrowDown, Enter, Escape.

import { useState, useMemo, useRef, useEffect } from 'react';
import { Building2, Compass, MapPin, Search, Tag, X } from 'lucide-react';
import { buildExploreSuggestions } from '../../domain/exploreIndia.js';

const GROUP_META = [
  { key: 'states', title: 'States & UT', Icon: Compass },
  { key: 'cities', title: 'Cities', Icon: Building2 },
  { key: 'attractions', title: 'Attractions', Icon: MapPin },
  { key: 'categories', title: 'Categories', Icon: Tag },
];

export default function ExploreSearchBar({
  id = 'explore-india-search',
  value,
  onChange,
  onClear,
  onSelectSuggestion,
  states,
  placeholder = 'Search states, cities, temples, forts…',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = useMemo(
    () => buildExploreSuggestions(value, states, { limitPerGroup: 5 }),
    [value, states]
  );

  const flatItems = useMemo(() => {
    const items = [];
    for (const group of GROUP_META) {
      for (const item of suggestions[group.key] || []) {
        items.push({ ...item, groupKey: group.key });
      }
    }
    return items;
  }, [suggestions]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [value]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const selectItem = (item) => {
    setOpen(false);
    setActiveIndex(-1);
    onSelectSuggestion?.(item);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (flatItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      selectItem(flatItems[activeIndex]);
    }
  };

  const showPanel = open && value.trim().length > 0;
  const listboxId = `${id}-listbox`;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Search states, cities, attractions, or categories
      </label>
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#E7BE7B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={showPanel}
          aria-controls={showPanel ? listboxId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            showPanel && activeIndex >= 0 ? flatItems[activeIndex]?.id : undefined
          }
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full min-h-[48px] pl-11 pr-11 rounded-full bg-[#FFFDFA] text-[#172822] placeholder-[#566A62] text-sm font-medium border border-[#D9D5CC] shadow-[0_8px_24px_-8px_rgba(11,39,34,0.28)] focus:outline-none focus:border-[#E7BE7B] focus:ring-2 focus:ring-[#E7BE7B]/45"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onClear();
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#E6EFE9] hover:text-[#123D36] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {showPanel && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute z-40 left-0 right-0 mt-2 rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] shadow-[0_24px_48px_-12px_rgba(11,39,34,0.3)] max-h-[380px] overflow-y-auto py-2"
        >
          {suggestions.total === 0 ? (
            <div className="px-5 py-6 text-center">
              <p className="text-sm font-semibold text-[#172822]">No matches for &ldquo;{value.trim()}&rdquo;</p>
              <p className="text-xs text-[#566A62] mt-1">
                Try searching a state (Rajasthan), city (Haridwar), place (Amber Fort), or category (Temple).
              </p>
            </div>
          ) : (
            GROUP_META.map(({ key, title, Icon }) => {
              const items = suggestions[key] || [];
              if (items.length === 0) return null;
              return (
                <div key={key} role="group" aria-label={title} className="py-1">
                  <p className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#983E25] inline-flex items-center gap-1.5">
                    <Icon className="w-3 h-3" aria-hidden="true" />
                    {title}
                  </p>
                  {items.map((item) => {
                    const flatIdx = flatItems.findIndex((x) => x.id === item.id);
                    const active = flatIdx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        id={item.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => selectItem(item)}
                        className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          active ? 'bg-[#E6EFE9] text-[#123D36]' : 'text-[#172822] hover:bg-[#F2EDE4]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="block text-sm font-semibold truncate">{item.label}</span>
                          <span className="block text-xs text-[#566A62] truncate">{item.meta}</span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#123D36] shrink-0">Open →</span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
