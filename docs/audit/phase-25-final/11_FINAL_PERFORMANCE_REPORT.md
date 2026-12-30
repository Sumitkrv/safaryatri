# Phase 25 — 11. Final Performance Report

- **No Phase 22 Lighthouse baseline exists** (`docs/audit/phase-22/` absent). No fabricated Lighthouse/LCP/INP scores are reported.
- **Measured Final Build Output (`dist/`):**
  - Total `dist/`: **`48 MB`** (`45 MB` across `363` local self-hosted AVIF/JPEG images in `public/images/`)
  - `dist/index.html`: `3.6 kB` (`1.23 kB` gzip)
  - `dist/assets/index-*.css`: `107 kB` (`19 kB` gzip)
  - `dist/assets/AdminDashboardPage-*.js`: `34 kB` (`8.2 kB` gzip, lazy)
  - `dist/assets/AboutPage-*.js`: `15 kB`, `FaqsPage-*.js`: `9.2 kB`, `LegalPolicyPage-*.js`: `5.1 kB`, `PhotoCredits-*.js`: `25 kB` (all lazy)
  - `dist/assets/index-*.js`: `1.5 MB` (~`451 kB` gzip — **primary remaining optimization target**: code-split `jspdf`/`html2canvas` & large catalog datasets).
- **Optimizations Active:** Responsive AVIF `480/960/1600`, `fetchPriority="high"` hero, lazy below-fold images, route-level code splitting, single Google Fonts request.
