# 07. Remaining Asset Limitations & Follow-Up Recommendations

Date: 2026-12-29

## 1. Licensing & Attribution Follow-Up (Before Commercial Launch)
- **10 Legacy Repository State Photos (`states/`):** `uttarakhand`, `himachal-pradesh`, `rajasthan`, `uttar-pradesh`, `goa`, `kerala`, `tamil-nadu`, `maharashtra`, `punjab`, and `west-bengal` were downloaded from pre-Phase-08 URLs whose original photographer names were not recorded in the base repository. They are honestly disclosed on `/photo-credits` as `Legacy asset — verification pending` (zero internal repo paths leaked). The owner should confirm original licensing or replace them with documented photography prior to paid commercial marketing.
- **2 minor Wikimedia attribution strings:** `cities/darjeeling` (`DarjeelingTrainFruitshop (2).jpg`) includes an edit timestamp note in Commons `Artist` metadata, and `gallery/phool` (`Tagetes x erecta1.jpg`) lists `"Wikimedia Commons contributor"`. Both match live Commons metadata verbatim.
- **GFDL 1.2:** `states/delhi` (`Tomb of Humayun, Delhi.jpg`) carries GFDL 1.2; review dual-licensing or swap for CC BY-SA if preferred.

## 2. Unreferenced & Master Files Retained on Disk (No Destructive Deletions)
- **`public/images/destinations/` (6 unused legacy slots):** `darjeeling`, `hawa-mahal`, `leh-ladakh`, `rishikesh`, `udaipur`, and `varanasi` remain from Phase 08 (active mappings use `public/images/cities/*`). Safe to prune in a future cleanup PR once owner confirms archival backup.
- **`src/assets/hero-india.png` (`2.90 MB`) & `src/assets/hero-india.jpg` (`691 KB`):** Pre-existing hero masters retained on disk; neither ships in `dist/`.
- **Logo transparency:** `public/logo.png` and `public/logo-256.png` are solid-white JPEGs misnamed `.png`; requesting an authentic vector SVG or transparent PNG from the owner remains recommended.

## 3. Out-of-Scope Pre-Existing Page Issues Observed During Chrome QA
These belong to upcoming redesign phases rather than this visual asset pass, and are recorded candidly so they are not forgotten:
1. **`/contact` body sections (below hero):** While the hero banner contrast & courtyard framing were upgraded to Forest Green / Warm Ivory / Champagne Gold / Terracotta, the body below the hero still carries legacy slate-navy/cyan styling, unverified claims (`10,000+ Travelers`, `50+ Countries`, `4.9★ Google Rating`, `24/7 Support`, `"worldwide team"`), placeholder Santorini/Swiss Alps testimonials, and 5 identical sparkles icons. (Scheduled for the Contact page redesign phase.)
2. **Email spelling verification:** Business email configured as `safarhumara05@gmail.com` (`humara` vs brand name `Hamara`) — confirm with owner whether intentional.
3. **Catalog scope:** Individual photography covers all **36** States/UTs, **12** featured destinations, **9** city slots, **10** packages, **6** experiences, **12** gallery items, and **7** banners. Per-attraction photos for all **776** attractions are not bundled locally; secondary attractions inherit regional/city photography cleanly.
4. **Minor UI polish noted during QA:**
   - `/packages` renders `10` packages in a 3-column grid (1 orphan card on row 4).
   - `/plan-your-trip` highlights `Explore India` in top navbar; mobile search placeholder slightly truncates on `390px`.
   - `/explore-india` mobile fixed bottom trip bar covers the lower half of hero `140` / `776` stats on initial load; active region chip doesn't auto-scroll into view on deep links.
   - Floating WhatsApp button can overlap the bottom-right word of footer legal text or mobile card buttons during scroll.
   - `West India` card `Gujarat` pill renders darker grey than sibling pills on `/`.
   - `gallery/phool` depicts marigold blossoms (caption updated honestly from flower market to `"Marigold blossoms"`).
   - `Experience: Spiritual Journeys` and `Region: North India` both feature Golden Temple imagery from different photographers/files (`experiences/spiritual-journeys` vs `states/punjab`) — unique files, visually similar subject.
