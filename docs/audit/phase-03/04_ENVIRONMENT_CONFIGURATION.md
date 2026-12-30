# 04. Environment Configuration

## 1. Current Environment Model

Previously, there were **no environment files, no `.env.example`, no `.gitignore`, and no env reader**; the public Web3Forms key was hardcoded inside `src/config/business.js`.

In Phase 03:
- Created `.env.example` containing only `VITE_*` public variable names and safe placeholders.
- Created `.gitignore` ensuring `.env`, `.env.*` (except `.env.example`), logs, and temp artifacts are never committed.
- Created `src/config/env.js` to centralize reading, trimming, validation, and safe diagnostics (`getConfigStatus()` never returns key values).
- Preserved backward compatibility when no `.env.local` exists by retaining the existing public Web3Forms key strictly as a single default inside `src/config/env.js`.

## 2. Public Frontend Variables (`VITE_*` Only)

| Variable | Required? | Default (Current Repo) | Purpose | Exposure |
|---|---|---|---|---|
| `VITE_APP_ENV` | Optional | Vite `MODE` (`development`/`production`) | Environment label | Public (browser bundle) |
| `VITE_SITE_URL` | Optional | `https://safar-hamara-travel.vercel.app` | Canonical public site URL (trailing slash stripped) | Public (browser bundle) |
| `VITE_WEB3FORMS_ACCESS_KEY` | Optional (falls back to existing public key) | Existing public form key in `env.js` | Web3Forms browser submission key (public by design of Web3Forms) | Public (browser bundle) |
| `VITE_WEB3FORMS_ENDPOINT` | Optional | `https://api.web3forms.com/submit` | Override endpoint for staging/testing | Public (browser bundle) |
| `VITE_API_BASE_URL` | Future (leave unset today) | `''` (unconfigured) | Future backend API origin; relative URLs fail fast with `CONFIG_ERROR` while unset | Public (browser bundle) |
| `VITE_API_TIMEOUT_MS` | Optional | `20000` | Positive integer timeout in ms; invalid/negative values safely fall back to `20000` | Public (browser bundle) |
| `VITE_BUSINESS_PHONE_DISPLAY` | Optional | `+91 96507 82439` | Override displayed phone | Public (browser bundle) |
| `VITE_BUSINESS_PHONE_E164` | Optional | `+919650782439` | Override E.164 phone for `tel:` / `wa.me` | Public (browser bundle) |
| `VITE_BUSINESS_EMAIL` | Optional | `safarhumara05@gmail.com` | Override official email | Public (browser bundle) |

## 3. Private / Server-Side Variables (Future Backend Only — NEVER prefix with `VITE_`)

When a backend is added later, the following **must live strictly on the server** (Vercel Environment Variables without `VITE_`):
- `DATABASE_URL`
- `EMAIL_PROVIDER_API_KEY` / SMTP credentials
- `WHATSAPP_CLOUD_API_TOKEN`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`
- `CAPTCHA_SECRET_KEY` (Turnstile / hCaptcha)
- `ADMIN_SESSION_SECRET` / JWT signing key
- `STORAGE_SECRET_ACCESS_KEY`

## 4. Security Verification

- Checked repository for existing `.env*` files: **none present**.
- Checked source code for secret API keys, private keys, or bearer tokens: **none present**.
- Checked `env.js` / `httpClient.js` / `inquiryService.js` for credential logging: **none present**. Error logs record `err.code` only (not request bodies, customer emails, phones, or keys).
- `.env.example` contains **no real credentials or keys**.
- `getConfigStatus()` returns booleans and source label (`'env'` vs. `'legacy-public-default'`), never raw key strings.

## 5. Configuration Caveat

- `node_modules/` and `dist/` were committed to Git in base commit `65072c0` (`SH-ENG-01`). `.gitignore` lists them for documentation/future protection, but existing tracked entries were **not** removed via `git rm --cached` because owner approval is required.
- Development vs. production builds currently share the same public Web3Forms key unless overridden in `.env.local` or Vercel Environment Variables. Supplying a separate test key in preview environments is recommended once authorized.
