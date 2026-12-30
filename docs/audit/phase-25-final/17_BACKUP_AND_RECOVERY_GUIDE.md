# Phase 25 — 17. Backup & Recovery Guide

- **Source Code:** Push approved commits to protected Git remote (`main` + release tags). Consider untracking `node_modules/` and `dist/` only after owner sign-off (`SH-ENG-01`).
- **Database Backups:** Enable managed PostgreSQL automated daily snapshots + Point-in-Time Recovery (PITR) where supported by hosting plan; retain minimum `14–30` days.
- **Logical Export Backup:** Schedule encrypted `pg_dump` exports to restricted cloud storage outside the primary DB host.
- **Assets Backup:** All `363` self-hosted images (`public/images/`, `45 MB`) live in source control / backup bundle alongside `src/data/imageCredits.json`.
- **Environment Recovery:** Store encrypted backup of env var names & credentials in an authorized team password manager (never in Git).
- **Restore Drill:** Test restores strictly into a fresh **staging/isolated** database — never overwrite production blindly. Verify row counts for `customers`, `inquiries`, `newsletter_subscriptions`, and `notification_records`.
