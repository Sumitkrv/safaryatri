// Accessible Package Details Modal (Phase 15 bridge until Phase 16 builds /packages/:slug).
// Renders strictly verified package data: inclusions, exclusions, meal/flight/transfer status, and itinerary.

import { ArrowRight, Check, Compass } from 'lucide-react';
import { Modal } from '../ui/Overlays.jsx';
import { ButtonLink } from '../ui/Button.jsx';
import { Badge } from '../ui/Card.jsx';
import { buildContactUrl, buildPlanTripUrl } from '../../config/routes.js';
import SafeImage from '../SafeImage.jsx';

export default function PackageDetailModal({ pkg, open, onClose }) {
  if (!pkg) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={pkg.name}
      subtitle={`${pkg.kindLabel} · ${pkg.destination} · ${pkg.durationLabel}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-6">
        {pkg.image && (
          <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#123D36]">
            <SafeImage src={pkg.image} alt={pkg.name} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Badge variant="forest">{pkg.kindLabel}</Badge>
          {pkg.style && <Badge variant="sage">{pkg.style}</Badge>}
          <Badge variant="gold">Pricing on Request</Badge>
        </div>

        {pkg.description && <p className="text-sm text-[#455A52] leading-relaxed">{pkg.description}</p>}

        {/* Key Logistics Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#F8F5EF] border border-[#E4DFD5] rounded-xl p-4">
          <div>
            <dt className="font-bold uppercase tracking-[0.08em] text-[#566A62]">Accommodation</dt>
            <dd className="text-[#172822] font-semibold mt-0.5">{pkg.hotelTier || 'Confirmed in quotation'}</dd>
          </div>
          <div>
            <dt className="font-bold uppercase tracking-[0.08em] text-[#566A62]">Meals</dt>
            <dd className="text-[#172822] font-semibold mt-0.5">{pkg.mealPlan}</dd>
          </div>
          <div>
            <dt className="font-bold uppercase tracking-[0.08em] text-[#566A62]">Flights</dt>
            <dd className="text-[#172822] font-semibold mt-0.5">{pkg.flightStatus}</dd>
          </div>
          <div>
            <dt className="font-bold uppercase tracking-[0.08em] text-[#566A62]">Transfers</dt>
            <dd className="text-[#172822] font-semibold mt-0.5">{pkg.transferStatus}</dd>
          </div>
        </dl>

        {/* Inclusions & Exclusions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#123D36]">Configured Inclusions</h3>
            {pkg.inclusions.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-[#455A52]">
                {pkg.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#566A62]">Inclusions are customized and shared in your quotation.</p>
            )}
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#983E25]">Exclusions</h3>
            {pkg.exclusions.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-[#455A52] list-disc pl-4">
                {pkg.exclusions.map((exc) => (
                  <li key={exc}>{exc}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#566A62]">Specific exclusions, taxes, and optional extras are outlined in your final quotation.</p>
            )}
          </div>
        </div>

        {/* Sample Itinerary */}
        {pkg.itinerary.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#123D36]">Proposed Outline</h3>
            <ol className="space-y-2.5">
              {pkg.itinerary.map((item) => (
                <li key={item.day} className="rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-3 text-xs">
                  <span className="font-bold text-[#983E25] uppercase tracking-[0.08em]">{item.day}</span>
                  <p className="font-bold text-[#172822] mt-0.5">{item.title}</p>
                  <p className="text-[#455A52] mt-1 leading-relaxed">{item.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="pt-4 border-t border-[#E4DFD5] flex flex-wrap gap-3">
          <ButtonLink
            to={buildContactUrl({ type: 'package', packageSlug: pkg.slug })}
            variant="primary"
            size="md"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Request a Quote
          </ButtonLink>
          <ButtonLink
            to={buildPlanTripUrl({ destination: pkg.destination })}
            variant="outline"
            size="md"
            leftIcon={<Compass className="w-4 h-4" />}
          >
            Customize in Planner
          </ButtonLink>
        </div>
      </div>
    </Modal>
  );
}
