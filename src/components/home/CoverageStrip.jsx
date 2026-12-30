// Factual Pan-India coverage strip below Hero (Phase 07).
// Replaces unverified third-party airline/hotel marquee (SH-TRUST-03).

import { COVERAGE_ITEMS } from '../../data/homeContent.js';
import { Container } from '../ui/Layout.jsx';

export default function CoverageStrip() {
  return (
    <section
      aria-label="Catalog coverage"
      className="bg-[#FFFDFA] border-b border-[#E4DFD5]"
    >
      <Container className="py-7 md:py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-6 lg:gap-x-0 lg:divide-x divide-[#E4DFD5]">
          {COVERAGE_ITEMS.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center text-center lg:px-6"
            >
              <span
                className="text-2xl sm:text-[1.85rem] font-bold text-[#123D36] leading-none"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {item.value}
              </span>
              <span className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#983E25]">
                {item.label}
              </span>
              <span className="mt-1 text-xs text-[#566A62]">
                {item.sublabel}
              </span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
