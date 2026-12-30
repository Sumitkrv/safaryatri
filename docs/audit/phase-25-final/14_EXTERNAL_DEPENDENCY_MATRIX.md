# Phase 25 — 14. External Dependency Matrix

| Dependency | Provider | Purpose | Status | Blocks Production Launch? |
| :--- | :--- | :--- | :--- | :---: |
| Database | Managed PostgreSQL (e.g., Neon / Supabase / RDS) | Persistent leads, customers, sessions, newsletter, notifications | Unconfigured (`DATABASE_URL` missing; `npm install pg` pending) | **YES** |
| Hosting | Vercel | Frontend static bundle + `/api/index.js` serverless router | Existing site live on earlier commit; latest changes NOT deployed | **YES** *(for new release)* |
| Authentication | `ADMIN_SESSION_SECRET` + `scripts/create-admin.mjs` | Staff `/admin` HttpOnly session signing | Unconfigured | **YES** |
| Transactional Email | Resend | Customer ack, admin lead alerts, quotations, newsletter confirm | Code-complete; `RESEND_API_KEY` + verified domain DNS pending | **Recommended** |
| WhatsApp Click-to-Chat | Official `wa.me` link | Direct human support chat | **Active** (`+91 96507 82439` — owner confirmation pending) | No |
| WhatsApp Cloud API | Meta Graph API `v21.0` | Automated template notifications | Optional; unconfigured | No |
| Image Storage | Local self-hosted (`public/images/`, `45 MB`) | Fast CDN-cached AVIF/JPEG assets | **Active & complete** (`363` files) | No |
| Form Forwarding Fallback | Web3Forms | Static-mode inquiry forwarding until backend API active | Configured (legacy public key in `env.js`) | Transitional |
| Search Console | Google Search Console | Indexing & sitemap submission | Unverified | Post-launch |
| Analytics | GA4 / Plausible / Vercel Analytics | Privacy-safe conversion tracking | Inert scaffold (`VITE_GA_MEASUREMENT_ID` empty) | Optional |
| Custom Domain | Owner registrar | Branded domain + email SPF/DKIM/DMARC | Using `safar-hamara-travel.vercel.app` | Optional |
| Payment Gateway | None | Site is inquiry/quotation-based only | Not applicable | No |
