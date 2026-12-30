// Seasonal 12-Month Calendar & Verified Transport Connectivity Cards (Phase 11).
// Never invents temperatures, fares, schedules, or unverified travel times.

import { Plane, Train, Car, Sun } from 'lucide-react';

export function DestinationSeasonCalendar({ bestSeason, calendar }) {
  if (!calendar || calendar.length === 0) return null;

  return (
    <div className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#172822]">
          <Sun className="w-4 h-4 text-[#983E25]" aria-hidden="true" />
          Recommended Window: <span className="text-[#123D36] font-bold">{bestSeason}</span>
        </p>
        <div className="flex items-center gap-4 text-xs text-[#566A62]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#123D36]" aria-hidden="true" />
            Recommended
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#EAE6DE] border border-[#D9D5CC]" aria-hidden="true" />
            Off-peak / weather-dependent
          </span>
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2" role="list" aria-label="Monthly travel suitability">
        {calendar.map((m) => (
          <div
            key={m.key}
            role="listitem"
            className={`rounded-xl py-2.5 text-center text-xs font-bold border ${
              m.status === 'recommended'
                ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                : 'bg-[#F2EDE4] text-[#566A62] border-[#E4DFD5]'
            }`}
          >
            {m.month}
            <span className="sr-only">
              {m.status === 'recommended' ? ' — recommended' : ' — off-peak or weather-dependent'}
            </span>
          </div>
        ))}
      </div>

      <p className="text-xs text-[#566A62] leading-relaxed">
        Seasonal guidance is general and not a weather guarantee. Mountain routes and coastal excursions may depend on local conditions.
      </p>
    </div>
  );
}

export function DestinationTransportCards({ transport }) {
  if (!transport) return null;

  const modes = [
    { key: 'air', title: 'By Air', text: transport.air, Icon: Plane },
    { key: 'train', title: 'By Train', text: transport.train, Icon: Train },
    { key: 'road', title: 'By Road', text: transport.road, Icon: Car },
  ].filter((m) => m.text);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modes.map(({ key, title, text, Icon }) => (
          <div
            key={key}
            className="rounded-2xl bg-[#FFFDFA] border border-[#E4DFD5] p-5 space-y-2.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E6EFE9] text-[#123D36] flex items-center justify-center">
              <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
              {title}
            </h3>
            <p className="text-sm text-[#455A52] leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-[#566A62]">
        General connectivity guidance only — verify live flight, rail, and road schedules before booking travel.
      </p>
    </div>
  );
}
