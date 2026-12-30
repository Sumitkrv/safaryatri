# Phase 21 — 07. Cross-Browser Compatibility Test Results

| Browser / Engine | Tested Live? | Method / Notes |
| :--- | :--- | :--- |
| **Chromium (Chrome DevTools MCP)** | **YES** | Live rendering across `320×568`, `390×844`, `768×1024`, `1024×768`, `1440×900`, `1920×1080`; `0` console errors, `0` image 4xx/5xx |
| Firefox (Gecko) | **NO** | Binary not installed in this environment |
| Safari / WebKit (macOS / iOS) | **NO** | Binary/Playwright WebKit not installed in this environment |
| Microsoft Edge | **NO** | Chromium-based; not tested separately |
| Physical Mobile Devices (iOS / Android) | **NO** | Emulated Chrome DevTools viewports only |

## Proactive Cross-Browser CSS Safeguards Implemented

- `overflow-x: clip` (instead of `overflow-x: hidden`) on `body` protects `position: sticky` across Safari, Firefox, and Chrome.
- Dynamic viewport height fallbacks (`100vh` → `100dvh`, `88vh` → `88dvh`, `64vh` → `64svh`) via `@supports` prevent iOS Safari address-bar jumps.
- Safe-area insets (`env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`, `env(safe-area-inset-right)`) applied to Navbar, mobile drawer, bottom sheets, `DestinationPage` bar, and `WhatsAppFloat`.
- Native WebKit `type="search"` double-clear button fixed on `/faqs` in Phase 20 (`type="text" role="searchbox"`).
- `prefers-reduced-motion: reduce` enforced globally and via `<MotionConfig reducedMotion="user">`.
