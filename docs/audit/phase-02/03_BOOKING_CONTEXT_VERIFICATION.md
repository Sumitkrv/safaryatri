# 03. Booking context verification

**13 of 13 checks passed** on the local build. Outgoing requests were captured and stopped; nothing was sent to the form service.

## The four inquiry types

| Type | Address | Fields added to the inquiry |
|---|---|---|
| General | /contact?type=general | Inquiry Type |
| Package | /contact?type=package&package=ID | Package ID, Package Name, Package Duration |
| Destination | /contact?type=destination&destination=ID | Destination ID, State, City where known |
| Custom or theme | /contact?type=custom&theme=ID | Theme |

The attraction-based inquiry (Explore India and city pages) is marked "Attraction itinerary" and lists each place with its city, plus duration, travellers, vehicle, date and pickup.

IDs are looked up in the site's own data. Text from the address bar is never shown or sent.

## Checks

| Check | Result |
|---|---|
| Packages page "Book Now" | Silver Getaway with ID and duration; nothing to type or choose on step 1 |
| Home page "Book Now" | Royal Rajasthan Circuit; destination filled in as Rajasthan |
| Destination card | Udaipur, state Rajasthan |
| Theme link | Royal Heritage Trail |
| Unknown package ID | Notice shown; sent as General |
| Unknown destination ID | Notice shown; sent as General |
| HTML in the address | Not shown, not sent |
| `__proto__` as an ID | Treated as unknown |
| "Make it a general inquiry" | Package fields dropped |
| Stubbed success reply | Success screen |
| Stubbed rejection | Error shown, entries kept |
| Stubbed server error | Error shown, entries kept |
| Three attractions, two named "City Palace" | All three sent with their cities |

The three "stubbed" rows use a fake reply inside the test, not the real service. They show how the page reacts, not that leads arrive.

## Changes worth telling whoever reads the leads

- New fields as listed above.
- The email subject names the package when there is one.
- Trip inquiries now carry "Inquiry Type" and "Travel Date".
- Royal Rajasthan Circuit and Goa Beach Escape were given the destination their names state.

## Limitations

- Home and Packages still advertise different package lists.
- Selections made on Explore India are lost on reload.
- The itinerary builder was not redesigned.
