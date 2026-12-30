# 04. Grid & Schematic Map Interface Report (Phase 09)

## 1. Responsive Grid View
- `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6` inside the right column of the `268px` sidebar discovery layout.
- Consistent card height (`h-full flex flex-col justify-between`), stable `4:3` image aspect ratios, and clean bottom action alignment.
- `12` destinations render directly with no artificial pagination.

## 2. Schematic Map View (`DestinationMapView.jsx`)
- Styled strictly with Phase 04 tokens (`#D6E4DB` fill, `#123D36` stroke, `#E6EFE9` canvas, earthy category pin colors, `#B64E32` active pin highlight).
- **Geographic honesty:** Header explicitly labels the map **"Schematic India Overview — Illustrative placement (not to scale)"**.
- **Accessibility:** Keyboard-focusable `<g role="button" tabIndex={0} aria-pressed={isSelected} aria-label="Select {dest.name}">` pins supporting `Enter` / `Space`; removed infinite SVG `<animate>` pulse rings.
- **Side preview panel:** Lists filtered destinations when unselected; clicking a pin displays photo, category badge, description, duration, best season, Save toggle, `Explore City`/`Explore State`/`Plan Trip`, and `Enquire` (zero fake ratings, bookings, or visa chips).
- **Post-QA SVG polish applied:** Repositioned `EAST` (`372, 308`) and `SOUTH` (`255, 528`) labels away from `Darjeeling`/`Kerala`, and right-aligned `Varanasi` and `Darjeeling` pin labels (`textAnchor="end"`) so they stay inside the outline.
