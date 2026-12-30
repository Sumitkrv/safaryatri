# 05. Responsive Test Report — Homepage (Phase 07)

Tested locally on the production build (`http://127.0.0.1:4173`) across desktop (`resize_page` / `1920×1080` emulation) and mobile/tablet (`320`–`820px` emulation). Zero horizontal overflow observed across all tested breakpoints.

## 1. Breakpoint Matrix

| Viewport | Pass 1 Finding | Final Status (Pass 2 / Pass 3) |
|---|---|---|
| `320×700` | Hero H1 collided with baked-in `"INDIA"` text; placeholder clipped; FAB sat over footer disclaimer | **PASS** — Artwork unobstructed above `#0B2722` band; `"Search a city..."` fits cleanly; `pb-20` keeps footer disclaimer clear above FAB *(minor: FAB touches bottom edge of `127 / CITIES INDEXED` in initial 700px fold until scrolled)* |
| `360×740` | Hero collision & placeholder clip | **PASS** |
| `390×844` | Hero collision | **PASS** — Header, full 16:9 artwork, H1, search pill, CTAs, and stacked sections align cleanly |
| `414×896` | Hero collision | **PASS** |
| `768×1024` | Eyebrow overlapped `"Explore / Experience / Memories"` | **PASS** — Artwork completely clear above `#0B2722` band |
| `1024×768` | Eyebrow collision; `SCROLL` overlapped FAB | **PASS** — `SCROLL` cue removed; zero FAB overlap; compact phone icon + CTAs fit cleanly |
| `1280×800` | Eyebrow collision; `SCROLL` overlapped FAB | **PASS** |
| `1366×768` | Eyebrow collision; `SCROLL` overlapped FAB | **PASS** |
| `1440×900` | Hero overlap, black input focus box, gallery ~120px misalignment & ~110px gap, dim `Romantic Escapes` subtitle | **PASS** — Clean `lg:object-[center_26%]` framing, Champagne Gold focus ring only, flush 2-row 12-col Gallery (`520px` left column), bright `Romantic Escapes` subtitle |
| `1920×1080` | Eyebrow collision; `fullPage` left scroll-reveal sections at `opacity: 0` | **PASS** — All 11 sections + Footer visible immediately in `fullPage` capture with zero `opacity: 0` stalls |

## 2. Structural Responsive Decisions
- **Split Hero on all viewports:** `<lg` reserves `h-[var(--nav-h)]` above the full `aspect-[16/9]` collage so the navbar never covers the illustration on small screens; `lg+` places a subtle top scrim over `lg:h-[56vh]` (`min 420px`, `max 580px`) with `lg:object-[center_26%]` fading smoothly into `#0B2722`.
- **Non-hiding reveals:** Switched below-the-fold reveals to `initial={{ opacity: 1, y: 12–14 }}` with `viewport={{ once: true, amount: 'some' }}` so jump-scrolls, slow devices, and tall viewports never stall invisible sections.
- **Explicit gallery grid rows:** `lg:grid-rows-[250px_250px]` + `lg:h-full` locks exact bottom alignment across all 6 photos on desktop while collapsing cleanly to `2`-col tablet and `1`-col mobile grids.
