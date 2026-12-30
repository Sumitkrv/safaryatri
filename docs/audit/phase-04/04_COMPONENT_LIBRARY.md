# 04. Component Library Reference

Barrel export: `src/components/ui/index.js`. Zero new npm dependencies added.
Internal visual showcase: `src/pages/dev/DesignSystemShowcase.jsx` (mounted **only** when `import.meta.env.DEV === true` at `/dev/design-system`; excluded from production `dist/`).

## 1. Layout (`src/components/ui/Layout.jsx`)
- `Container` (`size`: `'narrow' | 'default' | 'wide' | 'full'`)
- `Section` (`tone`: `'ivory' | 'surface' | 'sage' | 'sage-strong' | 'forest' | 'charcoal'`, `spacing`: `'none' | 'sm' | 'md' | 'lg'`, `bleed`)
- `SectionHeader` (`eyebrow`, `title`, `accent`, `subtitle`, `align`, `inverse`)
- `EditorialRule` (`tone`: `'light' | 'dark' | 'gold'`)
- `Grid` (`cols`: `1 | 2 | 3 | 4`), `SplitLayout` (`ratio`: `'even' | 'sidebar-left' | 'sidebar-right' | 'editorial'`), `Stack`, `Cluster`

## 2. Buttons (`src/components/ui/Button.jsx`)
- `Button`: `primary` (Terracotta), `secondary` (Forest Green), `outline`, `outline-inverse`, `gold`, `ghost`, `link`, `destructive`, `whatsapp`; sizes `sm` (`38px`), `md` (`44px`), `lg` (`50px`); `loading` + `loadingText` (`aria-busy`), `disabled`, `leftIcon`, `rightIcon`, `fullWidth`.
- `ButtonLink`: Semantic React Router `<Link>` or `<a>` styled identically to `Button` — prevents invalid nested `<button>` inside `<a>`.
- `IconButton`: Accessible square/circle target (`36px` / `44px` / `48px`) requiring `label` (`aria-label`).

## 3. Cards & Imagery (`src/components/ui/Card.jsx`)
- `Card` (`variant`: `'elevated' | 'outlined' | 'sage' | 'forest' | 'flat'`, `interactive`)
- `Badge` (`variant`: `'forest' | 'terracotta' | 'gold' | 'sage' | 'neutral' | 'success' | 'warning' | 'error' | 'info'`)
- `EditorialImageFrame` (`ratio`: `'hero' | 'destination' | 'package' | 'portrait' | 'square' | 'wide'`, optional dark Forest gradient scrim, `SafeImage` fallback)
- `InfoPanel` (`tone`: `'sage' | 'ivory' | 'info' | 'warning' | 'error' | 'success'`)
- `DestinationCardShell` (`4:3` image frame, gold eyebrow, Playfair title, metadata & footer slot)
- `PackageCardShell` (`16:10` image frame, `featured` Forest Green + Champagne Gold ring variant)

## 4. Forms (`src/components/ui/FormControls.jsx`)
- `Label`, `HelperText`, `FieldError` (`role="alert"`)
- `Input`, `Textarea`, `Select` (44px min-height, Forest Green focus ring, `#A2302B` error state, custom Forest chevron)
- `SearchInput` (screen-reader label, pill radius, clear button)
- `Checkbox`, `Switch` (`role="switch"`, `aria-checked`)
- `StepIndicator` (`aria-current="step"`, Terracotta active / Forest completed)
- `FormGroup` (auto-links `id` and `aria-describedby` via `useId`)

## 5. Interactive Overlays & Navigation (`src/components/ui/Overlays.jsx`)
- `Modal` & `Drawer` (`right | left | bottom`) — backed by `useDialog` (focus trap, Escape close, focus restore, `role="dialog"`, `aria-modal="true"`)
- `DropdownMenu` & `SortControl` (`aria-haspopup="menu"`, outside click & Escape close)
- `Tabs` (`role="tablist"`, `role="tab"`, `aria-selected`)
- `Accordion` (`aria-expanded`, animated height collapse)
- `Tooltip` (`role="tooltip"`, hover + focus trigger)
- `FilterChip` (`aria-pressed`)
- `Pagination`, `Breadcrumbs` (`aria-current="page"`), `CarouselControls`

## 6. Status & Recovery (`src/components/ui/StatusStates.jsx`)
- `PageLoader` (`role="status"`), `Skeleton`, `CardSkeletonGrid` (`aria-busy="true"`)
- `StatusBanner` (`success | warning | error | info`; `error` uses `role="alert"`)
- `EmptyResultState`, `SuccessConfirmation`

## 7. Upgraded Shared Components
- `src/components/Navbar.jsx` (via CSS tokens in `src/index.css`)
- `src/components/Footer.jsx`
- `src/components/SafeImage.jsx`
- `src/components/ErrorBoundary.jsx`
- `src/components/FormField.jsx`
- `src/components/FeedbackState.jsx` (`Toast`, `ErrorNotice`, `EmptyState`, `LoadingSkeletonGrid`)
- `src/components/PartnerLogos.jsx` (reduced-motion safe marquee)
- `src/components/trip/TripFormControls.jsx`
- `src/components/trip/TripSummaryCard.jsx`
- `src/components/trip/attractionTypes.js` (heritage tonal badges)
- `src/pages/NotFound.jsx`
- `src/design-system/icons.js` (Lucide registry, `ICON_STROKE_WIDTH = 1.75`)
