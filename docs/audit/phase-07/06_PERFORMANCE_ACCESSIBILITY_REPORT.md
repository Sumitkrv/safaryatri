# 06. Performance, SEO & Accessibility Report (Phase 07)

## 1. Production Build (`npm run build`)
- **Result:** **PASS** — `2,606` modules transformed in `3.55s` (final Pass 3 rebuild).
- `dist/index.html`: `1.18 kB` (`0.65 kB` gzip)
- `dist/assets/hero-india-B1fHPYU6.jpg`: `691.13 kB` (`fetchPriority="high"` LCP image)
- `dist/assets/index-uuWGWhq-.css`: `115.59 kB` (`19.54 kB` gzip)
- `dist/assets/index-B_F-PkFe.js`: `1,218.80 kB` (`367.73 kB` gzip)
- Secondary chunks: `purify.es` (`28.07 kB`), `index.es` (`150.69 kB`), `html2canvas.esm` (`201.42 kB`).
- **Remaining build warning:** Vite chunk size `>500 kB` (`SH-PERF-03`, route-level code splitting recommended in a dedicated performance phase).

## 2. Homepage Performance Practices Implemented
- Removed auto-playing `PartnerLogos` marquee loop and broken Mixkit video elements.
- Applied `loading="lazy" decoding="async"` to all below-the-fold photography (Destinations, Regions, Islands strip, Experiences, Gallery, Final CTA background).
- Kept `fetchPriority="high"` on `hero-india.jpg` for immediate LCP discovery.
- Eliminated `opacity: 0` scroll-reveal gating on homepage sections so perceived rendering is immediate even on fast scrolls or slow CPUs.
- Zero new npm dependencies added.
- **Note:** Automated Lighthouse/Core Web Vitals scores were not measured in this environment; all remote Unsplash assets returned HTTP `200`.

## 3. SEO & Accessibility Verification
- **Semantic heading hierarchy:** Exactly **one** visible semantic `<h1>` on `/` (`"Curated Journeys Across India"` in `Hero.jsx`), followed by logical `<h2>` section headings and `<h3>` card/step titles.
- **Combobox search (`Hero.jsx`):** `role="combobox"`, `aria-expanded`, `aria-controls="hero-search-suggestions"`, `aria-autocomplete="list"`, `aria-activedescendant`, `role="listbox"` / `role="option"`, `ArrowDown` / `ArrowUp` / `Enter` / `Escape`, and clean wrapper-level Champagne Gold focus ring (unlayered `#hero-destination-search:focus-visible` removes native inner box).
- **Gallery lightbox (`GalleryLightbox.jsx`):** `role="dialog"`, `aria-modal="true"`, `useDialog` focus trap & scroll lock, `ArrowLeft` / `ArrowRight` / `Escape`, labeled Previous/Next/Close controls, and explicit `alt` text on every image.
- **FAQ Accordion:** Reuses Phase 04 `<Accordion />` (`aria-expanded`, keyboard toggle).
- **Semantic links vs buttons:** Zero `<button>` elements nested inside `<Link>`/`<a>` on `/`; sibling region state chips sit outside the card image `<Link>`.
- **Contrast:** Verified brand AA/AAA pairs (`tests/design-system.test.js`), dark pill backdrop behind Experience `↗` icons, richer scrim + `text-[#F8F5EF]/90` subtitle on `Romantic Escapes` visually confirmed crisp in Pass 3.
- **Reduced motion:** `<MotionConfig reducedMotion="user">` wraps the entire app; CSS `@media (prefers-reduced-motion: reduce)` remains enforced.
- **Typography wrapping:** `[text-wrap:balance]` prevents orphan words on `SectionHeader` headings/subtitles and hero `<h1>`.
