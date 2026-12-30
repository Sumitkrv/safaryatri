// Accessible 5-Step Progress Indicator for /plan-your-trip (Phase 14).

import { Check } from 'lucide-react';

export const PLANNER_STEPS = Object.freeze([
  { id: 1, label: 'Destinations', short: 'Places' },
  { id: 2, label: 'Dates & Duration', short: 'Dates' },
  { id: 3, label: 'Day Plan', short: 'Itinerary' },
  { id: 4, label: 'Preferences', short: 'Prefs' },
  { id: 5, label: 'Review & Quote', short: 'Review' },
]);

export default function PlannerStepper({ currentStep, maxVisited = 1, onStepSelect }) {
  return (
    <nav aria-label="Trip planner steps" className="bg-[#FFFDFA] border-b border-[#E4DFD5] sticky top-[var(--nav-h)] z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3">
        <ol className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-hide">
          {PLANNER_STEPS.map((step) => {
            const isActive = step.id === currentStep;
            const isDone = step.id < currentStep || (step.id <= maxVisited && step.id < currentStep);
            const clickable = step.id <= Math.max(maxVisited, currentStep);
            return (
              <li key={step.id} className="shrink-0">
                <button
                  type="button"
                  disabled={!clickable}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => clickable && onStepSelect(step.id)}
                  className={`min-h-[38px] px-3 sm:px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
                    isActive
                      ? 'bg-[#123D36] text-[#F8F5EF] cursor-default'
                      : isDone
                        ? 'bg-[#E6EFE9] text-[#123D36] hover:bg-[#D6E4DB] cursor-pointer'
                        : clickable
                          ? 'bg-[#F8F5EF] text-[#172822] border border-[#D9D5CC] hover:border-[#123D36] cursor-pointer'
                          : 'bg-[#F2EDE4] text-[#566A62] opacity-70 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      isActive
                        ? 'bg-[#E7BE7B] text-[#172822]'
                        : isDone
                          ? 'bg-[#123D36] text-[#E7BE7B]'
                          : 'bg-[#D9D5CC] text-[#455A52]'
                    }`}
                  >
                    {isDone ? <Check className="w-3 h-3" strokeWidth={3} aria-hidden="true" /> : step.id}
                  </span>
                  <span className="hidden sm:inline">{step.label}</span>
                  <span className="sm:hidden">{step.short}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
