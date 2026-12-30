# 03. URL State Persistence Implementation (Phase 10)

Functions: `parseDiscoveryParams()` & `serializeDiscoveryParams()` in `src/domain/destinationFilters.js`, wired in `src/pages/Destinations.jsx`.

## 1. Shareable Parameter Schema (Allowlist Only)
| Param | Example | Meaning | Default (Omitted) |
|---|---|---|---|
| `q` | `?q=kerala+beach` | Search query (trimmed, capped at `100` chars) | `""` |
| `region` | `?region=North+India,West+India` | Multi-select regions (OR) | `[]` |
| `style` | `?style=Heritage,Beach` | Multi-select travel styles (OR) | `[]` |
| `duration` | `?duration=4-5` | Duration in nights (`2-3`, `4-5`, `6+`) | `"All"` |
| `season` | `?season=winter` | Season (`winter`, `summer`, `monsoon`) | `"All"` |
| `sort` | `?sort=duration-asc` | UI sort key (`alpha-asc`, `alpha-desc`, `duration-asc`, `duration-desc`) | `"recommended"` |
| `view` | `?view=map` | Active display mode | `"grid"` |
| `saved` | `?saved=1` | Filter grid to saved destinations | `false` |

## 2. Resilience & Privacy Guarantees
- **Invalid values rejected silently:** Unknown regions, styles, durations, seasons, and sort keys fall back cleanly without crashing (verified in `tests/discovery.test.js`).
- **Duplicate params normalized:** `?region=West+India,FakeRegion&region=West+India` collapses cleanly to `['West India']`.
- **Legacy URL compatibility:** Accepts `'2–3 Days'`, `'4–5 Days'`, `'7+ Days'`, `'5–7 Days'`.
- **Zero PII in URLs:** Unknown parameters like `?email=leak@test.com` are ignored and stripped on serialization.
- **History hygiene:** Active typing uses `replace: true` + `180ms` debounce so individual keystrokes never spam browser Back history; discrete filter/sort/view switches push clean navigable entries (`replace: false`).
