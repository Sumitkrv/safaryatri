# 07. Accessibility & Performance Report — `/destinations` (Phase 09)

## 1. Lighthouse Snapshot Audit (`desktop`, Initial Phase 09 Build)
- **Accessibility:** **`100`**
- **Best Practices:** **`100`**
- **SEO:** **`83`** (deduction: `robots.txt` missing — SPA returns HTML fallback)
- **Form-label / `id` / `name` issues on `/destinations`:** **`0`** (eliminated all 4 unlabeled field + missing `id`/`name` notices observed in Phase 08)

## 2. Accessibility Controls Implemented
- Semantic `<nav aria-label="Breadcrumb">` (`Home → Destinations` with `aria-current="page"`).
- Single visible semantic `<h1>`: `"Discover India's extraordinary destinations."`
- Explicit `<label>` / `id="destinations-search"` / `id="destinations-sort"`, `<fieldset>` + `<legend>` filter groups, `aria-pressed` on category/filter/favorite/view-toggle/map-marker buttons.
- Sibling `<button>` favorite controls (zero buttons nested inside `<Link>` elements).
- Accessible mobile `<Drawer>` using Phase 04 `useDialog` focus trap & `Escape` dismissal.
- **Minor inherited warnings logged (Navbar, outside Phase 09 scope):** 2 Lighthouse `label-content-name-mismatch` warnings on navbar logo link & phone pill.

## 3. Performance Notes
- Bundle shrunk vs Phase 08: CSS `115.62 kB → 111.56 kB` (`19.13 kB` gzip), JS `1,219.01 kB → 1,209.75 kB` (`367.61 kB` gzip).
- Zero external image requests (`26–27` requests total, all HTTP `200`, local AVIF served).
- Above-the-fold hero uses `loading="eager" fetchPriority="high"`; below-the-fold cards lazy-load cleanly.
- Minor observation (cache disabled in DevTools): shared local images (`udaipur-960.avif`, `uttarakhand-480.avif`, `varanasi-480.avif`) were requested twice when rendered simultaneously by hero/featured or duplicate slots.
- Existing Vite `>500 kB` chunk-size warning (`SH-PERF-03`) remains.
