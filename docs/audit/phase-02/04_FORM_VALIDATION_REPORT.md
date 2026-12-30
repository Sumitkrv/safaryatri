# 04. Form validation report

Forms covered: Contact (three steps), Explore India trip inquiry, city-page trip inquiry.

**Delivery of a real inquiry has never been verified.** No live submissions were made.

## Rules

| Field | Rule |
|---|---|
| Name | Required; letters in any script, spaces and name punctuation; up to 60 characters |
| Email | Required; must look like name@domain.tld |
| Phone | Required; Indian mobile (starts 6 to 9, ten digits, optional +91 or 0), or + with country code for foreign numbers; all-identical digits rejected |
| WhatsApp | Optional; same rule when filled |
| Date | Today or later, at most two calendar years ahead; optional on trip inquiries |
| Contact step 1 | Destination required; trip style required unless a package was chosen |
| Message | Required on Contact; up to 2,000 characters |
| Trip details | Days, travellers, vehicle and pickup required; pickup up to 200, special requirements up to 2,000 characters |
| City | Up to 80 characters |
| Attractions | At least one, on attraction inquiries only |

Text is trimmed before checking and sending.

## Behaviour

- Errors appear beside the field and focus moves to the first one on the Contact form.
- A step cannot be passed with errors; pressing Enter on step 1 or 2 means "Continue".
- Typed values are kept after an error or a failed send.
- While sending, the button is disabled and reads "Sending…"; a second request cannot start.
- Success appears only when the form service confirms it. Otherwise an error gives the phone number.
- A request is abandoned after 20 seconds.

## Verified

| Case | Result |
|---|---|
| Empty form | Blocked, no request |
| Email "abc" | Rejected, other values kept |
| Invalid phone; 0000000000 | Rejected on all three forms |
| Past date | Rejected |
| Valid data | One request with the expected fields |
| Network blocked | Visible error |
| Three forced clicks plus a scripted submit | One request |
| Success, rejection, server error (stubbed replies) | Correct screen in each |

Unit tests cover the "success only when confirmed" rule.

## Missing backend (reported separately, as requested)

There is no server, database or saved record of inquiries. The browser posts straight to Web3Forms. So:

- All checks run in the browser and can be bypassed. Server-side validation could not be verified because there is no server of your own.
- There is no rate limit or spam protection (SH-SEC-01).
- If an email is lost or filtered, no copy of the lead exists.
- The form key is public by design of that service. It now appears once in the source.

## Needed from you

Send one clearly labelled test from each form and confirm it arrives, or give a test key.
