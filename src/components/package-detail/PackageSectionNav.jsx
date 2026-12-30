// Sticky In-Page Section Navigation for Tour Package Detail Pages (Phase 16).
// Mirrors DestinationSectionNav so editorial navigation feels unified across Safar Hamara.

import { Container } from '../ui/Layout.jsx';

export default function PackageSectionNav({ sections = [], activeId = '' }) {
  if (sections.length === 0) return null;

  return (
    <nav
      aria-label="Package page sections"
      className="sticky top-[var(--nav-h)] z-20 bg-[#FFFDFA]/95 backdrop-blur-sm border-b border-[#E4DFD5]"
    >
      <Container>
        <ul className="flex items-center gap-1.5 py-2.5 overflow-x-auto scrollbar-hide">
          {sections.map((section) => {
            const isActive = activeId === section.id;
            return (
              <li key={section.id} className="shrink-0">
                <a
                  href={`#${section.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`inline-flex items-center min-h-[36px] px-3.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
                    isActive
                      ? 'bg-[#123D36] text-[#F8F5EF]'
                      : 'text-[#455A52] hover:bg-[#E6EFE9] hover:text-[#123D36]'
                  }`}
                >
                  {section.label}
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </nav>
  );
}
