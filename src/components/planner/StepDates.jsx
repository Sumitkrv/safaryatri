// Step 2: Travel Dates & Duration Configuration (Phase 14).
// Explicitly distinguishes Days from Nights and supports Flexible Dates.

import { Calendar, Info } from 'lucide-react';
import {
  MAX_DAYS,
  addDaysISO,
  diffDaysInclusive,
  todayLocalISO,
} from '../../domain/itineraryBuilder.js';

const QUICK_DURATIONS = [2, 3, 4, 5, 7, 10, 14];

export default function StepDates({ draft, errors = {}, onChangeDraft, onDurationChange }) {
  const today = todayLocalISO();
  const nights = Math.max(0, draft.durationDays - 1);

  return (
    <div className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-7 space-y-6">
      <div className="space-y-1">
        <p className="type-eyebrow text-[#983E25]">Step 2 of 5</p>
        <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
          Dates &amp; Trip Duration
        </h2>
        <p className="text-sm text-[#455A52]">
          Choose planned dates or mark them flexible — dates represent preferences, not confirmed bookings.
        </p>
      </div>

      {/* Flexible toggle */}
      <label className="flex items-start gap-3 p-4 rounded-xl bg-[#E6EFE9] border border-[#C3D4C9] cursor-pointer">
        <input
          type="checkbox"
          checked={draft.flexibleDates}
          onChange={(e) => {
            const flex = e.target.checked;
            onChangeDraft({
              flexibleDates: flex,
              startDate: flex ? '' : draft.startDate,
              endDate: flex ? '' : draft.endDate,
            });
          }}
          className="mt-0.5 w-4 h-4 accent-[#123D36]"
        />
        <span className="text-sm text-[#172822]">
          <strong className="block">My travel dates are flexible</strong>
          <span className="text-xs text-[#455A52]">Pick a target duration now; our team will help finalize the best travel window.</span>
        </span>
      </label>

      {/* Date inputs */}
      {!draft.flexibleDates && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="planner-start-date" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Start Date
            </label>
            <input
              id="planner-start-date"
              type="date"
              min={today}
              value={draft.startDate}
              aria-invalid={Boolean(errors.startDate)}
              onChange={(e) => {
                const startDate = e.target.value;
                const endDate = startDate ? addDaysISO(startDate, draft.durationDays - 1) : '';
                onChangeDraft({ startDate, endDate });
              }}
              className={`w-full min-h-[44px] px-4 rounded-xl border text-sm text-[#172822] bg-[#F8F5EF] focus:outline-none focus:ring-2 ${
                errors.startDate
                  ? 'border-[#A2302B] bg-[#FAEDEC] focus:ring-[#A2302B]/20'
                  : 'border-[#D9D5CC] focus:border-[#123D36] focus:ring-[#123D36]/15'
              }`}
            />
            {errors.startDate && <p className="text-xs font-semibold text-[#A2302B]">{errors.startDate}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="planner-end-date" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              End Date
            </label>
            <input
              id="planner-end-date"
              type="date"
              min={draft.startDate || today}
              value={draft.endDate}
              aria-invalid={Boolean(errors.endDate)}
              onChange={(e) => {
                const endDate = e.target.value;
                onChangeDraft({ endDate });
                const calc = diffDaysInclusive(draft.startDate, endDate);
                if (calc && calc >= 1 && calc <= MAX_DAYS) {
                  onDurationChange(calc);
                }
              }}
              className={`w-full min-h-[44px] px-4 rounded-xl border text-sm text-[#172822] bg-[#F8F5EF] focus:outline-none focus:ring-2 ${
                errors.endDate
                  ? 'border-[#A2302B] bg-[#FAEDEC] focus:ring-[#A2302B]/20'
                  : 'border-[#D9D5CC] focus:border-[#123D36] focus:ring-[#123D36]/15'
              }`}
            />
            {errors.endDate && <p className="text-xs font-semibold text-[#A2302B]">{errors.endDate}</p>}
          </div>
        </div>
      )}

      {/* Duration selector */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="planner-duration-input" className="text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
            Trip Duration (1–{MAX_DAYS} days)
          </label>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#123D36] text-[#E7BE7B] text-xs font-bold">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            {draft.durationDays} {draft.durationDays === 1 ? 'Day' : 'Days'} / {nights} {nights === 1 ? 'Night' : 'Nights'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_DURATIONS.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={draft.durationDays === n}
              onClick={() => onDurationChange(n)}
              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                draft.durationDays === n
                  ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                  : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36]'
              }`}
            >
              {n} Days ({n - 1}N)
            </button>
          ))}
        </div>

        <input
          id="planner-duration-input"
          type="number"
          min={1}
          max={MAX_DAYS}
          value={draft.durationDays}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            if (!Number.isNaN(val) && val >= 1 && val <= MAX_DAYS) onDurationChange(val);
          }}
          className="w-28 min-h-[42px] px-3.5 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm font-bold text-[#172822] focus:outline-none focus:border-[#123D36]"
        />
      </div>

      <div className="rounded-xl bg-[#F2EDE4] border border-[#E4DFD5] px-4 py-3 flex items-start gap-2.5 text-xs text-[#455A52]">
        <Info className="w-4 h-4 text-[#123D36] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          Reducing duration will never silently delete planned stops — any attractions removed from trailing days remain safe in your Unassigned pool on Step 3.
        </p>
      </div>
    </div>
  );
}
