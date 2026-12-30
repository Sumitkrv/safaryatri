# Phase 24 — 15. Performance Regression Report

> **Note:** No Phase 22 performance report exists (`docs/audit/phase-22/` absent). Comparisons use Phase 21 & Phase 23 Vite build outputs.

- Main entry bundle (`dist/assets/index-*.js`) grew modestly by `~12 kB` (`1,506.47 kB` → `1,518.45 kB` in Phase 23) for centralized SEO/JSON-LD/analytics modules.
- Route-level code splitting remains active for `AdminDashboardPage` (`35.27 kB`), `AdminLoginPage` (`3.76 kB`), `AboutPage` (`15.63 kB`), `FaqsPage` (`9.40 kB`), `LegalPolicyPage` (`5.20 kB`), `legalPolicies` (`14.12 kB`), and `PhotoCredits` (`25.24 kB`).
- Local AVIF/JPEG responsive images stay self-hosted with `loading="lazy"` below the fold and `fetchPriority="high"` on the hero.
- Production build chunk-size advisory (`>500 kB` main bundle due to `jspdf` / catalog data) remains unchanged and is noted for optional Phase 25 / post-launch optimization.
