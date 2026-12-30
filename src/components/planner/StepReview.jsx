// Step 5: Complete Itinerary Review, Branded PDF Export & Quotation Submission (Phase 14).
// Customer contact details are kept strictly in React state (NEVER persisted to Web Storage).

import { useState } from 'react';
import { CheckCheck, Download, Edit3, Info, Loader2, Send } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { ErrorNotice } from '../FeedbackState.jsx';
import { getBudgetDisplayText, getUnassignedAttractionIds } from '../../domain/itineraryBuilder.js';
import { validateEmail, validateName, validatePhone, clean } from '../../utils/validation.js';
import { getInquiryErrorMessage } from '../../services/inquiryService.js';

export default function StepReview({
  draft,
  statesById,
  citiesById,
  attractionsById,
  isGeneratingPDF,
  submission,
  onEditStep,
  onDownloadPDF,
  onSubmitQuote,
}) {
  const [customer, setCustomer] = useState({ name: '', phone: '', whatsapp: '', email: '', city: '' });
  const [errors, setErrors] = useState({});

  const states = draft.selectedStateIds.map((id) => statesById.get(id)?.name).filter(Boolean);
  const cities = draft.selectedCityIds.map((id) => citiesById.get(id)?.name).filter(Boolean);
  const unassigned = getUnassignedAttractionIds(draft);
  const nights = Math.max(0, draft.durationDays - 1);

  const handleQuoteSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    const nErr = validateName(customer.name, 'Full name');
    if (nErr) errs.name = nErr;
    const pErr = validatePhone(customer.phone);
    if (pErr) errs.phone = pErr;
    const waErr = validatePhone(customer.whatsapp, { required: false, label: 'WhatsApp number' });
    if (waErr) errs.whatsapp = waErr;
    const eErr = validateEmail(customer.email);
    if (eErr) errs.email = eErr;
    if (!clean(customer.city)) errs.city = 'Your city is required';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSubmitQuote(customer);
  };

  if (submission.isSuccess) {
    return (
      <div className="rounded-3xl bg-[#FFFDFA] border border-[#D9D5CC] p-8 sm:p-10 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#123D36] text-[#E7BE7B] flex items-center justify-center mx-auto">
          <CheckCheck className="w-8 h-8" aria-hidden="true" />
        </div>
        <h2 className="text-3xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
          Quotation Request Sent
        </h2>
        <p className="text-sm text-[#455A52] max-w-md mx-auto leading-relaxed">
          Your proposed itinerary (<strong>{draft.title}</strong>) has been sent to Safar Hamara. Our team aims to reply within 24 hours with a personalized quotation and availability confirmation.
        </p>
        <div className="pt-2">
          <Button variant="gold" size="md" leftIcon={<Download className="w-4 h-4" />} onClick={onDownloadPDF} loading={isGeneratingPDF}>
            Download Itinerary PDF
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Proposed Notice */}
      <div className="rounded-2xl bg-[#123D36] text-[#F8F5EF] p-6 sm:p-7 border border-[#E7BE7B]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="type-eyebrow text-[#E7BE7B]">Proposed Travel Plan · Not a Confirmed Booking</p>
          <h2 className="text-2xl sm:text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            {draft.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#D6E4DB]">
            {draft.durationDays} Days / {nights} Nights · {draft.adults} Adults{draft.children > 0 ? `, ${draft.children} Children` : ''} · {draft.flexibleDates ? 'Flexible Dates' : `${draft.startDate} to ${draft.endDate}`}
          </p>
        </div>
        <Button
          variant="gold"
          size="md"
          loading={isGeneratingPDF}
          loadingText="Generating…"
          leftIcon={<Download className="w-4 h-4" />}
          onClick={onDownloadPDF}
          className="shrink-0"
        >
          Download PDF
        </Button>
      </div>

      {/* Review Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#123D36]">Destinations &amp; Dates</h3>
            <button type="button" onClick={() => onEditStep(1)} className="text-xs font-semibold text-[#983E25] inline-flex items-center gap-1 hover:underline cursor-pointer">
              <Edit3 className="w-3 h-3" aria-hidden="true" /> Edit
            </button>
          </div>
          <p className="text-xs text-[#455A52]"><strong>States/UTs:</strong> {states.join(', ') || 'None selected'}</p>
          <p className="text-xs text-[#455A52]"><strong>Locations:</strong> {cities.join(', ') || 'None selected'}</p>
          <p className="text-xs text-[#455A52]">
            <strong>Dates:</strong> {draft.flexibleDates ? 'Flexible' : `${draft.startDate || 'TBD'} to ${draft.endDate || 'TBD'}`}
          </p>
          {unassigned.length > 0 && (
            <p className="text-xs font-semibold text-[#7A5212] bg-[#FBF3E2] px-3 py-1.5 rounded-lg">
              {unassigned.length} selected attraction{unassigned.length === 1 ? '' : 's'} left unassigned.
            </p>
          )}
        </div>

        <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#123D36]">Preferences &amp; Budget</h3>
            <button type="button" onClick={() => onEditStep(4)} className="text-xs font-semibold text-[#983E25] inline-flex items-center gap-1 hover:underline cursor-pointer">
              <Edit3 className="w-3 h-3" aria-hidden="true" /> Edit
            </button>
          </div>
          <p className="text-xs text-[#455A52]"><strong>Vehicle:</strong> {draft.transport.vehicle}</p>
          <p className="text-xs text-[#455A52]"><strong>Accommodation:</strong> {draft.accommodation.preference}</p>
          <p className="text-xs text-[#455A52]"><strong>Guide / Pace:</strong> {draft.guideRequired} · {draft.pace}</p>
          <p className="text-xs text-[#455A52]"><strong>Budget:</strong> {getBudgetDisplayText(draft.budget)}</p>
        </div>
      </div>

      {/* Day-by-Day Recap */}
      <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Day-Wise Summary
          </h3>
          <button type="button" onClick={() => onEditStep(3)} className="text-xs font-semibold text-[#983E25] inline-flex items-center gap-1 hover:underline cursor-pointer">
            <Edit3 className="w-3 h-3" aria-hidden="true" /> Edit Days
          </button>
        </div>
        <ol className="space-y-3">
          {draft.days.map((d) => (
            <li key={d.id} className="rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#123D36]">
                Day {d.dayNumber}{d.date ? ` · ${d.date}` : ''}
              </p>
              <p className="text-sm font-medium text-[#172822]">
                {d.attractionIds.length > 0
                  ? d.attractionIds.map((id) => attractionsById.get(id)?.name || id).join(' → ')
                  : 'Open / flexible day'}
              </p>
              {d.notes && <p className="text-xs text-[#566A62]">Note: {d.notes}</p>}
            </li>
          ))}
        </ol>
      </div>

      {/* Secure Quotation Request Form (PII kept out of Web Storage) */}
      <form onSubmit={handleQuoteSubmit} noValidate className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-7 space-y-5">
        <div>
          <p className="type-eyebrow text-[#983E25] mb-1">Request Personalized Quotation</p>
          <h3 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Where should we send your quote?
          </h3>
          <p className="text-xs text-[#566A62] mt-1">
            Your entire itinerary is attached automatically — no need to re-enter your destinations or days. Contact details are not saved to browser storage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="quote-name" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">Full Name *</label>
            <input id="quote-name" type="text" value={customer.name} onChange={(e) => setCustomer((p) => ({ ...p, name: e.target.value }))} className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm" />
            {errors.name && <p className="text-xs text-[#A2302B] font-semibold">{errors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="quote-phone" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">Phone Number *</label>
            <input id="quote-phone" type="tel" value={customer.phone} maxLength={20} onChange={(e) => setCustomer((p) => ({ ...p, phone: e.target.value }))} className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm" />
            {errors.phone && <p className="text-xs text-[#A2302B] font-semibold">{errors.phone}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="quote-whatsapp" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">WhatsApp (Optional)</label>
            <input id="quote-whatsapp" type="tel" value={customer.whatsapp} maxLength={20} onChange={(e) => setCustomer((p) => ({ ...p, whatsapp: e.target.value }))} className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm" />
            {errors.whatsapp && <p className="text-xs text-[#A2302B] font-semibold">{errors.whatsapp}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="quote-email" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">Email Address *</label>
            <input id="quote-email" type="email" value={customer.email} onChange={(e) => setCustomer((p) => ({ ...p, email: e.target.value }))} className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm" />
            {errors.email && <p className="text-xs text-[#A2302B] font-semibold">{errors.email}</p>}
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="quote-city" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">Your Home City *</label>
            <input id="quote-city" type="text" value={customer.city} onChange={(e) => setCustomer((p) => ({ ...p, city: e.target.value }))} className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm" />
            {errors.city && <p className="text-xs text-[#A2302B] font-semibold">{errors.city}</p>}
          </div>
        </div>

        <div className="rounded-xl bg-[#E6EFE9] border border-[#C3D4C9] px-4 py-3 flex items-start gap-2.5 text-xs text-[#455A52]">
          <Info className="w-4 h-4 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            Submitted securely through Web3Forms so our travel team can contact you with an exact quotation.
          </p>
        </div>

        {submission.isError && <ErrorNotice message={getInquiryErrorMessage(submission.error)} />}

        <button
          type="submit"
          disabled={submission.isLoading}
          className="w-full min-h-[50px] rounded-full bg-[#B64E32] hover:bg-[#9B3F26] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
        >
          {submission.isLoading ? (
            <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Sending Request…</>
          ) : (
            <><Send className="w-4 h-4" aria-hidden="true" /> Request Personalized Quotation</>
          )}
        </button>
      </form>
    </div>
  );
}
