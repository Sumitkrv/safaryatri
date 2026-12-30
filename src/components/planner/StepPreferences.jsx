// Step 4: Travelers, Transport, Accommodation, Style & Budget Preferences (Phase 14).
// Explicitly avoids invented prices/availability; marks budget as quotation required.

import {
  ACCOMMODATION_OPTIONS,
  BUDGET_OPTIONS,
  GROUP_TYPE_OPTIONS,
  MAX_TRAVELERS,
  TRAVEL_PACE_OPTIONS,
  TRIP_STYLE_TAGS,
  VEHICLE_OPTIONS,
} from '../../domain/itineraryBuilder.js';

export default function StepPreferences({ draft, errors = {}, onChangeDraft }) {
  const toggleStyle = (style) => {
    const next = draft.travelStyles.includes(style)
      ? draft.travelStyles.filter((s) => s !== style)
      : [...draft.travelStyles, style];
    onChangeDraft({ travelStyles: next });
  };

  return (
    <div className="space-y-6">
      {/* Travelers */}
      <section className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-6 space-y-4">
        <div>
          <p className="type-eyebrow text-[#983E25] mb-1">Step 4 of 5</p>
          <h2 className="text-2xl font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
            Travelers &amp; Preferences
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="planner-adults" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Adults (12+)
            </label>
            <input
              id="planner-adults"
              type="number"
              min={1}
              max={MAX_TRAVELERS}
              value={draft.adults}
              onChange={(e) => onChangeDraft({ adults: Math.max(1, parseInt(e.target.value, 10) || 1) })}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm font-bold text-[#172822]"
            />
            {errors.adults && <p className="text-xs text-[#A2302B] font-semibold">{errors.adults}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="planner-children" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Children
            </label>
            <input
              id="planner-children"
              type="number"
              min={0}
              max={MAX_TRAVELERS - 1}
              value={draft.children}
              onChange={(e) => onChangeDraft({ children: Math.max(0, parseInt(e.target.value, 10) || 0) })}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm font-bold text-[#172822]"
            />
            {errors.children && <p className="text-xs text-[#A2302B] font-semibold">{errors.children}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="planner-group-type" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Group Type
            </label>
            <select
              id="planner-group-type"
              value={draft.groupType}
              onChange={(e) => onChangeDraft({ groupType: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm font-semibold text-[#172822]"
            >
              {GROUP_TYPE_OPTIONS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>
        {errors.travelers && (
          <p role="alert" className="text-xs font-semibold text-[#A2302B] bg-[#FAEDEC] border border-[#E4BFBC] rounded-xl px-4 py-2.5">
            {errors.travelers}
          </p>
        )}
      </section>

      {/* Transport */}
      <section className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
          Transport Preferences
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="planner-vehicle" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Preferred Vehicle
            </label>
            <select
              id="planner-vehicle"
              value={draft.transport.vehicle}
              onChange={(e) => onChangeDraft({ transport: { ...draft.transport, vehicle: e.target.value } })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822]"
            >
              {VEHICLE_OPTIONS.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="planner-intercity" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Intercity Travel (Optional)
            </label>
            <input
              id="planner-intercity"
              type="text"
              maxLength={120}
              value={draft.transport.intercityMode}
              onChange={(e) => onChangeDraft({ transport: { ...draft.transport, intercityMode: e.target.value } })}
              placeholder="e.g., Flights, Train, Road trip"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="planner-pickup" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Pickup Location (Optional)
            </label>
            <input
              id="planner-pickup"
              type="text"
              maxLength={200}
              value={draft.transport.pickupLocation}
              onChange={(e) => onChangeDraft({ transport: { ...draft.transport, pickupLocation: e.target.value } })}
              placeholder="Airport, station, or city"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="planner-drop" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Drop-off Location (Optional)
            </label>
            <input
              id="planner-drop"
              type="text"
              maxLength={200}
              value={draft.transport.dropLocation}
              onChange={(e) => onChangeDraft({ transport: { ...draft.transport, dropLocation: e.target.value } })}
              placeholder="Same as pickup or onward city"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822]"
            />
          </div>
        </div>
      </section>

      {/* Accommodation & Guide */}
      <section className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
          Stay, Guide &amp; Pace
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="planner-hotel" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Accommodation Preference
            </label>
            <select
              id="planner-hotel"
              value={draft.accommodation.preference}
              onChange={(e) => onChangeDraft({ accommodation: { ...draft.accommodation, preference: e.target.value } })}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822]"
            >
              {ACCOMMODATION_OPTIONS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="planner-rooms" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Room Preference (Optional)
            </label>
            <input
              id="planner-rooms"
              type="text"
              maxLength={200}
              value={draft.accommodation.roomsNote}
              onChange={(e) => onChangeDraft({ accommodation: { ...draft.accommodation, roomsNote: e.target.value } })}
              placeholder="e.g., 1 double room, twin beds, adjoining"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822]"
            />
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Local Guide Required?
            </span>
            <div className="flex gap-2">
              {['No', 'Yes'].map((val) => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={draft.guideRequired === val}
                  onClick={() => onChangeDraft({ guideRequired: val })}
                  className={`flex-1 min-h-[40px] rounded-full text-xs font-semibold border cursor-pointer ${
                    draft.guideRequired === val
                      ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                      : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC]'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Travel Pace
            </span>
            <div className="flex gap-2">
              {TRAVEL_PACE_OPTIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={draft.pace === p}
                  onClick={() => onChangeDraft({ pace: p })}
                  className={`flex-1 min-h-[40px] px-2 rounded-full text-xs font-semibold border cursor-pointer ${
                    draft.pace === p
                      ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                      : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Travel Styles & Requests */}
      <section className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
          Trip Interests &amp; Notes
        </h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Travel style preferences">
          {TRIP_STYLE_TAGS.map((tag) => {
            const active = draft.travelStyles.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => toggleStyle(tag)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer ${
                  active
                    ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                    : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="planner-meals" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Meal Preferences (Optional)
            </label>
            <input
              id="planner-meals"
              type="text"
              maxLength={120}
              value={draft.mealPreference}
              onChange={(e) => onChangeDraft({ mealPreference: e.target.value })}
              placeholder="e.g., Vegetarian, Jain, local cuisine"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="planner-special" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Special / Accessibility Notes (Optional)
            </label>
            <input
              id="planner-special"
              type="text"
              maxLength={1000}
              value={draft.specialRequirements}
              onChange={(e) => onChangeDraft({ specialRequirements: e.target.value })}
              placeholder="Not stored with personal contact details"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm text-[#172822]"
            />
          </div>
        </div>
      </section>

      {/* Budget Preference (Honest: Quotation Required!) */}
      <section className="rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
              Budget Preference (INR)
            </h3>
            <p className="text-xs text-[#566A62] mt-0.5">
              Live pricing is not auto-calculated. All itineraries receive a <strong>personalized quotation required</strong>.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FBF3E2] border border-[#E8CFA0] text-[#7A5212] text-[11px] font-bold">
            Personalized quotation required
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {BUDGET_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={draft.budget.mode === opt.id}
              onClick={() => onChangeDraft({ budget: { ...draft.budget, mode: opt.id } })}
              className={`min-h-[42px] px-4 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-colors ${
                draft.budget.mode === opt.id
                  ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                  : 'bg-[#F8F5EF] text-[#172822] border-[#D9D5CC] hover:border-[#123D36]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {(draft.budget.mode === 'per-person' || draft.budget.mode === 'total') && (
          <div className="space-y-1.5 max-w-xs">
            <label htmlFor="planner-budget-amount" className="block text-xs font-bold uppercase tracking-[0.08em] text-[#566A62]">
              Target {draft.budget.mode === 'per-person' ? 'Per-Person' : 'Total'} Amount (INR)
            </label>
            <input
              id="planner-budget-amount"
              type="text"
              inputMode="numeric"
              maxLength={40}
              value={draft.budget.amount}
              onChange={(e) => onChangeDraft({ budget: { ...draft.budget, amount: e.target.value } })}
              placeholder="e.g., 45,000"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F8F5EF] border border-[#D9D5CC] text-sm font-semibold text-[#172822]"
            />
          </div>
        )}
      </section>
    </div>
  );
}
