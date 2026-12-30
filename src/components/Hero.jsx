import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Search, MapPin, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef, useCallback } from 'react';
import indiaDestinations from '../data/indiaDestinations';
import { getAutocompleteSuggestions, normaliseQuery } from '../utils/searchDestinations';
import { buildDestinationDetailUrl, buildSearchUrl, ROUTES } from '../config/routes.js';
import { ButtonLink } from './ui/Button.jsx';
import { EASE_EDITORIAL } from '../design-system/motion.js';
import { HERO_MEDIA } from '../data/imageManifest.js';

export default function Hero() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggIndex, setActiveSuggIndex] = useState(-1);

  const debounceRef = useRef(null);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const updateSuggestions = useCallback((value) => {
    clearTimeout(debounceRef.current);
    if (!normaliseQuery(value)) {
      setSuggestions([]);
      setShowSuggestions(false);
      setActiveSuggIndex(-1);
      return;
    }
    debounceRef.current = setTimeout(() => {
      const results = getAutocompleteSuggestions(value, indiaDestinations, 6);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
      setActiveSuggIndex(-1);
    }, 200);
  }, []);

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const pickSuggestion = (sugg) => {
    setDestination(sugg.name);
    setShowSuggestions(false);
    setActiveSuggIndex(-1);
    navigate(buildDestinationDetailUrl(sugg.slug));
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const q = normaliseQuery(destination);
    setShowSuggestions(false);

    if (!q) {
      navigate(ROUTES.SEARCH);
      return;
    }

    const matches = getAutocompleteSuggestions(q, indiaDestinations, 2);
    if (matches.length === 1 || (matches.length > 0 && matches[0].isExact)) {
      navigate(buildDestinationDetailUrl(matches[0].slug));
      return;
    }

    navigate(buildSearchUrl({ destination: destination.trim() }));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown' && showSuggestions) {
      e.preventDefault();
      setActiveSuggIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp' && showSuggestions) {
      e.preventDefault();
      setActiveSuggIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      if (showSuggestions && activeSuggIndex >= 0 && suggestions[activeSuggIndex]) {
        e.preventDefault();
        pickSuggestion(suggestions[activeSuggIndex]);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setActiveSuggIndex(-1);
    }
  };

  const clearInput = () => {
    setDestination('');
    setSuggestions([]);
    setShowSuggestions(false);
    setActiveSuggIndex(-1);
    inputRef.current?.focus();
  };

  const activeDescendantId =
    showSuggestions && activeSuggIndex >= 0 && suggestions[activeSuggIndex]
      ? `hero-sugg-${suggestions[activeSuggIndex].slug}`
      : undefined;

  return (
    <section
      aria-label="Welcome to Safar Hamara"
      className="relative flex flex-col bg-[#0B2722] border-b border-[#E7BE7B]/25"
    >
      {/* Keep fixed navbar clear of artwork on small/tablet screens */}
      <div aria-hidden="true" className="h-[var(--nav-h)] bg-[#0B2722] lg:hidden shrink-0" />

      {/* ── Unobstructed Scenic Artwork Band ── */}
      <div className="relative w-full overflow-hidden bg-[#0B2722] aspect-[4/3] sm:aspect-[16/8.5] lg:aspect-auto lg:h-[56vh] lg:min-h-[420px] lg:max-h-[580px]">
        <picture className="contents">
          {/* Taller crop on phones so the subject is not reduced to a thin strip */}
          <source
            media="(max-width: 639px)"
            type="image/avif"
            srcSet={`${HERO_MEDIA.mobile720} 720w, ${HERO_MEDIA.mobile1080} 1080w`}
            sizes="100vw"
          />
          <source
            type="image/avif"
            srcSet={`${HERO_MEDIA.avif960} 960w, ${HERO_MEDIA.avif1600} 1600w, ${HERO_MEDIA.avif1920} 1920w`}
            sizes="100vw"
          />
          <img
            src={HERO_MEDIA.fallbackJpg}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            alt="Golden-hour view from a carved sandstone palace balcony overlooking misty green Himalayan valleys and sunlit peaks"
            className="w-full h-full object-cover object-center"
          />
        </picture>
        {/* Gentle top scrim on desktop for transparent Navbar legibility */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-x-0 top-0 h-28 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(11,39,34,0.58) 0%, rgba(11,39,34,0) 100%)',
          }}
        />
        {/* Soft bottom dissolve seamlessly into the Deep Forest editorial band */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 sm:h-24 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(11,39,34,0) 0%, rgba(11,39,34,0.92) 86%, #0B2722 100%)',
          }}
        />
      </div>

      {/* ── Zero-Collision Editorial Headline, Search & CTAs Band ── */}
      <div className="relative z-20 w-full bg-[#0B2722] pt-2 pb-9 sm:pb-11 lg:pt-3 lg:pb-12">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="type-eyebrow text-[#E7BE7B] mb-2">
            Safar Hamara · Independent India Travel Planning
          </p>
          <h1
            className="font-bold text-[#F8F5EF] tracking-tight [text-wrap:balance]"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.75rem, 3.6vw, 2.95rem)',
              lineHeight: 1.14,
            }}
          >
            Curated Journeys Across India
          </h1>

          {/* Working Destination Search Bar with accessible autocomplete */}
          <div ref={wrapperRef} className="relative max-w-xl mx-auto mt-5 text-left">
            <form
              onSubmit={handleSearch}
              role="search"
              aria-label="Search destinations"
              className="flex items-center gap-2 p-1.5 pl-4 rounded-full bg-[#FFFDFA] border border-[#E7BE7B]/55 shadow-[0_14px_38px_-8px_rgba(0,0,0,0.45)] focus-within:ring-2 focus-within:ring-[#E7BE7B] focus-within:border-[#E7BE7B]"
            >
              <Search className="w-4 h-4 text-[#123D36] shrink-0" aria-hidden="true" />
              <label htmlFor="hero-destination-search" className="sr-only">
                Search an Indian city or destination
              </label>
              <input
                ref={inputRef}
                id="hero-destination-search"
                name="destination"
                type="text"
                autoComplete="off"
                role="combobox"
                aria-expanded={showSuggestions}
                aria-controls="hero-search-suggestions"
                aria-autocomplete="list"
                aria-activedescendant={activeDescendantId}
                value={destination}
                onChange={(e) => {
                  const val = e.target.value;
                  setDestination(val);
                  updateSuggestions(val);
                }}
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggestions(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search a city..."
                className="w-full min-w-0 bg-transparent text-[15px] text-[#172822] placeholder-[#566A62] focus:outline-none focus-visible:outline-none py-2"
              />
              {destination && (
                <button
                  type="button"
                  onClick={clearInput}
                  aria-label="Clear destination search"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#E6EFE9] hover:text-[#123D36] shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 sm:px-6 rounded-full bg-[#B64E32] hover:bg-[#9B3F26] active:bg-[#84331D] text-white text-sm font-bold transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]"
              >
                <span>Search</span>
                <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
              </button>
            </form>

            {/* Autocomplete Listbox */}
            <AnimatePresence>
              {showSuggestions && suggestions.length > 0 && (
                <motion.ul
                  id="hero-search-suggestions"
                  role="listbox"
                  aria-label="Destination suggestions"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                  className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] shadow-[0_22px_48px_-12px_rgba(11,39,34,0.45)] overflow-hidden py-1.5 z-40"
                >
                  {suggestions.map((sugg, idx) => {
                    const isActive = idx === activeSuggIndex;
                    return (
                      <li key={sugg.id} role="presentation">
                        <button
                          id={`hero-sugg-${sugg.slug}`}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => pickSuggestion(sugg)}
                          className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#E6EFE9] text-[#123D36]'
                              : 'text-[#172822] hover:bg-[#F2EDE4]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <MapPin className="w-4 h-4 text-[#B64E32] shrink-0" aria-hidden="true" />
                            <span className="font-semibold text-sm truncate">{sugg.name}</span>
                          </span>
                          <span className="text-xs text-[#566A62] shrink-0">{sugg.state}</span>
                        </button>
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {/* Secondary Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
            <ButtonLink
              to={ROUTES.EXPLORE_INDIA}
              variant="secondary"
              size="md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="border border-[#E7BE7B]/45 focus-visible:outline-[#E7BE7B]"
            >
              Explore All States
            </ButtonLink>
            <ButtonLink
              to={ROUTES.PACKAGES}
              variant="outline-inverse"
              size="md"
            >
              View Packages
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
