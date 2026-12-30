# 05. Responsive audit

Chromium viewport emulation on the local production build. Widths: 320, 360, 375, 390, 414, 768, 1024, 1280, 1366, 1440, 1920. These are not physical devices.

## Initial page load

10 route variants × 11 widths = 110 loads. **No horizontal overflow on initial load at any width.** Overflow appears only after interaction.

## After interaction

| Width | Explore India with a state open | Inquiry form |
|---|---|---|
| 320 | page 1742 px wide | off screen |
| 360 | 1742 px (layout viewport 1440) | off screen |
| 375 | 1742 px (1500) | off screen |
| 390 | 1742 px (1560), also on production | renders at y=1142 |
| 414 | 1742 px (1656) | off screen |
| 768 | 1766 px | not separately judged |
| 1024 and up | fits | fits (16 to 1008 px at 1024) |

This is SH-EXP-01 (P0). Adding `w-full` to the column at `ExploreIndia.jsx:793` in a scratch copy removed the overflow at 320, 390 and 768.

Other states checked (map view, contact steps, package itinerary, city page with selections, video modal): no horizontal overflow.

## Overlap and clipping

| Problem | Where | Issue |
|---|---|---|
| Navbar covers search bar | `/search`, all widths checked | SH-NAV-01 |
| Navbar covers Back, Share and tab bar | `/destination/:slug` | SH-NAV-01 |
| Hero headline cropped | Home, phones | SH-HOME-02 |
| Hero cards overlap | Explore India, desktop | SH-EXP-08 |

## Touch targets and text at 390 px

| Page | Controls under 44 px | Text nodes under 12 px |
|---|---|---|
| Home | 37 of 57 | not recorded here |
| Destinations | 91 of 101 | 113 |
| Explore India | not recorded here | 127 |
| Packages | 59 of 68 | 49 |
| Contact | not recorded here | 54 |

About 17 to 19 controls per page are under 24 px (footer links are 20 px tall). WCAG 2.2 AA requires 24 px with spacing exceptions, so each needs individual review (SH-A11Y-05). axe-core flagged `target-size` on Packages.

## Page length at 390 px

Home 16,677 px · Explore India 15,994 · Destinations 13,640 · Packages 10,303 · Contact 7,287.

## Evidence

`screenshots/*-390-fold.jpg`, `screenshots/*-1366-fold.jpg`, `screenshots/state-*-{320,390,1366}.jpg`, `screenshots/explore-india-city-390.jpg`.

## Not covered

Landscape phones, on-screen keyboard behaviour, safe-area insets, browser zoom to 200 percent, Safari and Firefox.
