# 06. Responsive Test Report — Header, Mobile Nav & Footer

Tested on the production build at `http://127.0.0.1:4173` across all target widths (2026-12-29).

## 1. Breakpoint Matrix Results

| Viewport | Mode | Header & Footer Result | Observed Notes |
|---|---|---|---|
| `320×700` | Mobile | **PASS** | Logo medallion + wordmark + hamburger fit cleanly; compact `"Plan Trip"` hidden `<380px` |
| `360×740` | Mobile | **PASS** | Clean alignment; compact `"Plan Trip"` hidden `<380px` |
| `390×844` | Mobile | **PASS** | Logo + `"Plan Trip"` + hamburger balanced; mobile drawer + expandable accordions + footer accordions verified; WhatsApp float hidden on `/explore-india` |
| `414×896` | Mobile | **PASS** | Clean spacing, zero clipping |
| `768×1024` | Tablet | **PASS** | Mobile header layout with `"Plan Trip"` + hamburger |
| `820×1180` | Tablet | **PASS** | Mobile header layout with `"Plan Trip"` + hamburger |
| `1024×768` | Desktop (fixed) | **PASS** | Pass 1 clipped `"Plan My Trip"`; **fixed** via compact circular gold phone icon below `1200px` and tightened `lg:` link gaps — Pass 2 confirmed all 5 links, phone icon, and full `"Plan My Trip"` fit with comfortable right padding |
| `1280×800` | Desktop | **PASS** | Full `"CALL US / 96507 82439"` phone pill + `"Plan My Trip"`; zero wrapping/clipping |
| `1366×768` | Desktop | **PASS** | Clean spacing |
| `1440×900` | Desktop | **PASS** | Ideal desktop balance across header, dropdowns, pre-footer & footer |
| `1920×1080` | Desktop | **PASS** | Centered container clean, zero stretching |

## 2. Opacity & Sticky Behavior Fix
- Pass 1 noted faint ghosting of scrolled labels behind `rgba(11, 39, 34, 0.97)`.
- Pass 2 verified solid `#0B2722` on `.navbar-solid` and `.navbar-scrolled` with **zero ghosting** on `/` scrolled and `/explore-india?state=Kerala` at `1024×768` and `1280×800`.

## 3. Out-of-Scope Inner-Page Responsive Observations (For Upcoming Phases)
- `/explore-india?state=Kerala` (`390×844`): `"6 CITIES"` / `"34 PLACES"` stat badges overlap the Kerala description text (inner page pending Explore India redesign phase).
- Homepage hero background artwork text crops horizontally on narrow mobile (`320–414px`) due to `object-cover`; CTA buttons crowd `SCROLL` indicator at certain heights (pending Homepage/Hero phase).
- `/destinations` (`1440×900`): `"Full India Guide"` button wraps to two lines (pending Destinations phase).
