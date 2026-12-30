// Honest Post-Submission Confirmation Screen (Phase 17).
// Rendered ONLY after real API HTTP 2xx + { success: true }.
// Clearly states inquiry receipt without inventing a reference ID or claiming confirmation.

import { CheckCircle2, Compass, Download, Home, MessageCircle } from 'lucide-react';
import { Button, ButtonLink } from '../ui/Button.jsx';
import { BUSINESS, whatsappHref } from '../../config/business.js';
import { ROUTES } from '../../config/routes.js';
import { INQUIRY_TYPE_LABELS, buildWhatsAppInquiryMessage } from '../../domain/inquiryContract.js';

export default function InquiryConfirmation({
  payload,
  context,
  apiResult,
  onDownloadPdf,
  onStartAnother,
}) {
  // Display a reference ONLY if the actual backend returned one
  const realRef =
    apiResult?.referenceId ||
    apiResult?.reference ||
    apiResult?.data?.reference_id ||
    null;

  const waMsg = buildWhatsAppInquiryMessage(
    {
      inquiryType: payload.inquiryType,
      destination: payload.packageId ? context.packageName : context.destination,
      adults: payload.travelers.adults,
      children: payload.travelers.children,
      groupType: payload.travelers.groupType,
      flexibleDates: payload.flexibleDates,
      approxMonth: payload.travelDates.approxMonth,
      startDate: payload.travelDates.startDate,
      accommodation: payload.accommodationPreferences.category,
      vehicle: payload.transportPreferences.vehicle,
    },
    context
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl bg-[#FFFDFA] border border-[#C3D4C9] p-6 sm:p-10 shadow-[0_14px_38px_-14px_rgba(11,39,34,0.12)] space-y-6"
    >
      <div className="flex items-start gap-4">
        <span className="w-12 h-12 rounded-full bg-[#E6EFE9] text-[#123D36] flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#123D36]">
            {INQUIRY_TYPE_LABELS[payload.inquiryType]} Inquiry Received
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Your trip inquiry has been received.
          </h2>
          <p className="text-sm text-[#455A52] leading-relaxed">
            This is a quotation request, not a confirmed booking or payment receipt. {BUSINESS.responseExpectation}
          </p>
        </div>
      </div>

      {realRef && (
        <div className="rounded-xl bg-[#E6EFE9] border border-[#C3D4C9] px-4 py-3 text-xs">
          <span className="font-bold uppercase tracking-[0.08em] text-[#566A62] block">Reference ID</span>
          <span className="font-mono font-bold text-[#123D36] text-sm">{realRef}</span>
        </div>
      )}

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-5 text-xs">
        <div>
          <dt className="font-bold uppercase tracking-[0.08em] text-[#566A62]">Request Focus</dt>
          <dd className="text-sm font-semibold text-[#172822] mt-0.5">
            {context.packageName || context.destination || INQUIRY_TYPE_LABELS[payload.inquiryType]}
          </dd>
        </div>
        <div>
          <dt className="font-bold uppercase tracking-[0.08em] text-[#566A62]">Travelers</dt>
          <dd className="text-sm font-semibold text-[#172822] mt-0.5">
            {payload.travelers.adults} Adult{payload.travelers.adults === 1 ? '' : 's'}
            {payload.travelers.children > 0 ? `, ${payload.travelers.children} Child${payload.travelers.children === 1 ? '' : 'ren'}` : ''} ({payload.travelers.groupType})
          </dd>
        </div>
        <div>
          <dt className="font-bold uppercase tracking-[0.08em] text-[#566A62]">Preferred Dates</dt>
          <dd className="text-sm font-semibold text-[#172822] mt-0.5">
            {payload.flexibleDates
              ? payload.travelDates.approxMonth ? `Flexible (${payload.travelDates.approxMonth})` : 'Flexible dates'
              : [payload.travelDates.startDate, payload.travelDates.endDate].filter(Boolean).join(' to ') || 'Flexible'}
          </dd>
        </div>
        <div>
          <dt className="font-bold uppercase tracking-[0.08em] text-[#566A62]">Preferred Contact</dt>
          <dd className="text-sm font-semibold text-[#172822] mt-0.5">
            {payload.preferredContactMethod} ({BUSINESS.phoneDisplay})
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3 pt-2">
        <ButtonLink to={ROUTES.HOME} variant="primary" size="md" leftIcon={<Home className="w-4 h-4" />}>
          Return to Homepage
        </ButtonLink>
        <ButtonLink to={ROUTES.DESTINATIONS} variant="outline" size="md" leftIcon={<Compass className="w-4 h-4" />}>
          Continue Exploring
        </ButtonLink>
        {onDownloadPdf && (
          <Button variant="secondary" size="md" onClick={onDownloadPdf} leftIcon={<Download className="w-4 h-4" />}>
            Download Itinerary PDF
          </Button>
        )}
        <ButtonLink
          href={whatsappHref(waMsg)}
          external
          variant="whatsapp"
          size="md"
          leftIcon={<MessageCircle className="w-4 h-4 text-[#E7BE7B]" />}
        >
          Message Team
        </ButtonLink>
        {onStartAnother && (
          <Button variant="ghost" size="md" onClick={onStartAnother}>
            Send Another Inquiry
          </Button>
        )}
      </div>
    </div>
  );
}
