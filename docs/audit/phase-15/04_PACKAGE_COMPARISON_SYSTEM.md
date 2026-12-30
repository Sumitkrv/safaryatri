# Phase 15 — Package Comparison System

- **Maximum 3 packages** enforced via `toggleCompareSlug(current, slug, 3)`, showing a clear `<Toast>` notice when a 4th item is clicked.
- **Duplicate-safe** toggling, individual column remove button (`aria-label="Remove {name} from comparison"`), and `Clear comparison` control.
- **Aligned comparable rows (`COMPARE_ROWS`):** Offering Type, Destination, Duration, Travel Style, Accommodation, Meals, Flights, Transfers, Key Inclusions, Exclusions, Pricing (`Request a Quote`), Customization (`Customizable on inquiry`), and direct `Request Quote` CTA row.
- **Honest missing fields:** Displays `"Not specified"` / `"Confirm on quotation"` / `"Confirmed in quotation"` rather than fabricating values.
- **Responsive design:** Desktop renders a semantic `<table>` with `scope="col"` / `scope="row"`; mobile wraps the table in `overflow-x-auto` with sticky left feature labels so the overall page never overflows horizontally.
