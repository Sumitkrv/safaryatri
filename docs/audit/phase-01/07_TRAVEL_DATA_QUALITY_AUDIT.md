# 07. Travel data quality audit

No data was edited or deleted.

## Inventory (`src/data/indiaDestinations.js`)

29 entries labelled states · 127 cities · 732 places. No duplicate city slugs and no missing fields. There are no stable IDs and no sources recorded.

## Issue register

| Issue | Finding | Status | Severity |
|---|---|---|---|
| SH-DATA-01 | Wrong state / union territory classification | CONFIRMED | P1 |
| SH-IMG-01 | Dead image URLs | CONFIRMED | P1 |
| SH-IMG-02 | Photos that do not match labels | CONFIRMED (visual) | P1 |
| SH-IMG-03 | Same photo reused for many places | CONFIRMED | P2 |
| SH-DATA-02 | Possibly outdated official names | SUSPECTED | P2 |
| SH-DATA-04 | Separate, conflicting datasets | CONFIRMED | P2 |
| SH-EXP-02 | Duplicate place names collide | CONFIRMED | P1 |
| SH-DATA-03 | About 106 unchecked superlative claims | UNVERIFIED | P3 |
| SH-TRUST-02 | Ratings and counts without evidence | UNVERIFIED | P1 |

## States and union territories

Current position: **28 states and 8 union territories**. Union territories: Andaman and Nicobar Islands; Chandigarh; Dadra and Nagar Haveli and Daman and Diu; Delhi; Jammu and Kashmir; Ladakh; Lakshadweep; Puducherry.

- The site's 29 "states" include Jammu & Kashmir, a union territory since 31 October 2019.
- Leh-Ladakh is filed under Jammu & Kashmir; Ladakh is a separate union territory.
- No entry exists for the other union territories as such (Chandigarh appears only as a city under Punjab).
- Fixing this gives 28 state entries plus union territories; update counts in data, copy, meta description and PDF from one computed source.

**Kerala / Keralam:** search results report that Kerala was officially renamed "Keralam" with effect from 25 August 2026 (Kerala (Alteration of Name) Act, 2026). Confirm against the gazette before changing public copy, and keep existing slugs and search terms.

