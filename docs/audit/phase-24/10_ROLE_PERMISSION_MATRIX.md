# Phase 24 — 10. Role & Permission Matrix

| Resource / Action | Unauthenticated | `agent` | `admin` |
| :--- | :---: | :---: | :---: |
| Public catalog & `/api/health` | `200` | `200` | `200` |
| Submit inquiry / contact / newsletter | `201`/`200` | `201`/`200` | `201`/`200` |
| `GET /api/admin/auth/me` | `401` | `200` | `200` |
| `GET /api/admin/inquiries`, `statistics`, `staff`, `communications/settings`, `newsletter` | `401` | `200` | `200` |
| `PATCH /status` (non-confirmation transitions) | `401` | `200` | `200` |
| `PATCH /status` (`→ BOOKING_CONFIRMED`) | `401` | **`403`** | `200` |
| `POST /notes`, `PATCH /assignment`, `POST /quotation` | `401` | `200`/`201` | `200`/`201` |
| `GET /api/admin/inquiries/export` (CSV) | `401` | **`403`** | `200` |
| `GET /api/admin/newsletter/export` (CSV) | `401` | **`403`** | `200` |
| `DELETE /api/admin/inquiries` (no session / cross-origin) | `401` / `403` | `404` / `403` | `404` / `403` |
