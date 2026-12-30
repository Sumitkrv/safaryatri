// Accessible Trip Inquiry Modal restyled to Phase 04 Forest Green / Warm Ivory tokens (Phase 12).
// Preserves 100% of existing validation, inquiryContract fields, and Web3Forms submission flow.

import { motion, AnimatePresence } from 'framer-motion';
import { Car, Check, Info, ListChecks, Loader2, Phone, Send, User, X } from 'lucide-react';
import { Field, RadioGroup } from '../FormField.jsx';
import { ErrorNotice } from '../FeedbackState.jsx';
import { StyledInput, StyledSelect, StyledTextarea, FormSection } from '../trip/TripFormControls.jsx';
import { todayISO } from '../../utils/validation.js';
import { getInquiryErrorMessage } from '../../services/inquiryService.js';
import useDialog from '../../hooks/useDialog.js';

export default function ExploreInquiryModal({
  open,
  onClose,
  selectedPlaces,
  removePlace,
  tripForm,
  setTripForm,
  customerForm,
  setCustomerForm,
  errors,
  setErrors,
  submission,
  onSubmit,
}) {
  const dialogRef = useDialog(open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
            className="absolute inset-0 bg-[#0B2722]/70 backdrop-blur-[3px]"
          />

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="trip-inquiry-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-5xl rounded-3xl bg-[#F8F5EF] border border-[#D9D5CC] shadow-[0_32px_64px_-16px_rgba(11,39,34,0.35)] flex flex-col overflow-hidden"
            style={{ maxHeight: 'calc(100vh - 2.5rem)' }}
          >
            {/* Header */}
            <div className="px-6 sm:px-8 py-4 sm:py-5 bg-[#123D36] text-[#F8F5EF] border-b border-[#E7BE7B]/30 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#E7BE7B]/20 border border-[#E7BE7B]/40 flex items-center justify-center shrink-0">
                  <Send className="w-5 h-5 text-[#E7BE7B]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="trip-inquiry-title"
                    className="text-xl sm:text-2xl font-bold text-[#F8F5EF] truncate"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Send Trip Inquiry
                  </h2>
                  <p className="text-xs text-[#D6E4DB]">Share your preferences — our team replies personally.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inquiry form"
                className="w-10 h-10 rounded-full bg-[#F8F5EF]/10 hover:bg-[#F8F5EF]/20 text-[#F8F5EF] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={onSubmit} noValidate className="p-5 sm:p-8 overflow-y-auto flex-1 text-left">
              {selectedPlaces.length > 0 && (
                <div className="rounded-2xl p-4 sm:p-5 mb-6 bg-[#E6EFE9] border border-[#C3D4C9]">
                  <p className="text-sm font-semibold text-[#123D36] mb-3 flex items-center gap-2">
                    <ListChecks className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {selectedPlaces.length} attraction{selectedPlaces.length === 1 ? '' : 's'} selected for your inquiry
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlaces.map((p) => (
                      <span
                        key={p.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FFFDFA] border border-[#C3D4C9] text-[#172822]"
                      >
                        <Check className="w-3 h-3 text-[#123D36]" aria-hidden="true" />
                        <span>{p.name}</span>
                        <span className="text-[#566A62]">· {p.city}</span>
                        <button
                          type="button"
                          onClick={() => removePlace(p)}
                          aria-label={`Remove ${p.name}, ${p.city}`}
                          className="ml-0.5 text-[#A2302B] hover:text-[#721F1B] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <FormSection icon={<Car className="w-4 h-4" />} title="Trip Requirements" subtitle="Tell us about your trip preferences">
                  <div className="space-y-4">
                    <Field label="Number of Days" required error={errors.days}>
                      <StyledSelect
                        value={tripForm.days}
                        onChange={(e) => {
                          setTripForm((p) => ({ ...p, days: e.target.value }));
                          setErrors((p) => ({ ...p, days: '' }));
                        }}
                        error={errors.days}
                      >
                        <option value="">Select duration</option>
                        {['1 Day', '2 Days', '3 Days', '4 Days', '5 Days', '1 Week', 'More than 1 Week'].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </StyledSelect>
                    </Field>
                    <Field label="Number of Travelers" required error={errors.travelers}>
                      <StyledSelect
                        value={tripForm.travelers}
                        onChange={(e) => {
                          setTripForm((p) => ({ ...p, travelers: e.target.value }));
                          setErrors((p) => ({ ...p, travelers: '' }));
                        }}
                        error={errors.travelers}
                      >
                        <option value="">Select travelers</option>
                        {['1', '2', '3', '4', '5', '6+'].map((n) => (
                          <option key={n} value={n}>{n} {n === '1' ? 'Traveler' : 'Travelers'}</option>
                        ))}
                      </StyledSelect>
                    </Field>
                    <Field label="Vehicle Required" required error={errors.vehicle}>
                      <StyledSelect
                        value={tripForm.vehicle}
                        onChange={(e) => {
                          setTripForm((p) => ({ ...p, vehicle: e.target.value }));
                          setErrors((p) => ({ ...p, vehicle: '' }));
                        }}
                        error={errors.vehicle}
                      >
                        <option value="">Select vehicle</option>
                        {['Sedan', 'SUV', 'Tempo Traveller', 'Luxury Car', 'Bus', 'No Vehicle Required'].map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </StyledSelect>
                    </Field>
                    <Field label="Hotel Required">
                      <RadioGroup name="hotelRequired" options={['Yes', 'No']} value={tripForm.hotelRequired} onChange={(v) => setTripForm((p) => ({ ...p, hotelRequired: v }))} />
                    </Field>
                    <Field label="Guide Required">
                      <RadioGroup name="guideRequired" options={['Yes', 'No']} value={tripForm.guideRequired} onChange={(v) => setTripForm((p) => ({ ...p, guideRequired: v }))} />
                    </Field>
                    <Field label="Travel Date (Optional)" error={errors.travelDate}>
                      <StyledInput
                        type="date"
                        min={todayISO()}
                        value={tripForm.travelDate}
                        onChange={(e) => {
                          setTripForm((p) => ({ ...p, travelDate: e.target.value }));
                          setErrors((p) => ({ ...p, travelDate: '' }));
                        }}
                        error={errors.travelDate}
                      />
                    </Field>
                    <Field label="Pickup Location" required error={errors.pickupLocation}>
                      <StyledInput
                        type="text"
                        placeholder="e.g. Delhi Airport, Hotel Name…"
                        value={tripForm.pickupLocation}
                        onChange={(e) => {
                          setTripForm((p) => ({ ...p, pickupLocation: e.target.value }));
                          setErrors((p) => ({ ...p, pickupLocation: '' }));
                        }}
                        error={errors.pickupLocation}
                      />
                    </Field>
                    <Field label="Special Requirements">
                      <StyledTextarea
                        placeholder="Any special requests, dietary needs, accessibility…"
                        value={tripForm.specialRequirements}
                        onChange={(e) => setTripForm((p) => ({ ...p, specialRequirements: e.target.value }))}
                      />
                    </Field>
                  </div>
                </FormSection>

                <FormSection icon={<User className="w-4 h-4" />} title="Your Contact Details" subtitle="We'll reach out via phone or WhatsApp">
                  <div className="space-y-4">
                    <Field label="Full Name" required error={errors.name}>
                      <StyledInput
                        type="text"
                        placeholder="Your full name"
                        value={customerForm.name}
                        onChange={(e) => {
                          setCustomerForm((p) => ({ ...p, name: e.target.value }));
                          setErrors((p) => ({ ...p, name: '' }));
                        }}
                        error={errors.name}
                      />
                    </Field>
                    <Field label="Phone Number" required error={errors.phone}>
                      <StyledInput
                        type="tel"
                        placeholder="10-digit mobile number"
                        value={customerForm.phone}
                        maxLength={20}
                        autoComplete="tel"
                        onChange={(e) => {
                          setCustomerForm((p) => ({ ...p, phone: e.target.value }));
                          setErrors((p) => ({ ...p, phone: '' }));
                        }}
                        error={errors.phone}
                      />
                    </Field>
                    <Field label="WhatsApp Number (Optional)" error={errors.whatsapp}>
                      <StyledInput
                        type="tel"
                        placeholder="If different from phone"
                        value={customerForm.whatsapp}
                        maxLength={20}
                        onChange={(e) => {
                          setCustomerForm((p) => ({ ...p, whatsapp: e.target.value }));
                          setErrors((p) => ({ ...p, whatsapp: '' }));
                        }}
                        error={errors.whatsapp}
                      />
                    </Field>
                    <Field label="Email Address" required error={errors.email}>
                      <StyledInput
                        type="email"
                        placeholder="your@email.com"
                        value={customerForm.email}
                        onChange={(e) => {
                          setCustomerForm((p) => ({ ...p, email: e.target.value }));
                          setErrors((p) => ({ ...p, email: '' }));
                        }}
                        error={errors.email}
                      />
                    </Field>
                    <Field label="Your City" required error={errors.city}>
                      <StyledInput
                        type="text"
                        placeholder="City you're traveling from"
                        value={customerForm.city}
                        onChange={(e) => {
                          setCustomerForm((p) => ({ ...p, city: e.target.value }));
                          setErrors((p) => ({ ...p, city: '' }));
                        }}
                        error={errors.city}
                      />
                    </Field>
                    <div className="rounded-xl px-4 py-3 flex items-start gap-2.5 bg-[#E6EFE9] border border-[#C3D4C9]">
                      <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#123D36]" aria-hidden="true" />
                      <p className="text-xs text-[#455A52] leading-relaxed">
                        Your inquiry is sent to our team through Web3Forms, a form delivery service, so that we can contact you about it.
                      </p>
                    </div>
                  </div>
                </FormSection>
              </div>

              {submission.isError && (
                <ErrorNotice message={getInquiryErrorMessage(submission.error)} className="mb-4" />
              )}

              <button
                id="explore-india-send-inquiry-btn"
                type="submit"
                disabled={submission.isLoading}
                className="w-full min-h-[50px] py-3.5 px-6 rounded-full font-bold text-white text-sm sm:text-base flex items-center justify-center gap-2.5 bg-[#B64E32] hover:bg-[#9B3F26] active:bg-[#84331D] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-[0_10px_28px_-8px_rgba(182,78,50,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]"
              >
                {submission.isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                    Sending Your Inquiry…
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    Send Trip Inquiry
                  </>
                )}
              </button>
              <p className="text-center text-xs text-[#566A62] mt-3 inline-flex w-full items-center justify-center gap-1.5">
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                Our team aims to call or WhatsApp you within 24 hours.
              </p>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
