# 05. Responsive Design Guidelines

Target viewport matrix (`BREAKPOINTS` in `src/design-system/tokens.js`): `320`, `360`, `375`, `390`, `414`, `768`, `1024`, `1280`, `1440`, `1920` px.

## 1. Breakpoint Alignment Fix
Previously, `src/index.css` switched the navbar from hamburger to desktop links at `900px`, which conflicted with Tailwind's `lg:` (`1024px`). In Phase 04, all navbar `@media` breakpoints were aligned to **`1024px` (`lg:`)** so navigation and page layouts switch consistently.

## 2. Layout & Grid Adaptation Rules
- **Container padding:** Fluid `clamp(1rem, 4vw, 2.5rem)` (`px-4 sm:px-6 lg:px-10`), max width `80rem` (`1280px`).
- **Card grids (`Grid`):**
  - `cols={2}`: 1 col mobile → 2 col at `768px+`
  - `cols={3}`: 1 col `<640px` → 2 col `640–1023px` → 3 col `1024px+`
  - `cols={4}`: 1 col `<640px` → 2 col `640–1023px` → 4 col `1024px+`
- **Split layouts (`SplitLayout`):** Stack cleanly below `1024px`; `minmax(0, ...)` tracks prevent horizontal overflow (matching the Phase 02 Explore India fix).
- **Touch targets:** All buttons (`md` `44px`, `lg` `50px`), navbar CTA (`42px`), hamburger (`44px`), mobile drawer links (`48px`), and form inputs (`44px`) are comfortably tappable on small screens.
- **Typography:** Fluid `clamp()` sizes prevent oversized hero/section headings on `320–390px` screens while maintaining editorial authority at `1280–1920px`.
- **Overlays:** `Modal` caps height at `88vh` with internal scroll; `Drawer` caps width at `min(360px, 90vw)` (or `max-h-[86vh]` for bottom sheets).
- **Global overflow safeguard:** `body { overflow-x: hidden; }` plus fluid widths on all shared primitives.

## 3. Gallery Breakpoints (`src/index.css`)
- `< 480px`: 1 column
- `480px – 768px`: 2 columns
- `> 768px`: 3 columns
