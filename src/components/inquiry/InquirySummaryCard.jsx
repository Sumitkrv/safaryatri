// Sticky Inquiry Summary Sidebar (Phase 17).
// Shows resolved package / destination / itinerary context, honest quotation notice,
// verified phone/email, and customer-reviewed WhatsApp alternative (non-PII only).

import { Check, MessageCircle, Mail, Phone, ShieldCheck } from 'lucide-react';
import SafeImage from '../SafeImage.jsx';
import { BUSINESS, mailHref, telHref, whatsappHref } from '../../config/business.js';
import { INQUIRY_TYPE_LABELS, buildWhatsAppInquiryMessage } from '../../domain/inquiryContract.js';

export default function InquirySummaryCard({ state, context }) {
  const typeLabel = INQUIRY_TYPE_LABELS[state.inquiryType] || 'General';
  const waMsg = buildWhatsAppInquiryMessage(state, context);
  const totalTravelers = (Number(state.adults) || 1) + (Number(state.children) || 0);

  return (
    <aside
      aria-label="Trip inquiry summary"
      className="rounded-2xl bg-[#123D36] text-[#F8F5EF] border border-[#E7BE7B]/35 overflow-hidden shadow-[0_18px_44px_-14px_rgba(11,39,34,0.28)] lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]"
    >
      {context.image && (
        <div className="relative aspect-[16/9] bg-[#0B2722] overflow-hidden">
          <SafeImage
            src={context.image}
            alt={context.packageName || context.destination || 'India travel'}
            sizes="(max-width: 1024px) 100vw, 35vw"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#123D36] via-[#123D36]/20 to-transparent" aria-hidden="true" />
        </div>
      )}

      <div className="p-5 sm:p-6 space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E7BE7B]">
            {typeLabel} Inquiry
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F8F5EF] mt-1 leading-snug" style={{ fontFamily: 'var(--font-display)' }}>
            {context.packageName || state.destination || context.destination || 'Plan Your India Trip'}
          </h2>
          {context.duration && (
            <p className="text-xs font-semibold text-[#D6E4DB] mt-1">{context.duration}</p>
          )}
        </div>

        <dl className="space-y-2 text-xs py-3 border-t border-b border-[#25574E] text-[#D6E4DB]">
          <div className="flex justify-between gap-3">
            <dt>Travelers</dt>
            <dd className="font-bold text-[#F8F5EF]">{totalTravelers} ({state.groupType || 'Couple'})</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Dates</dt>
            <dd className="font-bold text-[#F8F5EF] text-right">
              {state.flexibleDates
                ? state.approxMonth ? `Flexible (${state.approxMonth})` : 'Flexible'
                : state.startDate || 'Not set'}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Pricing</dt>
            <dd className="font-bold text-[#E7BE7B]">Request a Quote</dd>
          </div>
        </dl>

        {Array.isArray(context.inclusions) && context.inclusions.length > 0 && (
          <ul className="space-y-1.5 text-xs text-[#D6E4DB]">
            {context.inclusions.slice(0, 4).map((inc) => (
              <li key={inc} className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#E7BE7B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{inc}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="rounded-xl bg-[#0B2722]/70 border border-[#25574E] p-3 text-[11px] text-[#D6E4DB] flex items-start gap-2 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#E7BE7B] shrink-0 mt-0.5" aria-hidden="true" />
          <span>Submitting requests a personalized quotation only — no payment is taken and nothing is booked automatically.</span>
        </div>

        <div className="space-y-2 pt-1 text-xs font-semibold">
          <a
            href={whatsappHref(waMsg)}
            target="_blank"
            rel="noreferrer noopener"
            className="w-full min-h-[40px] px-4 rounded-full bg-[#1E5C45] hover:bg-[#174936] text-[#F8F5EF] border border-[#E7BE7B]/35 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#E7BE7B]" aria-hidden="true" />
            Review &amp; Send on WhatsApp
          </a>
          <div className="flex flex-col gap-1.5 pt-2 text-[#D6E4DB]">
            <a href={telHref} className="inline-flex items-center gap-2 hover:text-[#E7BE7B]">
              <Phone className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
              {BUSINESS.phoneDisplay}
            </a>
            <a href={mailHref} className="inline-flex items-center gap-2 hover:text-[#E7BE7B] break-all">
              <Mail className="w-3.5 h-3.5 text-[#E7BE7B] shrink-0" aria-hidden="true" />
              {BUSINESS.email}
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
