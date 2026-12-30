// Sticky Desktop Inquiry Sidebar & Compact Mobile Conversion Bar (Phase 11).
// Zero fake discounts, countdowns, or invented starting prices.

import { ArrowRight, Phone, MessageCircle, Clock, Sun } from 'lucide-react';
import { ButtonLink } from '../ui/Button.jsx';
import { telHref, whatsappHref } from '../../config/business.js';

export function DestinationStickyPanel({ model, inquiryHref, customHref }) {
  return (
    <aside
      aria-label={`Plan your trip to ${model.name}`}
      className="hidden lg:block sticky top-[calc(var(--nav-h)+5rem)] rounded-2xl bg-[#123D36] text-[#F8F5EF] border border-[#E7BE7B]/35 p-6 shadow-[0_20px_48px_-14px_rgba(11,39,34,0.3)] space-y-5"
    >
      <div>
        <p className="type-eyebrow text-[#E7BE7B] mb-1.5">Personalized Planning</p>
        <h2
          className="text-2xl font-bold leading-tight text-[#F8F5EF]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Plan your {model.name} journey
        </h2>
        <p className="mt-2 text-sm text-[#D6E4DB] leading-relaxed">
          Share your travel dates, stay style, and preferred pace. Our team replies personally with tailored options.
        </p>
      </div>

      {(model.durationDays || model.bestSeason) && (
        <div className="space-y-2 py-3.5 border-t border-b border-[#25574E] text-xs">
          {model.durationDays && (
            <p className="flex items-center justify-between gap-2 text-[#D6E4DB]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
                Suggested Duration
              </span>
              <span className="font-bold text-[#F8F5EF]">{model.durationDays} Nights</span>
            </p>
          )}
          {model.bestSeason && (
            <p className="flex items-center justify-between gap-2 text-[#D6E4DB]">
              <span className="inline-flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
                Best Season
              </span>
              <span className="font-bold text-[#F8F5EF]">{model.bestSeason}</span>
            </p>
          )}
        </div>
      )}

      <div className="space-y-2.5">
        <ButtonLink
          to={inquiryHref}
          variant="primary"
          size="md"
          fullWidth
          rightIcon={<ArrowRight className="w-4 h-4" />}
          className="focus-visible:outline-[#E7BE7B]"
        >
          Request a Quote
        </ButtonLink>
        <ButtonLink
          to={customHref}
          variant="outline-inverse"
          size="sm"
          fullWidth
        >
          Customize Itinerary
        </ButtonLink>
      </div>

      <div className="pt-3 border-t border-[#25574E] flex flex-col gap-2 text-xs font-semibold">
        <a
          href={telHref}
          className="inline-flex items-center gap-2 text-[#D6E4DB] hover:text-[#E7BE7B] transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
          Speak to a Travel Expert
        </a>
        <a
          href={whatsappHref(`Hi Safar Hamara, I would like to plan a trip to ${model.name}.`)}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 text-[#D6E4DB] hover:text-[#E7BE7B] transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
          Ask on WhatsApp
        </a>
      </div>
    </aside>
  );
}

export function DestinationMobileBar({ model, inquiryHref }) {
  return (
    <div
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B2722] border-t border-[#E7BE7B]/35 px-4 pt-2.5 flex items-center justify-between gap-3"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#E7BE7B] truncate">
          {model.stateName}
        </p>
        <p className="text-sm font-bold text-[#F8F5EF] truncate" style={{ fontFamily: 'var(--font-display)' }}>
          {model.name}
        </p>
      </div>
      <ButtonLink
        to={inquiryHref}
        variant="primary"
        size="sm"
        rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
        className="shrink-0"
      >
        Plan My Trip
      </ButtonLink>
    </div>
  );
}
