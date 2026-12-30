// Editorial Package Card (Phase 15).
// Separates Service Tier vs Destination Package clearly; honest "Request a Quote" pricing;
// zero fabricated ratings, booking counts, or countdown badges.

import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Heart, Scale } from 'lucide-react';
import SafeImage from '../SafeImage.jsx';
import { Badge } from '../ui/Card.jsx';
import { ButtonLink } from '../ui/Button.jsx';
import { buildContactUrl, buildPackageDetailUrl } from '../../config/routes.js';

export default function PackageCard({
  pkg,
  isSaved,
  isCompared,
  onToggleSave,
  onToggleCompare,
  onOpenDetails,
}) {
  const isTier = pkg.kind === 'tier';

  return (
    <article
      className={`group min-w-0 flex flex-col h-full rounded-2xl overflow-hidden border transition-all duration-300 ${
        isTier
          ? 'bg-[#123D36] text-[#F8F5EF] border-[#E7BE7B]/45 shadow-[0_14px_34px_-12px_rgba(11,39,34,0.28)]'
          : 'bg-[#FFFDFA] text-[#172822] border-[#E4DFD5] hover:border-[#123D36] shadow-[0_6px_20px_-8px_rgba(18,61,54,0.08)]'
      }`}
    >
      {/* Image Stage */}
      <div className="relative aspect-[16/10] bg-[#0B2722] overflow-hidden">
        <Link to={buildPackageDetailUrl(pkg.slug)} className="block w-full h-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E7BE7B]">
          <SafeImage
            src={pkg.image}
            alt={pkg.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -bottom-px bg-gradient-to-t from-[#0B2722]/90 via-[#0B2722]/25 to-transparent pointer-events-none"
          />
        </Link>

        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          <Badge variant={isTier ? 'gold' : 'forest'}>{pkg.kindLabel}</Badge>
          {pkg.style && <Badge variant="sage">{pkg.style}</Badge>}
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(pkg.slug)}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? 'Remove' : 'Save'} ${pkg.name} ${isSaved ? 'from' : 'to'} saved packages`}
          className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
            isSaved
              ? 'bg-[#B64E32] border-[#B64E32] text-white'
              : 'bg-[#0B2722]/65 border-[#E7BE7B]/45 text-[#F8F5EF] hover:bg-[#123D36]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>

        <div className="absolute bottom-3.5 left-4 right-4 text-[#F8F5EF]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7BE7B]">
            {pkg.destination}
          </p>
          <h3
            className="text-xl font-bold leading-tight mt-0.5"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <Link to={buildPackageDetailUrl(pkg.slug)} className="hover:text-[#E7BE7B] transition-colors">
              {pkg.name}
            </Link>
          </h3>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-5">
        <div className="space-y-3.5">
          <div className={`flex flex-wrap items-center justify-between gap-2 text-xs font-semibold ${isTier ? 'text-[#D6E4DB]' : 'text-[#566A62]'}`}>
            <span className="inline-flex items-center gap-1.5">
              <Clock className={`w-3.5 h-3.5 ${isTier ? 'text-[#E7BE7B]' : 'text-[#123D36]'}`} aria-hidden="true" />
              {pkg.durationLabel}
            </span>
            {pkg.hotelTier && <span>{pkg.hotelTier}</span>}
          </div>

          {pkg.inclusions.length > 0 ? (
            <ul className="space-y-1.5 text-xs leading-relaxed">
              {pkg.inclusions.slice(0, 4).map((inc) => (
                <li key={inc} className="flex items-start gap-2">
                  <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isTier ? 'text-[#E7BE7B]' : 'text-[#123D36]'}`} aria-hidden="true" />
                  <span className={isTier ? 'text-[#F8F5EF]/90' : 'text-[#455A52]'}>{inc}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`text-xs leading-relaxed ${isTier ? 'text-[#D6E4DB]' : 'text-[#455A52]'}`}>
              {pkg.description || 'Inclusions and stay options are confirmed in your personalized quotation.'}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className={`pt-4 border-t space-y-3 ${isTier ? 'border-[#25574E]' : 'border-[#E4DFD5]'}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className={`block text-[10px] font-bold uppercase tracking-[0.1em] ${isTier ? 'text-[#D6E4DB]/80' : 'text-[#566A62]'}`}>
                Pricing
              </span>
              <span className={`text-xs font-bold ${isTier ? 'text-[#E7BE7B]' : 'text-[#172822]'}`}>
                {pkg.pricingStatus}
              </span>
            </div>

            <button
              type="button"
              aria-pressed={isCompared}
              onClick={() => onToggleCompare(pkg.slug)}
              className={`min-h-[34px] px-3 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                isCompared
                  ? 'bg-[#E7BE7B] text-[#172822] border-[#E7BE7B]'
                  : isTier
                    ? 'bg-transparent text-[#F8F5EF] border-[#E7BE7B]/45 hover:bg-[#1E534A]'
                    : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36]'
              }`}
            >
              <Scale className="w-3 h-3" aria-hidden="true" />
              {isCompared ? 'Comparing' : 'Compare'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={buildPackageDetailUrl(pkg.slug)}
              className={`min-h-[40px] px-3 rounded-full text-xs font-semibold border inline-flex items-center justify-center transition-colors ${
                isTier
                  ? 'border-[#E7BE7B]/55 text-[#F8F5EF] hover:bg-[#1E534A]'
                  : 'border-[#123D36] text-[#123D36] hover:bg-[#E6EFE9]'
              }`}
            >
              View Details
            </Link>
            <ButtonLink
              to={buildContactUrl({ type: 'package', packageSlug: pkg.slug })}
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Request Quote
            </ButtonLink>
          </div>
        </div>
      </div>
    </article>
  );
}
