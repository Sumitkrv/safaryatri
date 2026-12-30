// Sticky In-Page Section Navigation for /destinations/:slug (Phase 11).
// Displays only tabs for sections that actually have content.

import { useEffect, useState } from 'react';
import { Container } from '../ui/Layout.jsx';

export default function DestinationSectionNav({ sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || '');

  useEffect(() => {
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) setActiveId(visible.target.id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 }
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  if (sections.length === 0) return null;

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    const y = el.getBoundingClientRect().top + window.scrollY - 148;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="Destination sections"
      className="sticky top-[var(--nav-h)] z-20 bg-[#FFFDFA] border-b border-[#E4DFD5]"
    >
      <Container>
        <div className="flex items-center gap-1.5 py-2.5 overflow-x-auto scrollbar-hide">
          {sections.map((s) => {
            const active = activeId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={active ? 'location' : undefined}
                onClick={() => jumpTo(s.id)}
                className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
                  active
                    ? 'bg-[#123D36] text-[#F8F5EF]'
                    : 'text-[#455A52] hover:bg-[#E6EFE9] hover:text-[#123D36]'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </Container>
    </nav>
  );
}
