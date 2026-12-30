// Reusable 5-Step Unified Booking, Inquiry & Quotation Flow (Phase 17).
// Supports all 5 inquiry types: general, destination, package, custom, consultation.
// Never stores customer PII in browser storage; never fakes booking success or payments.

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Compass, Edit3, Loader2, Send } from 'lucide-react';
import { travelCatalog } from '../../data/travelCatalog.js';
import { allPackageRecords } from '../../data/packages.js';
import {
  INQUIRY_BUDGET_MODES,
  INQUIRY_CONTACT_METHODS,
  INQUIRY_GROUPS,
  INQUIRY_STAYS,
  INQUIRY_TYPES,
  INQUIRY_TYPE_LABELS,
  INQUIRY_VEHICLES,
  UNIFIED_INQUIRY_TYPE_CARDS,
  buildUnifiedInquiryPayload,
  formatUnifiedWeb3FormsFields,
  validateUnifiedInquiryStep,
} from '../../domain/inquiryContract.js';
import { todayISO } from '../../utils/validation.js';
import { submitUnifiedInquiry, getInquiryErrorMessage } from '../../services/inquiryService.js';
import useAsyncStatus from '../../hooks/useAsyncStatus.js';
import { BUSINESS, telHref, whatsappHref } from '../../config/business.js';
import { ROUTES } from '../../config/routes.js';
import { Button } from '../ui/Button.jsx';
import InquiryStepper from './InquiryStepper.jsx';
import InquirySummaryCard from './InquirySummaryCard.jsx';
import InquiryConfirmation from './InquiryConfirmation.jsx';

const inputBase =
  'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FFFDFA] border border-[#D9D5CC] text-sm text-[#172822] placeholder-[#566A62] focus:outline-none focus:border-[#123D36] focus:ring-2 focus:ring-[#123D36]/15 transition-colors scroll-mt-28';

function resolveStayPref(raw) {
  const cleanVal = String(raw || '').trim().toLowerCase();
  if (!cleanVal) return 'Need assistance';
  const exact = INQUIRY_STAYS.find((s) => s.toLowerCase() === cleanVal);
  if (exact) return exact;
  if (cleanVal.includes('heritage')) return 'Heritage property';
  if (cleanVal.includes('luxury')) return 'Luxury';
  if (cleanVal.includes('premium')) return 'Premium';
  if (cleanVal.includes('standard')) return 'Standard';
  if (cleanVal.includes('budget')) return 'Budget';
  if (cleanVal.includes('resort')) return 'Resort';
  if (cleanVal.includes('already')) return 'Already arranged';
  return 'Need assistance';
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-semibold text-[#A2302B]">
      {message}
    </p>
  );
}