Sources: [eGazette](https://egazette.gov.in/WriteReadData/2026/275472.pdf) (link from search, not opened) · [Wikipedia](https://en.wikipedia.org/wiki/Kerala_(Alteration_of_Name)_Act,_2026) · [The News Minute](https://www.thenewsminute.com/kerala/kerala-is-now-officially-keralam-as-union-govt-notifies-name-change) · [Udayavani](https://udayavani.com/national/kerala-officially-renamed-as-keralam-as-centre-issues-gazette-notification-507617?lang=en) · [state list](https://anantamias.com/total-state-in-india/?pdf=1) · [union territory list](https://www.mapsofindia.com/my-india/india/union-territories-in-india-know-their-history-geography-and-importance). The official government portal could not be reached, so the state list rests on secondary sources.

## Dead external assets

| HTTP | Asset | Used at |
|---|---|---|
| 403 | `mixkit-traveling-by-car-on-a-mountain-road-41721-large` | pages/Home.jsx:167 |
| 403 | `mixkit-underwater-shot-of-a-woman-swimming-41712-large` | pages/Home.jsx:187 |
| 403 | `mixkit-woman-sitting-on-boat-dock-looking-at-ocean-41619-large` | pages/Home.jsx:157 |
| 403 | `mixkit-woman-standing-on-top-of-a-mountain-41584-large` | pages/Home.jsx:177 |
| 404 | `photo-1590071089561-39dfdd04ed29` | data/indiaDestinations.js:589 |
| 404 | `photo-1590766940554-634827d0c3d0` | pages/ExploreIndia.jsx:60 |
| 404 | `photo-1590766940554-634a77a5a6ad` | data/indiaDestinations.js:695, data/indiaDestinations.js:1060, data/indiaDestinations.js:1108, data/indiaDestinations.js:1209 and 13 more |
| 404 | `photo-1591018653367-2a53ac555c6d` | pages/ExploreIndia.jsx:72 |
| 404 | `photo-1597074866923-dc0589150a32` | pages/Home.jsx:78, pages/Home.jsx:178, pages/Home.jsx:197, pages/Packages.jsx:92 and 1 more |
| 404 | `photo-1600100397608-82137e65481f` | data/indiaDestinations.js:915 |
| 404 | `photo-1600100397608-ae33e1ebc2b2` | pages/ExploreIndia.jsx:64 |
| 404 | `photo-1602508513268-9c4e4644fa46` | pages/Destinations.jsx:192, pages/Destinations.jsx:593 |
| 404 | `photo-1604424848861-5f22e72d1fc8` | pages/ExploreIndia.jsx:67 |
| 404 | `photo-1614956933865-7cf3f08a2778` | pages/Destinations.jsx:126, pages/ExploreIndia.jsx:57 |
| 404 | `photo-1621427642064-9dd4003e0e3f` | pages/ExploreIndia.jsx:66 |
| 404 | `photo-1622308644420-f7acbd149ea6` | pages/Destinations.jsx:236, pages/ExploreIndia.jsx:78 |

In the main dataset, 19 state entries (67 cities) use a dead `image`. The Explore India grid has its own map in `ExploreIndia.jsx`, where Jammu & Kashmir, Madhya Pradesh, Karnataka, Andhra Pradesh, Telangana, Bihar and Sikkim are broken.

## Mislabelled photos (judged by eye; see `screenshots/image-mismatches.jpg`)

| Label | Picture shows | Where |
|---|---|---|
| Odisha | Women's shoes | `ExploreIndia.jsx:74` |
| Gold Experience (Rajasthan package) | Palm-lined backwater with a houseboat (Kerala) | `Packages.jsx:51` |
| Varanasi, "Varanasi Ganga Aarti", "Spiritual India" | Camper van on a beach | `Home.jsx:145, 198`; `Destinations.jsx:148, 1241` |
| Haryana | Taj Mahal (in Uttar Pradesh) | `ExploreIndia.jsx:61` |
| Rajasthan Desert Safari | Red rock buttes that look like the south-western United States | `Home.jsx:142` |
| Rishikesh | Pale canyon that does not look like Rishikesh | `Destinations.jsx:82` |
| Mizoram, Jharkhand | Green highland scenes resembling Scotland | `ExploreIndia.jsx:82, 73` |
| Tripura | Snow-covered peaks (Tripura has none) | `ExploreIndia.jsx:83` |
| Assam | High Himalaya with a stupa, resembling Nepal | `ExploreIndia.jsx:76` |
| Meghalaya | Snowy valley with a pony, resembling Kashmir | `ExploreIndia.jsx:77` |
| Gujarat | Black-and-white Hanuman statue, not specific to Gujarat | `ExploreIndia.jsx:69` |
| Nagaland, "Himalayan Trekking" | The same generic mountain valley | `ExploreIndia.jsx:80`; `Home.jsx:143` |

Shoes, camper van, Kerala-for-Rajasthan and Taj-for-Haryana are unambiguous. Statements that a scene "resembles" another place are visual judgements and need confirmation.

This list is from a review of the 32 working photos, not a licence or provenance check. Every image needs owner review.

## Duplicate place names

| Place | Cities |
|---|---|
| Mall Road | Mussoorie, Shimla |
| Dal Lake | Dharamshala-McLeodGanj, Srinagar |
| Raghunath Temple | Kullu, Jammu |
| City Palace | Jaipur, Udaipur |
| Birla Mandir | Jaipur, Hyderabad |
| Bhadrakali Temple | Kurukshetra, Warangal |
| Tea Gardens | Munnar, Darjeeling |
| Marine Drive | Kochi (Cochin), Mumbai |
| Rock Garden | Chandigarh, Ranchi |

## Counts by entry

| State as listed | Cities | Places |
|---|---|---|
| Uttarakhand | 12 | 85 |
| Himachal Pradesh | 6 | 51 |
| Jammu & Kashmir | 6 | 44 |
| Rajasthan | 8 | 55 |
| Uttar Pradesh | 6 | 42 |
| Madhya Pradesh | 8 | 44 |
| Haryana | 6 | 32 |
| Goa | 3 | 22 |
| Kerala | 6 | 34 |
| Karnataka | 5 | 30 |
| Tamil Nadu | 5 | 27 |
| Andhra Pradesh | 3 | 16 |
| Telangana | 2 | 13 |
| Maharashtra | 4 | 24 |
| Gujarat | 5 | 24 |
| Punjab | 3 | 15 |
| West Bengal | 4 | 21 |
| Bihar | 3 | 14 |
| Jharkhand | 3 | 12 |
| Odisha | 3 | 13 |
| Chhattisgarh | 3 | 12 |
| Assam | 4 | 17 |
| Meghalaya | 4 | 19 |
| Sikkim | 3 | 16 |
| Arunachal Pradesh | 3 | 13 |
| Nagaland | 3 | 11 |
| Manipur | 2 | 9 |
| Mizoram | 2 | 9 |
| Tripura | 2 | 8 |

## Other

- "Aurangabad" was renamed Chhatrapati Sambhajinagar (auditor's background knowledge, not re-checked).
- Home, Destinations and Packages describe trips and ratings that do not come from this dataset.
- Destinations page says "7 states, 50+ cities, 400+ places".
- Opening hours, entry fees, access permits and seasonal closures are absent from the data.
