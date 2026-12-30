// Sticky Desktop Package Inquiry Panel + Safe-Area Mobile Conversion Bar (Phase 16).
// Transfers ONLY non-PII trip preferences (date, flexible, travelers, group, stay) to /contact.
// Zero invented prices, urgency alerts, or confirmed booking claims.

import { useState } from 'react';
import { ArrowRight, Compass, Download, MessageCircle, Phone } from 'lucide-react';
import { Button, ButtonLink } from '../ui/Button.jsx';
import { telHref, whatsappHref } from '../../config/business.js';
import { buildInquiryUrl, buildPlanTripUrl } from '../../config/routes.js';
import { todayLocalISO } from '../../domain/itineraryBuilder.js';

const STAY_OPTIONS = [
  'Need Accommodation',
  'Standard Stay',
  'Premium Stay',
  'Luxury Stay',
  'Heritage Property',
  'Resort',
  'Homestay',
  'Budget Stay',
];

const GROUP_OPTIONS = ['Couple', 'Family', 'Friends / Group', 'Solo'];

export function PackageInquiryPanel({ model, onDownloadPdf, isDownloadingPdf }) {
  const [flexible, setFlexible] = useState(true);
  const [date, setDate] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [groupType, setGroupType] = useState('Couple');
  const [stay, setStay] = useState('Need Accommodation');

  const inquiryHref = buildInquiryUrl({
    type: 'package',
    packageSlug: model.slug,
    prefs: {
      flexible,
      date: flexible ? '' : date,
      travelers,
      groupType,
      stay,
    },
  });

  const customizeHref = buildPlanTripUrl({ packageSlug: model.slug });

  return (
    <aside
      aria-label={`Request a quote for ${model.name}`}
      className="hidden lg:block sticky top-[calc(var(--nav-h)+4.5rem)] rounded-2xl bg-[#123D36] text-[#F8F5EF] border border-[#E7BE7B]/35 p-6 shadow-[0_20px_48px_-14px_rgba(11,39,34,0.3)] space-y-5"
    >
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E7BE7B] mb-1">
          {model.kindLabel} · {model.durationLabel}
        </p>
        <h2
          className="text-2xl font-bold leading-tight text-[#F8F5EF]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {model.name}
        </h2>
        <div className="mt-3 pt-3 border-t border-[#25574E] flex items-baseline justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#D6E4DB]/80">
            Pricing
          </span>
          <span className="text-sm font-bold text-[#E7BE7B]">{model.pricing.status}</span>
        </div>
        <p className="mt-1.5 text-[11px] text-[#D6E4DB]/85 leading-relaxed">
          Inquiry only — availability and final pricing are confirmed personally by our team.
        </p>
      </div>

      {/* Preliminary non-PII trip preferences */}
      <div className="space-y-3 pt-3 border-t border-[#25574E] text-xs">
        <label className="flex items-center gap-2 text-[#F8F5EF] font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={flexible}
            onChange={(e) => setFlexible(e.target.checked)}
            className="w-4 h-4 accent-[#E7BE7B]"
          />
          <span>Travel dates are flexible</span>
        </label>

        {!flexible && (
          <div className="space-y-1">
            <label htmlFor="pkg-panel-date" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#D6E4DB]">
              Preferred Start Date
            </label>
            <input
              id="pkg-panel-date"
              type="date"
              min={todayLocalISO()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[38px] px-3 rounded-xl bg-[#0B2722] border border-[#2E665C] text-[#F8F5EF] text-xs focus:outline-none focus:border-[#E7BE7B]"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label htmlFor="pkg-panel-travelers" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#D6E4DB]">
              Travelers
            </label>
            <input
              id="pkg-panel-travelers"
              type="number"
              min={1}
              max={50}
              value={travelers}
              onChange={(e) => setTravelers(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
              className="w-full min-h-[38px] px-3 rounded-xl bg-[#0B2722] border border-[#2E665C] text-[#F8F5EF] text-xs focus:outline-none focus:border-[#E7BE7B]"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="pkg-panel-group" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#D6E4DB]">
              Group Type
            </label>
            <select
              id="pkg-panel-group"
              value={groupType}
              onChange={(e) => setGroupType(e.target.value)}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#0B2722] border border-[#2E665C] text-[#F8F5EF] text-xs focus:outline-none focus:border-[#E7BE7B]"
            >
              {GROUP_OPTIONS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="pkg-panel-stay" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#D6E4DB]">
            Accommodation Preference
          </label>
          <select
            id="pkg-panel-stay"
            value={stay}
            onChange={(e) => setStay(e.target.value)}
            className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#0B2722] border border-[#2E665C] text-[#F8F5EF] text-xs focus:outline-none focus:border-[#E7BE7B]"
          >
            {STAY_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2.5 pt-2">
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
          to={customizeHref}
          variant="outline-inverse"
          size="sm"
          fullWidth
          leftIcon={<Compass className="w-3.5 h-3.5" />}
        >
          Customize This Package
        </ButtonLink>
        <Button
          variant="ghost"
          size="sm"
          fullWidth
          disabled={isDownloadingPdf}
          onClick={onDownloadPdf}
          leftIcon={<Download className="w-3.5 h-3.5 text-[#E7BE7B]" />}
          className="!text-[#D6E4DB] hover:!bg-[#1E534A] hover:!text-[#F8F5EF]"
        >
          {isDownloadingPdf ? 'Generating PDF…' : 'Download Itinerary PDF'}
        </Button>
      </div>

      <div className="pt-3 border-t border-[#25574E] flex flex-col gap-2 text-xs font-semibold">
        <a href={telHref} className="inline-flex items-center gap-2 text-[#D6E4DB] hover:text-[#E7BE7B] transition-colors">
          <Phone className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
          Speak to a Travel Expert
        </a>
        <a
          href={whatsappHref(`Hi Safar Hamara, I would like a personalized quote for the ${model.name} (${model.durationLabel}).`)}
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

export function PackageMobileBar({ model }) {
  const inquiryHref = buildInquiryUrl({ type: 'package', packageSlug: model.slug, prefs: { flexible: true } });
  return (
    <div
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0B2722] border-t border-[#E7BE7B]/35 px-4 pt-2.5 flex items-center justify-between gap-3"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#E7BE7B] truncate">
          {model.durationDays ? `${model.durationDays}D / ${model.durationNights}N` : 'Flexible'} · Quote on Request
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
        Request Quote
      </ButtonLink>
    </div>
  );
}
