# 02. Routing verification

**Status: fixed in code, verified on a local stand-in only. Not verified on Vercel.** No preview deployment was authorised, and the Vercel command-line tool is not installed.

## Cause and fix

The app chooses pages in the browser, but Vercel looked for a file at each path and found none. The new vercel.json:

```json
{ "rewrites": [ { "source": "/((?!assets/).*)", "destination": "/index.html" } ] }
```

Vercel's [Vite guide](https://vercel.com/docs/frameworks/frontend/vite) recommends the rewrite `/(.*)`. This version also excludes /assets/, so a missing script returns a real 404 instead of the home page. The project has no API routes, functions or webhooks that a rewrite could capture.

## Method

A small local server served the production build: existing files first, then the rules read from vercel.json. This imitates Vercel; it is not Vercel.

## Results

| Route | Direct | Reload | Hard reload | New tab |
|---|---|---|---|---|
| / | 200 | 200 | 200 | 200 |
| /destinations | 200 | 200 | 200 | 200 |
| /explore-india?state=Kerala | 200 | 200 | 200 | 200 |
| /packages?tripType=Heritage | 200 | 200 | 200 | 200 |
| /contact?type=package&package=… | 200 | 200 | 200 | 200 |
| /destination/varanasi-banaras | 200 | 200 | 200 | 200 |
| /search?q=goa | 200 | 200 | 200 | 200 |
| /no-such-page?x=1 (404 page) | 200 | 200 | 200 | 200 |
| /destinations/extra/deep (404 page) | 200 | 200 | 200 | 200 |

- Query strings were kept on every load.
- Navbar navigation through Destinations, Explore India, Packages and Contact, then four times Back and twice Forward, showed the right page each time.
- Missing files under /assets/ returned 404. The logo, script and stylesheet returned 200.
- No page errors.

## The 404 page

Shows a clear message with Return to Home, Explore Destinations, Contact, phone and WhatsApp. It does not redirect. It sets its own title and noindex. Search engines still receive status 200 for unknown addresses.

## Check after deploying to preview

1. Open each route above directly and refresh it.
2. Request a made-up file under /assets/ and expect 404.
3. Open an unknown address and expect the 404 page.
