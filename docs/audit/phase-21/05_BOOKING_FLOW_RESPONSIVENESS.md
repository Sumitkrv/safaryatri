# Phase 21 — 05. Booking Flow & Planner Responsiveness

| Flow / Component | Desktop (`1024–1920px`) | Mobile (`320–430px`) | Defects Fixed |
| :--- | :--- | :--- | :--- |
| `/packages/gold-experience` | Balanced max-width container, sticky Forest Green inquiry rail pinned cleanly during `#itinerary` jump | Bottom sticky CTA bar with `WhatsAppFloat` hidden below `lg` | None critical (ultra-minor `<select>` chevron right padding noted) |
| `/plan-your-trip` | Sticky summary rail at `xl+`; fixed compact bottom bar `<1280px` | Compact bottom summary bar with `Trip Summary` pill | **Fixed `1024–1279px` `WhatsAppFloat` overlap** (`hidden xl:flex`) |
| `/contact` (`UnifiedInquiryFlow`) | Two-column layout + sticky `InquirySummaryCard` | Single-column stack + 5-column simultaneous `InquiryStepper` | **Fixed `320px` clipping (`grid-cols-5`), `Cont...` truncation (`Info`), and `#inquiry-form-section` `scroll-mt-24`** |
| `/destination/:slug` (`DestinationPage.jsx`) | Sticky tab bar + right summary sidebar | Forest Green fixed bottom bar + `85dvh` rounded-t-3xl drawer | **Fixed `16px` header overlap (`var(--nav-h)`), safe-area padding, `Close trip summary` `aria-label`, `1 Place` pluralization, 22 cyan/teal tokens** |
| `/destinations` & `/packages` | Balanced 2-col (`768px`) / 3–4 col (`1280px+`) grids | Single column stacked cards + filter sheets | Verified clean at `768×1024` |
