# 03. Broken, Missing & Mismatched Image Fix Report (Phase 08)

## 1. All Previously Reported Missing / Broken Slots — Status
| Record | Previous Issue | Phase 08 Fix | Status |
|---|---|---|---|
| **Jammu & Kashmir / Kashmir** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Dal Lake, Srinagar` (`states/jammu-kashmir`) | **Resolved** |
| **Madhya Pradesh** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Khajuraho Group of Monuments` (`states/madhya-pradesh`) | **Resolved** |
| **Haryana** | Empty (`''`) / previously Taj Mahal mismatch | Self-hosted `Brahma Sarovar, Kurukshetra` (`states/haryana`) | **Resolved** |
| **Karnataka** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Hampi` (`states/karnataka`) | **Resolved** |
| **Andhra Pradesh** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Tirumala Venkateswara Temple` (`states/andhra-pradesh`) | **Resolved** |
| **Telangana** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Charminar, Hyderabad` (`states/telangana`) | **Resolved** |
| **Gujarat** | Empty (`''`) / previously generic statue | Self-hosted `Sun Temple, Modhera` (`states/gujarat`; upgraded from grainy Rann of Kutch shot) | **Resolved** |
| **Bihar** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Mahabodhi Temple, Bodh Gaya` (`states/bihar`) | **Resolved** |
| **Jharkhand** | Empty (`''`) / previously highlands | Self-hosted `Hundru Falls` (`states/jharkhand`) | **Resolved** |
| **Odisha** | Empty (`''`) / previously women's shoes | Self-hosted `Konark Sun Temple` (`states/odisha`) | **Resolved** |
| **Assam** | Empty (`''`) / previously Himalayan stupa | Self-hosted `Kaziranga National Park` (one-horned rhino, `states/assam`) | **Resolved** |
| **Meghalaya** | Empty (`''`) / previously snowy valley | Self-hosted `Living Root Bridge` (`states/meghalaya`) | **Resolved** |
| **Sikkim** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Rumtek Monastery` (`states/sikkim`) | **Resolved** |
| **Nagaland** | Empty (`''`) / previously generic mountain | Self-hosted `Dzüko Valley` (`states/nagaland`) | **Resolved** |
| **Mizoram** | Empty (`''`) / previously highlands | Self-hosted `Vantawng Falls` (`states/mizoram`; upgraded from dense city PNG screenshot) | **Resolved** |
| **Tripura** | Empty (`''`) / previously snowy peaks | Self-hosted `Ujjayanta Palace, Agartala` (`states/tripura`) | **Resolved** |
| **Chhattisgarh** | Generic Pacific Northwest conifer forest | Replaced with `Chitrakote Falls` (`states/chhattisgarh`) | **Resolved** |
| **Arunachal Pradesh** | European Alps/Dolomites stock photo | Replaced with `Tawang Monastery` (`states/arunachal-pradesh`) | **Resolved** |
| **Manipur** | Generic misty blue mountain wallpaper | Replaced with `Loktak Lake` (`states/manipur`) | **Resolved** |
| **Rishikesh** | Empty (`''`) / previously pale canyon | Self-hosted `Lakshman Jhula, Rishikesh` (`destinations/rishikesh`) | **Resolved** |
| **Leh-Ladakh** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Leh Palace, Ladakh` (`destinations/leh-ladakh`; replaced ISS satellite Pangong photo) | **Resolved** |
| **Varanasi** | Empty (`''`) / previously beach camper van | Self-hosted `Dashashwamedh Ghat` (`destinations/varanasi`) | **Resolved** |
| **Udaipur** | Empty (`''`) on card & `/destinations` banner | Self-hosted `Lake Pichola` (`destinations/udaipur`) | **Resolved** |
| **Darjeeling** | Empty (`''`) / dead Unsplash 404 | Self-hosted `Darjeeling Himalayan Railway` (`destinations/darjeeling`) | **Resolved** |
| **Andaman** | Generic sunrise ocean wave | Replaced with authentic `Radhanagar Beach` sunset (`destinations/andaman`) | **Resolved** |
| **Platinum Journey (pkg)** | Empty (`''`) | Wired to `Hawa Mahal, Jaipur` (`destinations/hawa-mahal`) | **Resolved** |
| **Kashmir Valley Tour (pkg)** | Empty (`''`) | Wired to `Dal Lake, Srinagar` (`states/jammu-kashmir`) | **Resolved** |
| **Varanasi Spiritual Journey (pkg)** | Empty (`''`) | Wired to `Dashashwamedh Ghat` (`destinations/varanasi`) | **Resolved** |
| **Gold Experience / Rajasthan pkg** | Previously Kerala backwaters in Phase 01 | Confirmed & wired to `Amber Fort, Jaipur` (`states/rajasthan`) | **Resolved** |
| **Contact Page Hero** | US-flagged sailboat/yacht (`photo-1540946485063-...`) | Replaced with `Hawa Mahal, Jaipur` (`destinations/hawa-mahal`) | **Resolved** |
| **Contact Page Testimonial Avatars** | 2 Unsplash stock portraits | Removed URLs; switched to neutral non-personal initial circles (`K` / `A`) | **Resolved** |
| **Destinations Style Cards** | 2 Unsplash URLs + empty `Spiritual India` | Wired to `Uttarakhand`, `Hawa Mahal`, and `Varanasi` local assets | **Resolved** |

## 2. Error-Loop Prevention
`SafeImage.jsx` wraps canonical `/images/*` assets in `<picture className="contents">` (`AVIF` → `JPEG`). If an `<img>` fails to load, `onError` sets `failedSrc = src` and immediately renders the static Forest Green `"PHOTO COMING SOON"` `<div>` instead of reassigning another `<img>` URL — preventing infinite error loops.
