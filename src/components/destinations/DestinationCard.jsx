// Editorial Destination Card (Phase 09).
// Uses Phase 04 tokens, SafeImage AVIF delivery, proper sibling button/link semantics,
// and omits unverified ratings, booking counts, and irrelevant visa template chips.

import { Link } from 'react-router-dom';
import { Heart, MapPin, Clock, Sun, ArrowRight } from 'lucide-react';
import SafeImage from '../SafeImage.jsx';
import { Badge } from '../ui/Card.jsx';
import { ButtonLink } from '../ui/Button.jsx';
import {
  getDestinationExploreHref,
  getDestinationExploreLabel,
  getDestinationInquiryHref,
} from './destinationHelpers.js';

export default function DestinationCard({
  dest,
  isSaved,
  isHighlighted = false,
  onToggleSave,
  onHighlight,
  onClearHighlight,
}) {
  const exploreHref = getDestinationExploreHref(dest);
  const exploreLabel = getDestinationExploreLabel(dest);
  const inquiryHref = getDestinationInquiryHref(dest);

  return (
    <article
      onMouseEnter={onHighlight}
      onMouseLeave={onClearHighlight}
      onFocus={onHighlight}
      onBlur={onClearHighlight}
      className={`group min-w-0 flex flex-col h-full rounded-2xl overflow-hidden bg-[#FFFDFA] border shadow-[0_6px_20px_-8px_rgba(18,61,54,0.09)] hover:shadow-[0_18px_36px_-12px_rgba(11,39,34,0.16)] transition-all duration-300 ${
        isHighlighted ? 'border-[#B64E32] ring-1 ring-[#B64E32]/40' : 'border-[#E4DFD5] hover:border-[#BFC5BD]'
      }`}
    >
      {/* Image Stage */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#123D36]">
        <Link
          to={exploreHref}
          tabIndex={-1}
          aria-hidden="true"
          className="block w-full h-full"
        >
          <SafeImage
            src={dest.image}
            alt=""
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            fallbackClassName="pb-16 pt-10"
          />
        </Link>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -bottom-px bg-gradient-to-t from-[#0B2722]/90 via-[#0B2722]/25 to-transparent pointer-events-none"
        />

        {/* Category badge */}
        <div className="absolute top-3.5 left-3.5 pointer-events-none">
          <Badge variant="gold">{dest.tag}</Badge>
        </div>

        {/* Accessible Favorite button (sibling of link, never nested) */}
        <button
          type="button"
          onClick={(e) => onToggleSave(dest.id, e)}
          aria-label={`${isSaved ? 'Remove' : 'Save'} ${dest.name} ${isSaved ? 'from' : 'to'} saved destinations`}
          aria-pressed={isSaved}
          className={`absolute top-3 right-3 z-10 w-10 h-10 rounded-full flex items-center justify-center border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B] ${
            isSaved
              ? 'bg-[#B64E32] border-[#B64E32] text-white'
              : 'bg-[#0B2722]/65 border-[#E7BE7B]/40 text-[#F8F5EF] hover:bg-[#123D36]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>

        {/* Bottom title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-[#F8F5EF] pointer-events-none">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7BE7B] mb-0.5">
            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
            {dest.country}
          </p>
          <h3
            className="text-xl sm:text-2xl font-semibold leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {dest.name}
          </h3>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#983E25]">
            {dest.region} · {dest.tripType}
          </p>
          <p className="text-sm text-[#455A52] leading-relaxed line-clamp-2">
            {dest.desc}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#566A62]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#123D36]" aria-hidden="true" />
              {dest.durationDays} Nights
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-[#983E25]" aria-hidden="true" />
              {dest.bestSeason}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-3.5 border-t border-[#E4DFD5] flex items-center justify-between gap-3">
          <ButtonLink
            to={exploreHref}
            variant="secondary"
            size="sm"
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
          >
            {exploreLabel}
          </ButtonLink>
          <ButtonLink
            to={inquiryHref}
            variant="link"
            size="sm"
          >
            Enquire
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
