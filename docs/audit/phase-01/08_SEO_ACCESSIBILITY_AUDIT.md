# 08. SEO and accessibility audit

This is **not** a WCAG conformance claim or certification. Automated checks find only part of accessibility problems, and no screen reader was used.

## SEO

| Check | Result | Issue |
|---|---|---|
| Unique title per route | No, one title everywhere | SH-SEO-01 |
| Unique meta description | No | SH-SEO-01 |
| Canonical, Open Graph, Twitter tags | None | SH-SEO-01 |
| Structured data (JSON-LD) | None | SH-SEO-02 |
| robots.txt, sitemap.xml | 404 | SH-SEO-02 |
| Inner routes indexable | No, they return 404 | SH-DEP-01 |
| H1 | Missing on Home and unknown routes | SH-HOME-02 |
| Heading order | axe reports skipped levels | SH-A11Y-02 |
| Server-rendered content | No | SH-SEO-03 |
| Meta description accuracy | Says "29 states" | SH-DATA-01 |

Lighthouse SEO scores (100 live, 92 local) only check basics and do not reflect the items above.

## Accessibility (target: WCAG 2.2 AA)

axe-core, WCAG 2.0/2.1/2.2 A and AA plus best-practice rules, at 1366 and 390 px with reduced motion, after scrolling.

| Rule (impact) | Pages and node counts |
|---|---|
| color-contrast (serious) | Home 26, Destinations 79-80, Explore India 101-104, Packages 37-38, Contact 22-24, Search 16, City page 22-24 |
| button-name (critical) | Home 3 (1 at 390), Destinations 12, Packages 3, Search 2 |
| select-name (critical) | Contact 2, City page 3 |
| label-content-name-mismatch | 1-3 on every page |
| heading-order | several |
| page-has-heading-one | Home |
| target-size | Packages 3 |
| scrollable-region-focusable | Packages at 390 px |

Lighthouse accessibility: 88-94.

## Manual keyboard checks

| Check | Result |
|---|---|
| Explore India inquiry modal | No dialog role, focus not moved, 8 of 8 tab stops outside, Escape ignored |
| Mobile menu | Focus not moved in; Escape ignored |
| Gallery | Thumbnails not focusable; lightbox has no dialog role |
| Map pins | 0 of 12 focusable |
| Form labels | Clicking a Contact label does not focus its field; 11 unlabelled fields on the Jaipur page |
| Nested interactive elements | Buttons inside links: Home 12, Destinations 18, Packages 6, Contact 2, Search 3 |
| Reduced motion | Ignored by the partner marquee |

Related: SH-A11Y-01 to 05, SH-NAV-01.

## Not checked

Screen readers (NVDA, VoiceOver), 200 and 400 percent zoom and reflow, forced colours, full focus-visibility and focus-order review, error announcement, video captions (videos do not load).
