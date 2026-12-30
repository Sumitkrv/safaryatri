// Accessible Grouped Search Combobox for /destinations (Phase 10).
// Uses buildSearchSuggestions strictly against live catalog data (zero fake trends).
// Local buffered value ensures zero dropped keystrokes during URL state sync.

import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, MapPin, Compass, Building2, Landmark, Tag } from 'lucide-react';
import { buildSearchSuggestions } from '../../domain/destinationSearch.js';

const GROUP_META = [
  { key: 'destinations', heading: 'Destinations', Icon: Compass },
  { key: 'categories', heading: 'Travel Categories', Icon: Tag },
  { key: 'states', heading: 'States & UTs', Icon: MapPin },
  { key: 'cities', heading: 'Cities', Icon: Building2 },
  { key: 'attractions', heading: 'Attractions', Icon: Landmark },
];

export default function SearchCombobox({
  id = 'destinations-search',
  value,
  onChange,
  onClear,
  onSelectItem,
  catalog,
  placeholder = 'Search city, state, style…',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const grouped = useMemo(
    () => buildSearchSuggestions(value, catalog, { limitPerGroup: 4 }),
    [value, catalog]
  );

  // Flattened list matching render order for reliable ArrowDown/ArrowUp keyboard traversal
  const flatItems = useMemo(
    () => GROUP_META.flatMap(({ key }) => grouped[key] || []),
    [grouped]
  );

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setActiveIdx(-1);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const pick = (item) => {
    setOpen(false);
    setActiveIdx(-1);
    onSelectItem(item);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      if (flatItems.length > 0) setActiveIdx((i) => Math.min(i + 1, flatItems.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatItems.length > 0) setActiveIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      if (open && activeIdx >= 0 && flatItems[activeIdx]) {
        e.preventDefault();
        pick(flatItems[activeIdx]);
      } else {
        setOpen(false);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIdx(-1);
    }
  };

  const showDropdown = open && value.trim().length > 0;
  const activeId = showDropdown && activeIdx >= 0 && flatItems[activeIdx] ? flatItems[activeIdx].id : undefined;

  let cursor = -1;

  return (
    <div ref={wrapperRef} className={`relative min-w-0 ${className}`}>
      <label htmlFor={id} className="sr-only">
        Search destinations, states, cities, attractions, or categories
      </label>
      <div className="relative flex items-center rounded-full bg-[#FFFDFA] border border-[#E7BE7B]/55 focus-within:ring-2 focus-within:ring-[#E7BE7B] transition-shadow">
        <Search className="w-4 h-4 text-[#123D36] absolute left-3.5 pointer-events-none" aria-hidden="true" />
        <input
          ref={inputRef}
          id={id}
          name="q"
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={showDropdown}
          aria-controls={`${id}-listbox`}
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          value={value}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActiveIdx(-1);
          }}
          onKeyDown={handleKeyDown}
          className="w-full min-h-[44px] min-w-0 pl-10 pr-10 py-2.5 bg-transparent text-[15px] text-[#172822] placeholder-[#566A62] rounded-full focus:outline-none focus-visible:outline-none"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              onClear();
              setActiveIdx(-1);
              inputRef.current?.focus();
            }}
            className="absolute right-2 w-8 h-8 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#E6EFE9] hover:text-[#123D36] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 mt-2 max-h-[380px] overflow-y-auto rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] shadow-[0_22px_48px_-12px_rgba(11,39,34,0.4)] py-2 z-50 text-left text-[#172822]"
        >
          {grouped.total === 0 ? (
            <div className="px-4 py-5 text-center">
              <p className="text-sm font-semibold text-[#172822]">No matching suggestions</p>
              <p className="text-xs text-[#566A62] mt-1">
                Try a destination (Goa, Jaipur), alias (Banaras, Ladakh), or style (Heritage, Beach).
              </p>
            </div>
          ) : (
            GROUP_META.map(({ key, heading, Icon }) => {
              const items = grouped[key] || [];
              if (items.length === 0) return null;
              return (
                <div key={key} className="mb-1.5 last:mb-0">
                  <p className="px-4 pt-1.5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#566A62] flex items-center gap-1.5">
                    <Icon className="w-3 h-3 text-[#983E25]" aria-hidden="true" />
                    {heading}
                  </p>
                  {items.map((item) => {
                    cursor++;
                    const isSelected = cursor === activeIdx;
                    return (
                      <button
                        key={item.id}
                        id={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => pick(item)}
                        className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#E6EFE9] text-[#123D36]' : 'hover:bg-[#F2EDE4]'
                        }`}
                      >
                        <span className="font-semibold text-sm truncate">{item.label}</span>
                        <span className="text-xs text-[#566A62] truncate shrink-0 max-w-[52%]">{item.meta}</span>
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
