# Phase 19 — 05. Notification Event Matrix

**Outbox Service:** `server/services/notificationService.js`  
**Maximum Automated Retry Attempts:** `3` (`MAX_NOTIFICATION_ATTEMPTS = 3`)  
**Delivery States:** `PENDING` | `PROCESSING` | `ACCEPTED` | `DELIVERED` | `FAILED` | `CANCELLED` | `UNKNOWN`

---

## 1. Event Matrix

| Event Type (`NOTIFICATION_EVENTS`) | Trigger Location | Channel | Template ID | Recipient | Idempotency Key Format | Immediate Dispatch |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `inquiry.created` / `contact.received` | `createInquiry()` | `email` | `inquiry_acknowledgement` | Customer (`customerEmail`) | `ack:<inquiryId>:email` | Queued (`PENDING`); ready for worker / send hook |
| `inquiry.created` | `createInquiry()` | `email` | `admin_new_lead` | Team (`ADMIN_NOTIFICATION_EMAILS`) | `admin:<inquiryId>:email` | Queued (`PENDING`) |
| `quotation.sent` | `POST /api/admin/inquiries/:id/quotation` | `email` | `quotation_sent` | Customer (`customer.email`) | `quote:<inquiryId>:<price>:<ts>` | Attempts `deliverNotification()` immediately |
| `quotation.sent` / `booking.confirmed` | `changeLeadStatus()` | `email` | `booking_status_update` | Customer (`customer.email`) | `status:<inquiryId>:<status>:<ts>` | Queued (`PENDING`) |
| `lead.assigned` / `followup.scheduled` | `PATCH /api/admin/inquiries/:id/assignment` | `email` | *(none yet — event log)* | Staff | `<event>:<inquiryId>:email:staff` | Queued (`PENDING`) |
| `newsletter.confirmed` | `POST /api/newsletter/subscribe` | `email` | `newsletter_confirmation` | Subscriber (`email`) | `news:<email>:<YYYY-MM-DD>` | Immediate if Resend configured; else `PENDING` |

---

## 2. Outbox Lifecycle Rules

1. **Deduplication:** `queueNotificationEvent()` checks `findNotificationByIdempotencyKey()` before inserting. Repeated retries return the existing record.
2. **State Integrity:**
   - Provider acceptance returns `ACCEPTED` + `providerMessageId` (not `DELIVERED`).
   - Only signed webhook evidence transitions `ACCEPTED` → `DELIVERED` or `FAILED`.
   - Unconfigured providers always return `PENDING` with `errorCategory: 'PROVIDER_NOT_CONFIGURED'`.
3. **Bounded Retries:** `processPendingNotifications()` selects `PENDING`/`FAILED` records where `attemptCount < 3`. Records at max attempts stay halted for staff review.
4. **Staff Visibility:** `decorateInquiry(..., { includePrivate: true })` exposes `communications` in `GET /api/admin/inquiries/:id` with raw template `meta` stripped.
5. **Audit Trail:** Quotation dispatches automatically append an internal CRM note recording the quoted price and honest delivery status.
