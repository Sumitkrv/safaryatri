# 04. Destination, State, UT, Package & Content Image Mapping

Date: 2026-12-29 · Manifest: [imageManifest.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/data/imageManifest.js) · City Keys: [imageKeys.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/data/imageKeys.js)

## 1. States & Union Territories — Complete 36 / 36 Coverage (`STATE_IMAGE_MAP`)

| Type | Count | Mapped Keys (`public/images/states/<key>-{480,960,1600}.avif`, `-960.jpg`) |
|---|---:|---|
| **Indian States** | `28` | `andhra-pradesh`, `arunachal-pradesh`, `assam`, `bihar`, `chhattisgarh`, `goa`, `gujarat`, `haryana`, `himachal-pradesh`, `jharkhand`, `karnataka`, `kerala`, `madhya-pradesh`, `maharashtra`, `manipur`, `meghalaya`, `mizoram`, `nagaland`, `odisha`, `punjab`, `rajasthan`, `sikkim`, `tamil-nadu`, `telangana`, `tripura`, `uttar-pradesh`, `uttarakhand`, `west-bengal` |
| **Union Territories** | `8` | `andaman-and-nicobar-islands`, `chandigarh`, `dadra-and-nagar-haveli-and-daman-and-diu`, `delhi`, `jammu-kashmir`, `ladakh`, `lakshadweep`, `puducherry` |
| **Total** | **`36`** | **100% unique files (zero cross-state image reuse)** |

*Notable fixes:* `Ladakh` and `Andaman and Nicobar Islands` in `src/data/indiaDestinations.js` now resolve directly from `STATE_IMAGE_MAP`; `Leh-Ladakh` in `src/data/featuredDestinations.js` updated from `country: 'Jammu & Kashmir'` to `country: 'Ladakh'`.

## 2. Featured Destinations (12 / 12) & Cities (`CITY_IMAGE_SLUGS` = 9)

| Destination | Canonical Asset Slot | Source Subject |
|---|---|---|
| `Manali` | `cities/manali` | Manali City, Himachal Pradesh (Wikimedia CC BY-SA 4.0) |
| `Goa` | `destinations/goa` | Palolem Beach, South Goa (Wikimedia CC BY-SA 4.0) |
| `Jaipur` | `cities/jaipur` | Hawa Mahal east facade (Wikimedia CC BY-SA 4.0) |
| `Rishikesh` | `cities/rishikesh` | Lakshman Jhula, Rishikesh (Wikimedia CC BY-SA 4.0) |
| `Kerala` | `destinations/kerala` | Kerala backwaters houseboat (Wikimedia CC BY-SA 3.0) |
| `Leh-Ladakh` | `cities/leh-ladakh` | Thikse Monastery, Ladakh (Wikimedia CC BY-SA 4.0) |
| `Varanasi` | `cities/varanasi-banaras` | Varanasi ghats (Wikimedia CC BY 4.0) |
| `Shimla` | `cities/shimla` | Shimla hillside landscape (Wikimedia CC BY-SA 4.0) |
| `Udaipur` | `cities/udaipur` | Lake Pichola, Udaipur (Wikimedia CC BY-SA 3.0) |
| `Agra` | `cities/agra` | Taj Mahal (Wikimedia CC BY-SA 4.0) |
| `Darjeeling` | `cities/darjeeling` | Darjeeling Himalayan Railway (Wikimedia CC BY-SA 4.0) |
| `Andaman` | `destinations/andaman` | Ross Island / Netaji Subhas Bose Island (distinct from `states/andaman-and-nicobar-islands`) |

## 3. Banners (7 / 7), Experiences (6 / 6) & Packages (10 / 10)

- **Banners (`BANNER_IMAGE_MAP`):**
  - `hero/hero-india` (AI editorial desktop), `hero/hero-mobile` (AI editorial mobile portrait), `social/og-1200x630.jpg` (OG derived from hero)
  - `banners/collection-royal`, `banners/collection-himalaya`, `banners/collection-spiritual`, `banners/contact` (AI editorial)
  - `banners/destinations` (Udaipur City Palace — now wired into `/destinations` hero, eliminating triple Lake Pichola reuse)
  - `banners/home-cta` (Jaisalmer Fort), `banners/explore-cta` (Amber Fort)
- **Travel Experiences (`EXPERIENCE_IMAGE_MAP`):** `heritage-culture` (Buland Darwaza, Fatehpur Sikri), `mountain-adventures` (Rohtang Pass), `backwaters-nature` (Nohkalikai Falls, Meghalaya — replaced duplicate), `beach-holidays` (Varkala Beach), `spiritual-journeys` (Golden Temple), `romantic-escapes` (Udaipur Lake Palace).
- **Tour Packages (`PACKAGE_IMAGE_MAP`):** `silver-getaway` (Sunset at Calangute), `gold-experience` (Nahargarh Fort), `platinum-journey` (Umaid Bhawan Palace), `kerala-backwater-bliss` (Alappuzha houseboat), `himalayan-adventure-trek` (Valley of Flowers), `kashmir-valley-tour` (Gulmarg temple — replaced duplicate Dal Lake), `varanasi-spiritual-journey` (Dashashwamedh Ghat), `royal-rajasthan-circuit` (Thar Desert), `goa-beach-escape` (Agonda Beach, PD), `kerala-backwater-luxury-escape` (Kumarakom).

## 4. Homepage Gallery (`GALLERY_ITEMS` = 12 / 12) — Honest Captions & Framing
Updated captions and crops in `src/data/homeContent.js` and `src/components/home/GalleryLightbox.jsx`:
- `gal-hampi-boulders` → **Lotus Mahal, Hampi** (`Flat_elevation_of_Lotus_Mahal,_Hampi_(Closeup).jpg` — replaced duplicate)
- `gal-jodhpur-doorway` → **Mehrangarh Fort skyline** (`Jodhpur · Rajasthan`)
- `gal-kathakali` → **Kathakali performer** (`object-[50%_20%]`)
- `gal-pushkar-fair` → **Pushkar Camel Fair** (re-cropped `4:3` left-anchored + `object-left` — full head & pom-pom intact)
- `gal-tea-pickers` → **Munnar misty hills** (`Kerala · South India`)
- `gal-nubra-valley` → **Nubra Valley** (links to `Ladakh`, fixed from `Jammu & Kashmir`)
- `gal-meenakshi-gopuram` → **View from Meenakshi Temple** (`Madurai · Tamil Nadu`)
- `gal-chand-baori` → **Chand Baori stepwell**
- `gal-phool` → **Marigold blossoms** (`India · Festival flora`)
- `gal-spice-market` → **Indian culinary spices** (`Kerala · South India`)
- `gal-peacock` → **Indian peacock** (re-cropped `4:3` top-anchored + `object-top` — full head & crest intact)
- `gal-dawn-himalaya` → **Kangchenjunga massif** (`Sikkim · Northeast India`)
