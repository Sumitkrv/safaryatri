# Phase 25 — 21. Infrastructure & Operating Cost Report

> **Honesty note:** No paid services were purchased or subscribed. Exact provider billing tiers fluctuate — verify live vendor pricing pages before signing up.

| Component | Recommended Option | Cost Category | Notes |
| :--- | :--- | :--- | :--- |
| Frontend + Serverless API Hosting | Vercel (`Hobby` or `Pro`) | Free tier available / Usage-based | Commercial travel agencies should verify commercial-use terms on Hobby vs Pro |
| Managed PostgreSQL | Neon / Supabase / Railway / RDS | Free tier available / Monthly tier | Free tiers suit low traffic; automated backups/PITR typically require paid plan |
| Transactional Email | Resend | Free tier available / Usage-based | Requires custom verified domain |
| WhatsApp Click-to-Chat | `wa.me` links | **$0** | Official direct chat links |
| WhatsApp Cloud API *(optional)* | Meta Business Cloud API | Meta per-conversation pricing | Optional upgrade for automated templates |
| Image Storage | Local bundled (`public/images/`, `45 MB`) | **$0** extra storage | Served directly via Vercel CDN bandwidth |
| Domain Name *(optional)* | Registrar (`.com` / `.in`) | Annual registration fee | Optional; currently using free `.vercel.app` subdomain |
| Search Console | Google Search Console | **$0** | Free indexing & query diagnostics |
| Monitoring / Analytics | Vercel logs + optional privacy analytics | Free / Optional tier | No paid APM tools added |
