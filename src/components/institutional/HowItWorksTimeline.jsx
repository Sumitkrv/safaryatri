// Reusable 5-Step Travel Planning Process Timeline (Phase 20).
// Accurately reflects Safar Hamara's real inquiry-to-travel workflow.
// Zero claims of instant booking, automated reservations, or guaranteed availability.

import { motion } from 'framer-motion';
import { ClipboardList, Compass, FileText, CheckCircle2, Sparkles } from 'lucide-react';

export const HOW_IT_WORKS_STEPS = Object.freeze([
  {
    number: '01',
    icon: ClipboardList,
    title: 'Tell us about your trip',
    desc: 'Share your preferred destinations or package, approximate dates, traveler count, stay preference, and pace through our inquiry form, WhatsApp, or phone.',
  },
  {
    number: '02',
    icon: Compass,
    title: 'Receive a personalized travel plan',
    desc: 'Our team reviews your goals and shapes realistic routes across cities, sightseeing stops, and suitable travel times tailored to your group.',
  },
  {
    number: '03',
    icon: FileText,
    title: 'Review the itinerary and quotation',
    desc: 'You receive written inclusions, exclusions, taxes, price validity, and vendor cancellation rules so you can request adjustments with zero pressure.',
  },
  {
    number: '04',
    icon: CheckCircle2,
    title: 'Confirm your travel arrangements',
    desc: 'Reservations proceed only after you approve the written terms and complete arrangements directly with our team — no surprise online charges.',
  },
  {
    number: '05',
    icon: Sparkles,
    title: 'Enjoy your journey',
    desc: 'Travel with your confirmed itinerary in hand and reach our team directly by phone, email, or WhatsApp whenever you need assistance.',
  },
]);

export default function HowItWorksTimeline({ compact = false, inverse = false }) {
  return (
    <ol
      aria-label="How trip planning works"
      className={
        compact
          ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4'
          : 'grid grid-cols-1 md:grid-cols-5 gap-6 lg:gap-5 relative'
      }
    >
      {HOW_IT_WORKS_STEPS.map((step, idx) => {
        const Icon = step.icon;
        return (
          <motion.li
            key={step.number}
            initial={{ opacity: 0.9, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.16) }}
            className={`relative rounded-2xl p-5 flex flex-col gap-3 border ${
              inverse
                ? 'bg-[#174941]/70 border-[#2B6359] text-[#F8F5EF]'
                : 'bg-[#FFFDFA] border-[#E4DFD5] text-[#172822]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  inverse
                    ? 'bg-[#123D36] text-[#E7BE7B] border border-[#E7BE7B]/35'
                    : 'bg-[#E6EFE9] text-[#123D36]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span
                className={`text-xs font-bold tracking-[0.14em] ${
                  inverse ? 'text-[#E7BE7B]' : 'text-[#983E25]'
                }`}
              >
                STEP {step.number}
              </span>
            </div>
            <h3
              className={`text-base font-bold leading-snug ${
                inverse ? 'text-[#F8F5EF]' : 'text-[#172822]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {step.title}
            </h3>
            <p
              className={`text-xs sm:text-[13px] leading-relaxed ${
                inverse ? 'text-[#D6E4DB]' : 'text-[#455A52]'
              }`}
            >
              {step.desc}
            </p>
          </motion.li>
        );
      })}
    </ol>
  );
}
