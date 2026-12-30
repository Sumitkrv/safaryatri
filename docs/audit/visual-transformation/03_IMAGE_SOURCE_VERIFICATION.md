# 03. Image Source & License Verification Report

Date: 2026-12-29 · Canonical registry: [imageCredits.json](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/data/imageCredits.json) · Public credits page: `/photo-credits` ([PhotoCredits.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/PhotoCredits.jsx))

## 1. Provenance Breakdown (85 Active Credited Slots)

| Provenance Category | Slot Count | Share | Verification Status |
|---|---:|---:|---|
| **Safar Hamara AI Editorial** (`Original brand artwork`) | `6` | `7.1%` | Generated in this session, visually inspected, clearly labeled on `/photo-credits` |
| **Wikimedia Commons** (verified CC / Public Domain / GFDL) | `69` | `81.2%` | **100% unique file URLs** (`0` duplicates), author + license + link recorded |
| **Legacy Repository Asset** (pre-Phase-08 states) | `10` | `11.8%` | Explicitly marked `Legacy asset — verification pending` (no internal repo paths leaked) |
| **Total Active Slots** | **`85`** | **`100%`** | Verified by `tests/assets.test.js` |

## 2. License Distribution

| License | Count | Notes |
|---|---:|---|
| `CC BY-SA 4.0` | `38` | Attribution + ShareAlike; preserved in `imageCredits.json` & `/photo-credits` |
| `CC BY-SA 3.0` | `13` | Attribution + ShareAlike |
| `CC BY 2.0` | `5` | Attribution |
| `CC BY-SA 2.0` | `4` | Attribution + ShareAlike |
| `CC BY 4.0` | `4` | Attribution |
| `CC BY 3.0` | `2` | Attribution |
| `CC BY-SA 2.5` | `1` | Attribution + ShareAlike |
| `Public domain` | `1` | `packages/goa-beach-escape` (`Agonda beach.JPG`) |
| `GFDL 1.2` | `1` | `states/delhi` (`Tomb of Humayun, Delhi.jpg`) |
| `Original brand artwork` | `6` | AI editorial hero & banner artwork |
| `Legacy asset — verification pending` | `10` | Owner to confirm original license/photographer or replace before launch |

## 3. Duplicate Elimination & QA Remediation
During live QA and Phase 08 register reconciliation, **4 cross-section duplicate Wikimedia Commons URLs** and **30 internal `docs/audit/phase-08` placeholder strings** were detected and resolved:

| Slot | Previous Duplicate / Placeholder | Replacement Verified Photo | License |
|---|---|---|---|
| `packages/kashmir-valley-tour` | Duplicated `states/jammu-kashmir` (`Dal_Lake_Hazratbal_Srinagar.jpg`) | `Ancient_Temple,_Gulmarg.jpg` (Gulmarg, Jammu & Kashmir) | Verified Wikimedia Commons (see `imageCredits.json`) |
| `experiences/backwaters-nature` | Duplicated `states/meghalaya` (`Living_root_bridges,_Nongriat_village,_Meghalaya2.jpg`) | `NohKaLikai_Falls_V2_Wiki.jpg` (Nohkalikai Falls, Meghalaya) | Verified Wikimedia Commons |
| `destinations/andaman` | Duplicated `states/andaman-and-nicobar-islands` (`Radha_Nagar_beach...`) | `Ross_Island_(Netaji_Subhas_Bose_Island).jpg` (Andaman Islands) | Verified Wikimedia Commons |
| `gallery/hampi-boulders` | Duplicated `states/karnataka` (`Virupaksha_Temple,_Hampi...`) | `Flat_elevation_of_Lotus_Mahal,_Hampi_(Closeup).jpg` (Hampi, Karnataka) | `CC BY-SA 4.0` |
| `19` Phase 08 `states/*` entries | Generic `"verify individual entry in docs/audit/phase-08"` placeholder | Promoted exact verified Wikimedia Commons author, license, and File URL from `docs/audit/phase-08/02_ASSET_SOURCE_AND_LICENSE_REGISTER.md` | Exact CC licenses |
| `10` pre-Phase-08 `states/*` entries | Generic `"verify individual entry in docs/audit/phase-08"` placeholder | Honestly relabeled as `Legacy asset — verification pending` (zero internal repo paths leaked) | Pending owner confirmation |

## 4. Automated Verification Checks
- **Duplicate URLs across `imageCredits.json`:** **`0`**
- **Internal `docs/audit` path leaks in `imageCredits.json`:** **`0`**
- **External `images.unsplash.com` / `mixkit.co` hotlinks in `src/` or `index.html`:** **`0`**
- **Share-alike & disclosure compliance:** `/photo-credits` transparently separates Wikimedia Commons documentary photos (with author/license links) from Safar Hamara AI-generated editorial artwork and states package photos are representative of the region, not specific hotels/inclusions.