function buildInitialState(initialContext, sourcePage, customDraft) {
  const pkgSlug = initialContext.packageId || '';
  const initialType = initialContext.type || INQUIRY_TYPES.GENERAL;
  return {
    inquiryType: initialType,
    packageId: pkgSlug,
    packageName: initialContext.packageName || '',
    destination: initialContext.destination || (customDraft?.selectedStateIds?.[0] ? travelCatalog.statesById.get(customDraft.selectedStateIds[0])?.name || '' : ''),
    destinationIds: initialContext.destinationId ? [initialContext.destinationId] : [],
    regionIds: initialContext.stateId
      ? [initialContext.stateId]
      : Array.isArray(customDraft?.selectedStateIds)
        ? customDraft.selectedStateIds
        : [],
    cityIds: initialContext.cityId
      ? [initialContext.cityId]
      : Array.isArray(customDraft?.selectedCityIds)
        ? customDraft.selectedCityIds
        : [],
    attractionIds: Array.isArray(customDraft?.selectedAttractionIds) ? customDraft.selectedAttractionIds : [],
    customItinerary: customDraft?.days?.length
      ? {
          title: customDraft.title,
          days: customDraft.days.map((d) => ({
            dayNumber: d.dayNumber,
            attractionIds: d.attractionIds,
            stops: d.attractionIds.map((id) => travelCatalog.attractionsById.get(id)?.name || id),
            notes: d.notes || '',
          })),
        }
      : null,
    duration: initialContext.duration || (customDraft?.durationDays ? `${customDraft.durationDays} Days / ${Math.max(0, customDraft.durationDays - 1)} Nights` : ''),
    flexibleDates: initialContext.preferredDate ? false : customDraft ? Boolean(customDraft.flexibleDates) : true,
    startDate: initialContext.preferredDate || customDraft?.startDate || '',
    endDate: customDraft?.endDate || '',
    approxMonth: '',
    adults: Number(initialContext.travelers) || customDraft?.adults || 2,
    children: customDraft?.children || 0,
    groupType: initialContext.groupType || customDraft?.groupType || 'Couple',
    vehicle: customDraft?.transport?.vehicle && INQUIRY_VEHICLES.includes(customDraft.transport.vehicle)
      ? customDraft.transport.vehicle
      : 'Need assistance',
    pickupLocation: customDraft?.transport?.pickupLocation || '',
    accommodation: resolveStayPref(initialContext.stayPreference),
    roomsNote: customDraft?.accommodation?.roomsNote || '',
    budgetMode: 'assist',
    budgetAmount: '',
    mealPreference: customDraft?.mealPreference || '',
    guideRequired: customDraft?.guideRequired || 'No',
    accessibility: '',
    specialRequirements: initialContext.theme
      ? `Theme interest: ${initialContext.theme}.`
      : customDraft?.specialRequirements || '',
    customerName: '',
    customerPhone: '',
    customerWhatsApp: '',
    customerEmail: '',
    departureCity: '',
    preferredContactMethod: 'WhatsApp',
    consent: false,
    botcheck: '',
    sourcePage,
  };
}

