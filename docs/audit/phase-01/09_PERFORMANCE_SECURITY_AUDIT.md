# 09. Performance and security audit

## Lighthouse (one run each; lab data, expect variation)

| Target | Performance | A11y | Best practices | SEO | FCP | LCP | TBT | CLS | Weight |
|---|---|---|---|---|---|---|---|---|---|
| Live Home, mobile | 36 | 90 | 100 | 100 | 3.6 s | 17.3 s | 3,950 ms | 0 | 5,142 KiB |
| Live Home, desktop | 67 | 90 | 100 | 100 | 0.6 s | 1.3 s | 810 ms | 0 | |
| Local Destinations, mobile | 37 | 88-94 | 100 | 92 | | 9.3 s | 2,770 ms | ≤0.002 | 2,026 KiB |
| Local Explore India, mobile | 61 | 88-94 | 100 | 92 | | 13.3 s | 340 ms | ≤0.002 | 3,025 KiB |
| Local Packages, mobile | 60 | 88-94 | 100 | 92 | | 7.7 s | 360 ms | ≤0.002 | 1,375 KiB |
| Local Contact, mobile | 62 | 88-94 | 100 | 92 | | 5.6 s | 420 ms | ≤0.002 | 928 KiB |

Local preview has no CDN, so compare local rows with each other only. **INP was not measured.** Memory use and re-render profiling were not done.

## Weight

- Live Home: 31 requests; 23 images total 4,696 KB; hero PNG 2,836 KB; `logo.png` 357 KB; JavaScript 350 KB compressed; 25 third-party entries 1,584 KB.
- Build: main JS 1,170.54 kB (351.07 gzip), CSS 89.17 kB (14.51 gzip), html2canvas 201.42 kB, index.es 150.69 kB, purify 28.07 kB.
- 0 lazy images and 0 `srcset` anywhere.

Issues: SH-PERF-01 to 04.

Suggested budgets for later phases: mobile LCP ≤ 2.5 s, initial JS ≤ 170 kB gzip, hero image ≤ 200 kB.

## Security

Passive checks only. No attack traffic was sent to production.

| Area | Finding |
|---|---|
| Transport | HTTPS with HSTS |
| Headers | No CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy or Permissions-Policy (SH-SEC-02). `access-control-allow-origin: *` on static files, low risk here |
| Secrets | One public Web3Forms key in 3 source files; no other keys, no `.env`, nothing further found in the single-commit history |
| XSS | No `dangerouslySetInnerHTML` or `eval`; a script payload in the search URL rendered as text |
| Spam and abuse | No captcha, honeypot or rate limit (SH-SEC-01) |
| Personal data | Sent to a third party with no privacy policy or consent (SH-TRUST-05) |
| Tracking | No analytics or third-party scripts beyond fonts and media |
| External resources | Hotlinked media from hosts outside the project's control |
| Browser storage | Wishlist only; no personal data |

## Dependencies (`npm audit`)

11 vulnerabilities: 1 critical, 6 high, 4 moderate.

- Direct: `vite` (critical, development server), `postcss` (high), `react-router-dom` (moderate).
- Others: baseline-browser-mapping, browserslist, dompurify, esbuild, nanoid, react-router, semver, source-map-js.
- `npm audit --omit=dev`: 3 (2 high, 1 moderate): react-router, react-router-dom, dompurify (through jsPDF).

The production advisories appear to concern server rendering or an HTML-to-PDF path this app does not use. That is a judgement from the advisory scope and was not tested. Nothing was upgraded (SH-SEC-03).

## Not checked

Vercel project and account settings, Web3Forms account settings, GitHub repository visibility, DNS and domain.
