// Sticky Desktop Summary Rail for /plan-your-trip (Phase 14).

import { Calendar, Download, MapPin, RotateCcw, Users } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { getUnassignedAttractionIds } from '../../domain/itineraryBuilder.js';

export default function PlannerSummaryRail({
  draft,
  isGeneratingPDF,
  onDownloadPDF,
  onResetTrip,
  onJumpToStep,
}) {
  const nights = Math.max(0, draft.durationDays - 1);
  const unassigned = getUnassignedAttractionIds(draft).length;

  return (
    <aside
      aria-label="Live trip summary"
      className="rounded-2xl overflow-hidden border border-[#D9D5CC] bg-[#FFFDFA] shadow-[0_12px_32px_-10px_rgba(18,61,54,0.12)]"
    >
      <div className="px-5 py-4 bg-[#123D36] text-[#F8F5EF] border-b border-[#E7BE7B]/30">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#E7BE7B]">
          Draft Saved Locally
        </p>
        <h3 className="text-base font-bold text-[#F8F5EF] truncate mt-0.5" style={{ fontFamily: 'var(--font-display)' }}>
          {draft.title || 'My Custom India Trip'}
        </h3>
      </div>

      <div className="p-5 space-y-4 text-xs text-[#455A52]">
        <dl className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#983E25]" aria-hidden="true" />
              Locations
            </dt>
            <dd className="font-bold text-[#172822]">{draft.selectedCityIds.length}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="font-medium">Attractions</dt>
            <dd className="font-bold text-[#172822]">{draft.selectedAttractionIds.length}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#123D36]" aria-hidden="true" />
              Duration
            </dt>
            <dd className="font-bold text-[#172822]">{draft.durationDays}D / {nights}N</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 font-medium">
              <Users className="w-3.5 h-3.5 text-[#123D36]" aria-hidden="true" />
              Travelers
            </dt>
            <dd className="font-bold text-[#172822]">{draft.adults + draft.children}</dd>
          </div>
        </dl>

        {unassigned > 0 && (
          <button
            type="button"
            onClick={() => onJumpToStep(3)}
            className="w-full text-left rounded-xl bg-[#FBF3E2] border border-[#E8CFA0] px-3 py-2 text-[11px] font-semibold text-[#7A5212] cursor-pointer hover:bg-[#F7E8C9]"
          >
            {unassigned} attraction{unassigned === 1 ? '' : 's'} unassigned — organize in Step 3
          </button>
        )}

        <div className="rounded-xl bg-[#F2EDE4] border border-[#E4DFD5] px-3 py-2.5 text-[11px] text-[#455A52]">
          <strong className="text-[#172822] block">Pricing Status</strong>
          Personalized quotation required
        </div>

        <div className="space-y-2 pt-2 border-t border-[#E4DFD5]">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            loading={isGeneratingPDF}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={onDownloadPDF}
          >
            Download Itinerary PDF
          </Button>
          <button
            type="button"
            onClick={onResetTrip}
            className="w-full min-h-[36px] text-xs font-semibold text-[#983E25] hover:underline inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Start New Trip
          </button>
        </div>
      </div>
    </aside>
  );
}