export default function UnifiedInquiryFlow({
  initialContext = { type: INQUIRY_TYPES.GENERAL },
  sourcePage = '/inquiry',
  lockType = false,
  customDraft = null,
  onDownloadPdf = null,
}) {
  const [state, setState] = useState(() => buildInitialState(initialContext, sourcePage, customDraft));
  const [step, setStep] = useState(() => {
    // Skip straight to Dates & Travelers when package or destination context is already known
    if (lockType && (initialContext.packageId || initialContext.destinationId)) return 2;
    return 1;
  });
  const [maxVisited, setMaxVisited] = useState(() =>
    lockType && (initialContext.packageId || initialContext.destinationId) ? 2 : 1
  );
  const [errors, setErrors] = useState({});
  const [submittedPayload, setSubmittedPayload] = useState(null);
  const [apiResult, setApiResult] = useState(null);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  );
  const submission = useAsyncStatus('idle');

  const liveContext = useMemo(() => {
    if (state.inquiryType === INQUIRY_TYPES.PACKAGE && state.packageId) {
      const catPkg = travelCatalog.packagesBySlug.get(state.packageId);
      const rawEntry = allPackageRecords.find((r) => r.raw.slug === state.packageId)?.raw;
      if (catPkg) {
        return {
          ...initialContext,
          packageId: catPkg.slug,
          packageName: catPkg.name,
          duration: catPkg.durationText || rawEntry?.duration || '',
          destination: catPkg.destinationLabel || rawEntry?.destination || '',
          image: catPkg.image || rawEntry?.image || rawEntry?.img || '',
          inclusions: catPkg.inclusions || rawEntry?.features || [],
        };
      }
    }
    return {
      ...initialContext,
      destination: state.destination || initialContext.destination || '',
      duration: state.duration || initialContext.duration || '',
    };
  }, [state.inquiryType, state.packageId, state.destination, state.duration, initialContext]);

  const update = (patch) => {
    setState((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(patch)) delete next[k];
      return next;
    });
  };

  const focusFirstError = (errs) => {
    const firstKey = Object.keys(errs)[0];
    if (!firstKey) return;
    setTimeout(() => {
      document.getElementById(`inq-${firstKey}`)?.focus();
    }, 50);
  };

  const handleNext = () => {
    const found = validateUnifiedInquiryStep(step, state);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(found);
      return;
    }
    const nextStep = Math.min(5, step + 1);
    setStep(nextStep);
    setMaxVisited((m) => Math.max(m, nextStep));
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleStepSelect = (target) => {
    if (target > step) {
      const found = validateUnifiedInquiryStep(step, state);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        focusFirstError(found);
        return;
      }
    } else {
      setErrors({});
    }
    setStep(target);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 5) {
      handleNext();
      return;
    }
    // Re-validate all steps atomically before API call
    const found = validateUnifiedInquiryStep(5, state);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      // Route user back to earliest invalid step
      for (const s of [1, 2, 3, 4]) {
        if (Object.keys(validateUnifiedInquiryStep(s, state)).length > 0) {
          setStep(s);
          focusFirstError(found);
          return;
        }
      }
      return;
    }
    // Silently drop bot submissions without hitting endpoint
    if (state.botcheck) return;

    const payload = buildUnifiedInquiryPayload(state, liveContext);
    const fields = formatUnifiedWeb3FormsFields(payload);
    const endpointPath = sourcePage === '/contact' ? '/api/contact' : '/api/inquiries';

    await submission.run(
      () => submitUnifiedInquiry(payload, fields, { idempotencyKey, endpointPath }),
      {
        onSuccess: (res) => {
          setSubmittedPayload(payload);
          setApiResult(res);
        },
      }
    );
  };

  if (submission.isSuccess && submittedPayload) {
    return (
      <InquiryConfirmation
        payload={submittedPayload}
        context={liveContext}
        apiResult={apiResult}
        onDownloadPdf={onDownloadPdf}
        onStartAnother={() => {
          submission.reset();
          setSubmittedPayload(null);
          setApiResult(null);
          setErrors({});
          setState(buildInitialState(initialContext, sourcePage, customDraft));
          setIdempotencyKey(
            typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
          );
          setStep(1);
          setMaxVisited(1);
        }}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
      <div className="lg:col-span-8 space-y-5 min-w-0">
        <InquiryStepper currentStep={step} maxVisited={maxVisited} onStepSelect={handleStepSelect} />

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 sm:p-8 shadow-[0_12px_32px_-14px_rgba(11,39,34,0.1)] space-y-6"
        >
          {/* Optional hidden honeypot (not read by real users) */}
          <input
            id="inq-botcheck"
            name="botcheck"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            value={state.botcheck}
            onChange={(e) => update({ botcheck: e.target.value })}
          />

          {/* ── STEP 1: Trip Selection & Context ── */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1">Step 1 of 5</p>
                <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  What kind of trip are you planning?
                </h2>
              </div>

              {!lockType && (
                <fieldset className="space-y-2.5">
                  <legend className="text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
                    Inquiry Type *
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {UNIFIED_INQUIRY_TYPE_CARDS.map((card) => {
                      const active = state.inquiryType === card.id;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => update({ inquiryType: card.id })}
                          className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#E6EFE9] border-[#123D36] text-[#123D36]'
                              : 'bg-[#F8F5EF] border-[#E4DFD5] text-[#172822] hover:border-[#123D36]/50'
                          }`}
                        >
                          <span className="block text-sm font-bold">{card.label}</span>
                          <span className="block text-[11px] text-[#455A52] mt-0.5 leading-snug">{card.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {state.inquiryType === INQUIRY_TYPES.PACKAGE && (
                <div className="space-y-1.5">
                  <label htmlFor="inq-packageId" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
                    Selected Tour Package *
                  </label>
                  <select
                    id="inq-packageId"
                    value={state.packageId}
                    disabled={lockType && Boolean(initialContext.packageId)}
                    onChange={(e) => {
                      const slug = e.target.value;
                      const found = travelCatalog.packagesBySlug.get(slug);
                      update({
                        packageId: slug,
                        packageName: found?.name || '',
                        destination: found?.destinationLabel || '',
                        duration: found?.durationText || '',
                      });
                    }}
                    aria-invalid={Boolean(errors.packageId)}
                    className={inputBase}
                  >
                    <option value="">Choose a tour package…</option>
                    {allPackageRecords.map(({ raw }) => (
                      <option key={raw.slug} value={raw.slug}>
                        {raw.name} ({raw.destination}{raw.durationText || raw.duration ? ` · ${raw.durationText || raw.duration}` : ''})
                      </option>
                    ))}
                  </select>
                  <FieldError id="inq-packageId-error" message={errors.packageId} />
                </div>
              )}

              {state.inquiryType !== INQUIRY_TYPES.PACKAGE && (
                <div className="space-y-1.5">
                  <label htmlFor="inq-destination" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
                    Destination(s) / Region {state.inquiryType === INQUIRY_TYPES.DESTINATION ? '*' : '(Optional for consultation)'}
                  </label>
                  <input
                    id="inq-destination"
                    type="text"
                    value={state.destination}
                    onChange={(e) => update({ destination: e.target.value })}
                    placeholder="e.g., Kerala, Rajasthan, Leh-Ladakh, Goa"
                    aria-invalid={Boolean(errors.destination)}
                    aria-describedby={errors.destination ? 'inq-destination-error' : undefined}
                    className={inputBase}
                  />
                  <FieldError id="inq-destination-error" message={errors.destination} />
                </div>
              )}

              {state.inquiryType === INQUIRY_TYPES.CUSTOM && (
                <div className="rounded-xl bg-[#E6EFE9] border border-[#C3D4C9] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#172822]">
                    {state.customItinerary?.days?.length ? (
                      <p>
                        <strong className="text-[#123D36]">Loaded draft:</strong> {state.customItinerary.title} ({state.customItinerary.days.length} days, {state.attractionIds.length} attraction{state.attractionIds.length === 1 ? '' : 's'}).
                      </p>
                    ) : (
                      <p>Want to arrange day-by-day attractions before inquiring? Open the interactive planner.</p>
                    )}
                  </div>
                  <Link
                    to={ROUTES.PLAN_TRIP}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123D36] underline underline-offset-4 shrink-0"
                  >
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    {state.customItinerary?.days?.length ? 'Edit Itinerary Draft' : 'Open Itinerary Builder'}
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* ── STEP 2: Travel Dates & Travelers ── */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1">Step 2 of 5</p>
                <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  When are you traveling &amp; with whom?
                </h2>
                <p className="text-xs text-[#566A62] mt-1">Preferred dates help us check availability — nothing is reserved yet.</p>
              </div>

              <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#172822] cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.flexibleDates}
                  onChange={(e) => update({ flexibleDates: e.target.checked, ...(e.target.checked ? { startDate: '', endDate: '' } : {}) })}
                  className="w-4 h-4 accent-[#123D36]"
                />
                My travel dates are flexible
              </label>

              {!state.flexibleDates ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="inq-startDate" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                      Preferred Start Date
                    </label>
                    <input
                      id="inq-startDate"
                      type="date"
                      min={todayISO()}
                      value={state.startDate}
                      onChange={(e) => update({ startDate: e.target.value })}
                      aria-invalid={Boolean(errors.startDate)}
                      className={inputBase}
                    />
                    <FieldError id="inq-startDate-error" message={errors.startDate} />
                  </div>
                  <div>
                    <label htmlFor="inq-endDate" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                      Preferred End Date (Optional)
                    </label>
                    <input
                      id="inq-endDate"
                      type="date"
                      min={state.startDate || todayISO()}
                      value={state.endDate}
                      onChange={(e) => update({ endDate: e.target.value })}
                      aria-invalid={Boolean(errors.endDate)}
                      className={inputBase}
                    />
                    <FieldError id="inq-endDate-error" message={errors.endDate} />
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="inq-approxMonth" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Approximate Travel Month (Optional)
                  </label>
                  <input
                    id="inq-approxMonth"
                    type="month"
                    value={state.approxMonth}
                    onChange={(e) => update({ approxMonth: e.target.value })}
                    className={inputBase}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="inq-adults" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Adults *
                  </label>
                  <input
                    id="inq-adults"
                    type="number"
                    min={1}
                    max={50}
                    value={state.adults}
                    onChange={(e) => update({ adults: Number(e.target.value) })}
                    aria-invalid={Boolean(errors.adults)}
                    className={inputBase}
                  />
                  <FieldError id="inq-adults-error" message={errors.adults} />
                </div>
                <div>
                  <label htmlFor="inq-children" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Children
                  </label>
                  <input
                    id="inq-children"
                    type="number"
                    min={0}
                    max={49}
                    value={state.children}
                    onChange={(e) => update({ children: Number(e.target.value) })}
                    aria-invalid={Boolean(errors.children)}
                    className={inputBase}
                  />
                  <FieldError id="inq-children-error" message={errors.children} />
                </div>
                <div>
                  <label htmlFor="inq-groupType" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Group Type
                  </label>
                  <select
                    id="inq-groupType"
                    value={state.groupType}
                    onChange={(e) => update({ groupType: e.target.value })}
                    className={inputBase}
                  >
                    {INQUIRY_GROUPS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 3: Preferences & Requirements ── */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1">Step 3 of 5</p>
                <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  Preferences &amp; travel style
                </h2>
                <p className="text-xs text-[#566A62] mt-1">All preferences are optional — tell us what helps shape your quote.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-accommodation" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Accommodation Preference
                  </label>
                  <select
                    id="inq-accommodation"
                    value={state.accommodation}
                    onChange={(e) => update({ accommodation: e.target.value })}
                    className={inputBase}
                  >
                    {INQUIRY_STAYS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="inq-vehicle" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Transport Preference
                  </label>
                  <select
                    id="inq-vehicle"
                    value={state.vehicle}
                    onChange={(e) => update({ vehicle: e.target.value })}
                    className={inputBase}
                  >
                    {INQUIRY_VEHICLES.map((v) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-budgetMode" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Budget Preference
                  </label>
                  <select
                    id="inq-budgetMode"
                    value={state.budgetMode}
                    onChange={(e) => update({ budgetMode: e.target.value })}
                    className={inputBase}
                  >
                    {INQUIRY_BUDGET_MODES.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>
                {(state.budgetMode === 'total' || state.budgetMode === 'per-person') && (
                  <div>
                    <label htmlFor="inq-budgetAmount" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                      Target Amount (INR) *
                    </label>
                    <input
                      id="inq-budgetAmount"
                      type="text"
                      inputMode="numeric"
                      value={state.budgetAmount}
                      onChange={(e) => update({ budgetAmount: e.target.value })}
                      placeholder="e.g., 50000"
                      aria-invalid={Boolean(errors.budgetAmount)}
                      className={inputBase}
                    />
                    <FieldError id="inq-budgetAmount-error" message={errors.budgetAmount} />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-pickupLocation" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Pickup City / Airport (Optional)
                  </label>
                  <input
                    id="inq-pickupLocation"
                    type="text"
                    value={state.pickupLocation}
                    onChange={(e) => update({ pickupLocation: e.target.value })}
                    placeholder="e.g., Delhi Airport, Kochi Railway Station"
                    className={inputBase}
                  />
                  <FieldError id="inq-pickupLocation-error" message={errors.pickupLocation} />
                </div>
                <div>
                  <label htmlFor="inq-mealPreference" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Meal Preference (Optional)
                  </label>
                  <input
                    id="inq-mealPreference"
                    type="text"
                    value={state.mealPreference}
                    onChange={(e) => update({ mealPreference: e.target.value })}
                    placeholder="e.g., Vegetarian, Jain, No preference"
                    className={inputBase}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-guideRequired" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Local Guide Preference
                  </label>
                  <select
                    id="inq-guideRequired"
                    value={state.guideRequired}
                    onChange={(e) => update({ guideRequired: e.target.value })}
                    className={inputBase}
                  >
                    <option value="No">Not needed / Decide later</option>
                    <option value="Yes">Interested in a local guide</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inq-accessibility" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Accessibility / Mobility Notes (Optional)
                  </label>
                  <input
                    id="inq-accessibility"
                    type="text"
                    value={state.accessibility}
                    onChange={(e) => update({ accessibility: e.target.value })}
                    placeholder="e.g., Step-free rooms, senior-friendly pace"
                    className={inputBase}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-specialRequirements" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                  Special Requests / Questions (Optional)
                </label>
                <textarea
                  id="inq-specialRequirements"
                  rows={3}
                  maxLength={2000}
                  value={state.specialRequirements}
                  onChange={(e) => update({ specialRequirements: e.target.value })}
                  placeholder="Occasion, must-see spots, pacing preferences, or questions…"
                  className={inputBase}
                />
                <FieldError id="inq-specialRequirements-error" message={errors.specialRequirements} />
              </div>
            </div>
          )}

          {/* ── STEP 4: Contact Details ── */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1">Step 4 of 5</p>
                <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  How should we reach you?
                </h2>
                <p className="text-xs text-[#566A62] mt-1">
                  We never collect passport or ID numbers at inquiry stage, and we do not store your contact details in your browser.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-customerName" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="inq-customerName"
                    type="text"
                    autoComplete="name"
                    value={state.customerName}
                    onChange={(e) => update({ customerName: e.target.value })}
                    aria-invalid={Boolean(errors.customerName)}
                    aria-describedby={errors.customerName ? 'inq-customerName-error' : undefined}
                    className={inputBase}
                  />
                  <FieldError id="inq-customerName-error" message={errors.customerName} />
                </div>
                <div>
                  <label htmlFor="inq-customerEmail" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="inq-customerEmail"
                    type="email"
                    autoComplete="email"
                    value={state.customerEmail}
                    onChange={(e) => update({ customerEmail: e.target.value })}
                    aria-invalid={Boolean(errors.customerEmail)}
                    aria-describedby={errors.customerEmail ? 'inq-customerEmail-error' : undefined}
                    className={inputBase}
                  />
                  <FieldError id="inq-customerEmail-error" message={errors.customerEmail} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-customerPhone" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="inq-customerPhone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    value={state.customerPhone}
                    onChange={(e) => update({ customerPhone: e.target.value })}
                    aria-invalid={Boolean(errors.customerPhone)}
                    aria-describedby={errors.customerPhone ? 'inq-customerPhone-error' : undefined}
                    className={inputBase}
                  />
                  <FieldError id="inq-customerPhone-error" message={errors.customerPhone} />
                </div>
                <div>
                  <label htmlFor="inq-customerWhatsApp" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    WhatsApp Number (Optional)
                  </label>
                  <input
                    id="inq-customerWhatsApp"
                    type="tel"
                    placeholder="Same as phone if blank"
                    value={state.customerWhatsApp}
                    onChange={(e) => update({ customerWhatsApp: e.target.value })}
                    aria-invalid={Boolean(errors.customerWhatsApp)}
                    className={inputBase}
                  />
                  <FieldError id="inq-customerWhatsApp-error" message={errors.customerWhatsApp} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-departureCity" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Your City (Optional)
                  </label>
                  <input
                    id="inq-departureCity"
                    type="text"
                    autoComplete="address-level2"
                    value={state.departureCity}
                    onChange={(e) => update({ departureCity: e.target.value })}
                    className={inputBase}
                  />
                  <FieldError id="inq-departureCity-error" message={errors.departureCity} />
                </div>
                <div>
                  <label htmlFor="inq-preferredContactMethod" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62] mb-1.5">
                    Preferred Contact Method
                  </label>
                  <select
                    id="inq-preferredContactMethod"
                    value={state.preferredContactMethod}
                    onChange={(e) => update({ preferredContactMethod: e.target.value })}
                    className={inputBase}
                  >
                    {INQUIRY_CONTACT_METHODS.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8F5EF] border border-[#E4DFD5] p-4">
                <label className="flex items-start gap-2.5 text-xs text-[#455A52] leading-relaxed cursor-pointer">
                  <input
                    id="inq-consent"
                    type="checkbox"
                    checked={state.consent}
                    onChange={(e) => update({ consent: e.target.checked })}
                    aria-invalid={Boolean(errors.consent)}
                    className="w-4 h-4 mt-0.5 accent-[#123D36] shrink-0"
                  />
                  <span>
                    I understand this submits a travel inquiry / quotation request (not a confirmed booking or payment) and agree for {BUSINESS.shortName} to contact me using the details above. *
                  </span>
                </label>
                <FieldError id="inq-consent-error" message={errors.consent} />
              </div>
            </div>
          )}

          {/* ── STEP 5: Review & Submit ── */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <p className="type-eyebrow text-[#983E25] mb-1">Step 5 of 5</p>
                <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  Review your inquiry before sending
                </h2>
                <p className="text-xs text-[#566A62] mt-1">
                  Please double-check your details. Submitting requests a personalized quotation — your trip is not booked until confirmed separately.
                </p>
              </div>

              <div className="divide-y divide-[#ECE7DD] rounded-xl border border-[#E4DFD5] bg-[#F8F5EF]/70 overflow-hidden text-xs">
                {[
                  {
                    s: 1,
                    title: 'Trip Context',
                    body: [
                      `Type: ${INQUIRY_TYPE_LABELS[state.inquiryType]}`,
                      liveContext.packageName ? `Package: ${liveContext.packageName}` : null,
                      liveContext.destination ? `Destination: ${liveContext.destination}` : null,
                      state.customItinerary?.days?.length ? `Custom Itinerary: ${state.customItinerary.days.length} days, ${state.attractionIds.length} attractions` : null,
                    ].filter(Boolean).join(' · '),
                  },
                  {
                    s: 2,
                    title: 'Dates & Travelers',
                    body: [
                      state.flexibleDates
                        ? state.approxMonth ? `Flexible (${state.approxMonth})` : 'Flexible dates'
                        : [state.startDate, state.endDate].filter(Boolean).join(' to '),
                      `${state.adults} Adult(s)${state.children > 0 ? `, ${state.children} Child(ren)` : ''}`,
                      state.groupType,
                    ].filter(Boolean).join(' · '),
                  },
                  {
                    s: 3,
                    title: 'Preferences',
                    body: [
                      `Stay: ${state.accommodation}`,
                      `Transport: ${state.vehicle}`,
                      state.budgetMode === 'total' || state.budgetMode === 'per-person'
                        ? `Target budget: INR ${state.budgetAmount} (${state.budgetMode})`
                        : INQUIRY_BUDGET_MODES.find((b) => b.value === state.budgetMode)?.label,
                      state.pickupLocation ? `Pickup: ${state.pickupLocation}` : null,
                      state.mealPreference ? `Meals: ${state.mealPreference}` : null,
                      state.guideRequired === 'Yes' ? 'Local guide requested' : null,
                    ].filter(Boolean).join(' · '),
                  },
                  {
                    s: 4,
                    title: 'Contact Details',
                    body: [
                      state.customerName,
                      state.customerPhone,
                      state.customerEmail,
                      state.preferredContactMethod ? `Prefer ${state.preferredContactMethod}` : null,
                    ].filter(Boolean).join(' · '),
                  },
                ].map((block) => (
                  <div key={block.s} className="p-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold uppercase tracking-[0.08em] text-[#983E25]">{block.title}</p>
                      <p className="text-sm text-[#172822] mt-1 leading-relaxed break-words">{block.body}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleStepSelect(block.s)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#123D36] hover:underline shrink-0 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      Edit
                    </button>
                  </div>
                ))}
              </div>

              {submission.isError && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#FAEDEC] border border-[#E4BFBC] p-4 text-xs text-[#A2302B] space-y-2"
                >
                  <p className="font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {getInquiryErrorMessage(submission.error)}
                  </p>
                  <p className="text-[#455A52]">
                    All entered details are safely preserved above. You can retry, or reach us at{' '}
                    <a href={telHref} className="underline font-semibold text-[#123D36]">{BUSINESS.phoneDisplay}</a>{' '}
                    or{' '}
                    <a href={whatsappHref()} target="_blank" rel="noreferrer noopener" className="underline font-semibold text-[#123D36]">WhatsApp</a>.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Action Bar */}
          <div className="pt-4 border-t border-[#ECE7DD] flex items-center justify-between gap-3">
            {step > 1 ? (
              <Button type="button" variant="outline" size="md" onClick={handleBack} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
            ) : (
              <span />
            )}

            {step < 5 ? (
              <Button type="submit" variant="primary" size="md" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Continue
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={submission.isLoading}
                leftIcon={submission.isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              >
                {submission.isLoading ? 'Sending Inquiry…' : submission.isError ? 'Retry Inquiry' : 'Submit Inquiry'}
              </Button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-4">
        <InquirySummaryCard state={state} context={liveContext} />
      </div>
    </div>
  );
}
