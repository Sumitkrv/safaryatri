# Phase 25 — 18. Rollback Guide

**Last Known Pre-Transformation Commit:** `65072c0` (`main`, `origin/main`)  
**Rule:** Never run destructive `git reset --hard`, `git push --force`, or drop database tables during rollback.

| Failure Scenario | Safe Rollback Action |
| :--- | :--- |
| Broken Vercel deployment | In Vercel Dashboard → Deployments → promote previous working deployment (**Instant Rollback**, zero DB impact) |
| Bad environment variable | Revert variable in Vercel Project Settings and trigger redeploy |
| Broken backend API / inquiry errors | Temporarily switch `VITE_API_MODE=web3forms` (if Web3Forms fallback active) and redeploy while diagnosing `/api/health` logs |
| Database migration failure | Keep backward-compatible additive columns only; restore isolated snapshot if corrupted; never run `DROP TABLE` on live data |
| Auth lock-out / session leak | Rotate `ADMIN_SESSION_SECRET` (immediately invalidates all active sessions) and issue new staff passwords |
| Email/WhatsApp misconfiguration | Unset provider key — adapters degrade cleanly to honest `PENDING` (`PROVIDER_NOT_CONFIGURED`) without dropping leads |
