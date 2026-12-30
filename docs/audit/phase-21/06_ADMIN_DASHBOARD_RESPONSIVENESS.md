# Phase 21 — 06. Admin Dashboard Responsiveness

**Pages:** `/admin/login` (`AdminLoginPage.jsx`), `/admin` (`AdminDashboardPage.jsx`)

- **`/admin/login` (`390×844` Live QA — PASS):** Centered warm-ivory card on Forest Green backdrop, readable pill inputs, clean `Sign In` button, RBAC notice, `Return to Website`, `0` overflow, `0` console errors.
- **`/admin` Responsive Improvements Applied (`AdminDashboardPage.jsx`):**
  - Sign Out header button raised to `min-h-[40px]`.
  - Pagination buttons (`Previous` / `Next`) enlarged from `w-8 h-8` to **`w-10 h-10`**.
  - Slide-over Lead Details backdrop lifted from `z-50` to **`z-[80]`** and close button enlarged to `w-10 h-10`.
  - Newsletter tab 3-column KPI cards tightened (`p-3 sm:p-4 min-w-0`, truncated uppercase label) so `Total` / `Active` / `Unsubscribed` fit cleanly at `320px`.
  - Leads and Newsletter tables preserve controlled horizontal scrolling inside `overflow-x-auto` (`min-w-[820px]` / `min-w-[540px]`).
- **Disclosure:** `/admin` authenticated state was not captured live in Chrome during Phase 21 (requires backend + test admin session, verified via Phase 18/19 automated tests + clean Vite build).
