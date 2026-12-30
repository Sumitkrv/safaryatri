// Reusable Searchable & Filterable FAQ Explorer (Phase 20).
// Uses centralized src/data/faqs.js and the accessible Phase 04 Accordion primitive.

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, MessageCircle, ArrowRight } from 'lucide-react';
import { ALL_FAQS, FAQ_CATEGORIES, filterFaqs } from '../../data/faqs.js';
import { whatsappHref } from '../../config/business.js';
import { ROUTES } from '../../config/routes.js';
import { Accordion, FilterChip } from '../ui/Overlays.jsx';

export default function FaqExplorer({ initialCategory = 'all' }) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => filterFaqs({ category, query }),
    [category, query]
  );

  const visibleCategories = useMemo(() => {
    const counts = new Map();
    for (const item of ALL_FAQS) {
      counts.set(item.category, (counts.get(item.category) || 0) + 1);
    }
    return FAQ_CATEGORIES.filter((c) => c.id === 'all' || (counts.get(c.id) || 0) > 0).map((c) => ({
      ...c,
      count: c.id === 'all' ? ALL_FAQS.length : counts.get(c.id),
    }));
  }, []);

  const clearFilters = () => {
    setCategory('all');
    setQuery('');
  };

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <div className="max-w-2xl mx-auto">
        <label htmlFor="faq-search-input" className="sr-only">
          Search frequently asked questions
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#566A62] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="faq-search-input"
            type="text"
            role="searchbox"
            inputMode="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search quotes, refunds, trips…"
            className="w-full min-h-[48px] pl-11 pr-11 rounded-full bg-[#FFFDFA] border border-[#D9D5CC] text-sm text-[#172822] placeholder-[#566A62] focus:outline-none focus:border-[#123D36] focus:ring-2 focus:ring-[#123D36]/15 shadow-[0_6px_18px_-10px_rgba(11,39,34,0.12)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear FAQ search"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#E6EFE9] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div
        role="group"
        aria-label="FAQ categories"
        className="flex flex-wrap justify-center gap-2"
      >
        {visibleCategories.map((cat) => (
          <FilterChip
            key={cat.id}
            active={category === cat.id}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label} ({cat.count})
          </FilterChip>
        ))}
      </div>

      {/* Live Result Summary */}
      <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#566A62]">
        <p role="status" aria-live="polite">
          Showing <strong className="text-[#172822]">{filtered.length}</strong> of {ALL_FAQS.length} answers
          {category !== 'all' ? ` in ${FAQ_CATEGORIES.find((c) => c.id === category)?.label}` : ''}
          {query.trim() ? ` matching “${query.trim()}”` : ''}
        </p>
        {(category !== 'all' || query.trim()) && (
          <button
            type="button"
            onClick={clearFilters}
            className="font-bold text-[#123D36] hover:text-[#983E25] underline underline-offset-2 cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Results Accordion or Empty State */}
      <div className="max-w-3xl mx-auto">
        {filtered.length > 0 ? (
          <Accordion
            key={`${category}:${query.trim()}`}
            items={filtered}
            defaultOpenIndex={0}
            className="bg-[#FFFDFA] rounded-2xl border border-[#E4DFD5] px-5 sm:px-7 divide-y divide-[#ECE7DD]"
          />
        ) : (
          <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-8 sm:p-10 text-center space-y-4">
            <h3
              className="text-xl font-bold text-[#172822]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              No matching questions found
            </h3>
            <p className="text-sm text-[#455A52] max-w-md mx-auto">
              Try a broader keyword or reset the category filter — or ask our team directly for an accurate answer.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[42px] px-5 rounded-full bg-[#123D36] text-[#F8F5EF] text-xs font-bold cursor-pointer hover:bg-[#0B2722]"
              >
                Show all questions
              </button>
              <a
                href={whatsappHref('Hi Safar Hamara, I have a question that was not listed on your FAQ page.')}
                target="_blank"
                rel="noreferrer noopener"
                className="min-h-[42px] px-5 rounded-full border border-[#123D36] text-[#123D36] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#E6EFE9]"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" /> Ask on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Helpful Contact Footer Card */}
      <div className="max-w-3xl mx-auto rounded-2xl bg-[#123D36] text-[#F8F5EF] border border-[#E7BE7B]/30 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E7BE7B]">
            Still have a question?
          </p>
          <p
            className="text-lg sm:text-xl font-bold leading-snug"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Speak directly with a travel planner.
          </p>
        </div>
        <Link
          to={ROUTES.CONTACT}
          className="min-h-[44px] px-6 rounded-full bg-[#B64E32] hover:bg-[#9B3F26] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shrink-0 transition-colors"
        >
          Contact Us <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
