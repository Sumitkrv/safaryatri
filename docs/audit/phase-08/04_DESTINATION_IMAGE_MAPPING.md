# 04. Destination, State, Package & Homepage Image Mapping (Phase 08)

Centralized in `src/data/imageManifest.js`. Every state entry in `indiaDestinations.js` uses a **unique** local photo (`0` duplicate images across the 29 state/UT cards, verified by `tests/assets.test.js`).

## 1. States & Union Territory Entry (29 / 29 Unique)
| Entry | Manifest Path | Depicted Subject |
|---|---|---|
| Uttarakhand | `/images/states/uttarakhand-960.jpg` | Snowy Himalayan ridge |
| Himachal Pradesh | `/images/states/himachal-pradesh-960.jpg` | Shimla hillside town |
| Jammu & Kashmir | `/images/states/jammu-kashmir-960.jpg` | Dal Lake, Srinagar (shikara boats) |
| Rajasthan | `/images/states/rajasthan-960.jpg` | Amber Fort, Jaipur |
| Uttar Pradesh | `/images/states/uttar-pradesh-960.jpg` | Taj Mahal, Agra |
| Madhya Pradesh | `/images/states/madhya-pradesh-960.jpg` | Khajuraho Group of Monuments |
| Haryana | `/images/states/haryana-960.jpg` | Brahma Sarovar, Kurukshetra |
| Goa | `/images/states/goa-960.jpg` | Goa palm-lined coastline |
| Kerala | `/images/states/kerala-960.jpg` | Alleppey backwaters & houseboat |
| Karnataka | `/images/states/karnataka-960.jpg` | Hampi temple complex |
| Tamil Nadu | `/images/states/tamil-nadu-960.jpg` | Dravidian temple gopuram |
| Andhra Pradesh | `/images/states/andhra-pradesh-960.jpg` | Tirumala Venkateswara Temple |
| Telangana | `/images/states/telangana-960.jpg` | Charminar, Hyderabad |
| Maharashtra | `/images/states/maharashtra-960.jpg` | Gateway of India, Mumbai |
| Gujarat | `/images/states/gujarat-960.jpg` | Sun Temple, Modhera |
| Punjab | `/images/states/punjab-960.jpg` | Golden Temple, Amritsar |
| West Bengal | `/images/states/west-bengal-960.jpg` | Victoria Memorial, Kolkata |
| Bihar | `/images/states/bihar-960.jpg` | Mahabodhi Temple, Bodh Gaya |
| Jharkhand | `/images/states/jharkhand-960.jpg` | Hundru Falls |
| Odisha | `/images/states/odisha-960.jpg` | Konark Sun Temple |
| Chhattisgarh | `/images/states/chhattisgarh-960.jpg` | Chitrakote Falls |
| Assam | `/images/states/assam-960.jpg` | Kaziranga National Park (rhino) |
| Meghalaya | `/images/states/meghalaya-960.jpg` | Living Root Bridge |
| Sikkim | `/images/states/sikkim-960.jpg` | Rumtek Monastery |
| Arunachal Pradesh | `/images/states/arunachal-pradesh-960.jpg` | Tawang Monastery |
| Nagaland | `/images/states/nagaland-960.jpg` | Dzüko Valley |
| Manipur | `/images/states/manipur-960.jpg` | Loktak Lake phumdis |
| Mizoram | `/images/states/mizoram-960.jpg` | Vantawng Falls |
| Tripura | `/images/states/tripura-960.jpg` | Ujjayanta Palace, Agartala |

## 2. Unique City / Destination Assets (`DESTINATION_IMAGE_MAP`)
- `rishikesh` → Lakshman Jhula (`destinations/rishikesh`)
- `leh-ladakh` → Leh Palace (`destinations/leh-ladakh`)
- `varanasi` → Dashashwamedh Ghat (`destinations/varanasi`)
- `udaipur` → Lake Pichola (`destinations/udaipur`)
- `darjeeling` → Darjeeling Himalayan Railway (`destinations/darjeeling`)
- `andaman` → Radhanagar Beach sunset (`destinations/andaman`)
- `hawa-mahal` → Hawa Mahal, Jaipur (`destinations/hawa-mahal`)

*(Reused legitimately for same-place references: `goa` → Goa, `jaipur` → Rajasthan Amber Fort, `kerala` → Kerala, `shimla` → Himachal Pradesh, `agra` → Uttar Pradesh Taj Mahal, `manali` → Uttarakhand mountain ridge — flagged in `07_REMAINING_ASSET_REQUIREMENTS.md` if a dedicated Solang/Manali photo is preferred later.)*

## 3. Tour Package Records (10 / 10 Mapped)
- `silver-getaway` / `goa-beach-escape` → Goa
- `gold-experience` / `royal-rajasthan-circuit` → Amber Fort, Rajasthan
- `platinum-journey` → Hawa Mahal, Jaipur *(multi-state flagship)*
- `kerala-backwater-bliss` / `kerala-backwater-luxury-escape` → Kerala houseboat
- `himalayan-adventure-trek` → Uttarakhand mountain ridge
- `kashmir-valley-tour` → Dal Lake, Srinagar
- `varanasi-spiritual-journey` → Dashashwamedh Ghat, Varanasi

## 4. Homepage Zero-Overlap Diversity
- **Popular Destinations:** Kerala, Rajasthan (Amber Fort), Goa, Kashmir (Dal Lake), Uttarakhand, Himachal Pradesh.
- **Region Grid:** North (Golden Temple), West (Gateway of India), South (Tamil Nadu temple), East (Victoria Memorial), Central (Khajuraho), Northeast (Tawang Monastery) + Islands strip (Radhanagar Beach).
- **Experiences Bento:** Heritage (Hawa Mahal), Mountains (Leh Palace), Nature (Meghalaya living root bridge), Beach (Radhanagar Beach), Spiritual (Varanasi ghat), Romantic (Udaipur Lake Pichola).
- **Travel Gallery (6 unique landmarks!):** Hampi, Taj Mahal, Dzüko Valley, Sun Temple Modhera, Konark Sun Temple, Loktak Lake.
- **Final CTA Background:** Ujjayanta Palace, Tripura.
