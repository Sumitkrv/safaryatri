# Phase 25 — 08. Security & Privacy Report

- **Production Dependency Audit (`npm audit --omit=dev`):** **`0` vulnerabilities** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`).
- **Dev-Only Dependencies (`npm audit`):** `8` build-time advisories (`3` moderate, `4` high, `1` critical) — NOT shipped to browsers; left untouched to avoid breaking Vite major upgrades.
- **Source & Bundle Secret Scan:** **`0` exposed server secrets** in `src/`, `server/`, `api/`, `index.html`, `public/`, `.env.example`, or `dist/` (only documentation label strings like `RESEND_API_KEY` inside the `/admin` diagnostics view and legacy public Web3Forms key in `src/config/env.js`).
- **Dangerous Sink Scan:** `0` `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `rejectUnauthorized: false`, or `child_process`.
- **Privacy Controls:** Marketing newsletter consent strictly separate & unchecked; PII stripped from WhatsApp URLs and analytics scaffold; raw email template `meta` stripped from CRM API responses.
- *Disclaimer:* Defensive checks are not a guarantee against all unknown vulnerabilities or a third-party penetration test.
