// Accessible 5-Step Inquiry Progress Indicator (Phase 17, Phase 21 responsive upgrade).
// Uses a 5-column mobile grid so all 5 steps stay simultaneously visible at 320px–430px without clipping.

import { Check } from 'lucide-react';

export const INQUIRY_STEPS = Object.freeze([
  { step: 1, short: 'Trip', label: 'Trip Context' },
  { step: 2, short: 'Dates', label: 'Dates & Travelers' },
  { step: 3, short: 'Prefs', label: 'Preferences' },
  { step: 4, short: 'Info', label: 'Your Details' },
  { step: 5, short: 'Review', label: 'Review & Submit' },
]);

export default function InquiryStepper({ currentStep, maxVisited, onStepSelect }) {
  return (
    <nav aria-label="Inquiry progress" className="w-full pb-1">
      <ol className="grid grid-cols-5 sm:flex sm:flex-wrap sm:items-center gap-1.5 sm:gap-2">
        {INQUIRY_STEPS.map(({ step, short, label }) => {
          const isCurrent = step === currentStep;
          const isDone = step < currentStep;
          const isReachable = step <= maxVisited;
          return (
            <li key={step} className="min-w-0">
              <button
                type="button"
                disabled={!isReachable}
                onClick={() => isReachable && onStepSelect(step)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Step ${step}: ${label}`}
                className={`w-full sm:w-auto flex flex-col sm:inline-flex sm:flex-row items-center justify-center gap-1 sm:gap-2 min-h-[46px] sm:min-h-[40px] px-1.5 sm:px-3.5 py-1.5 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-semibold border transition-colors ${
                  isCurrent
                    ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
                    : isDone
                      ? 'bg-[#E6EFE9] text-[#123D36] border-[#C3D4C9] hover:bg-[#D6E4DB] cursor-pointer'
                      : isReachable
                        ? 'bg-[#FFFDFA] text-[#455A52] border-[#D9D5CC] hover:border-[#123D36] cursor-pointer'
                        : 'bg-[#F2EDE4] text-[#566A62]/75 border-[#E4DFD5] cursor-not-allowed'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-[#E7BE7B] text-[#172822]'
                      : isDone
                        ? 'bg-[#123D36] text-[#F8F5EF]'
                        : 'bg-[#E4DFD5] text-[#455A52]'
                  }`}
                >
                  {isDone ? <Check className="w-3 h-3" /> : step}
                </span>
                <span className="sm:hidden leading-none truncate max-w-full">{short}</span>
                <span className="hidden sm:inline whitespace-nowrap">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
