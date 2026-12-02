# S8 moderation and seller trust

Status key: done means written and read-checked only, open means waiting on the owner or another slice.

## Submit checks

| Item | Code | Status |
|---|---|---|
| Banned words, phone and link in text from category rules | `text_flags` | done |
| Duplicate title (same owner, other owner), image hash, VIN, IMEI, coordinates | `duplicates.rs` | done |
| Price anomaly against the category median | `price_flag` | done |
| Ticket face value | `ticket_flag` | done |
| Verification requirement by level | `verification_flags` | done |
| Posting velocity, daily and new account | `velocity_flags` | done |
| Seller strikes and limits | `seller_flags` | done |
| Quota by category at submit | `plans::ensure_can_activate_listing` | done |
| REJECT outcome returns `MODERATION_REJECTED` with flags, not persisted | `service::run_submit_checks` | done |

## Report reasons

| Item | Status |
|---|---|
| Reason validated against the listing category path | done |
| `GET /api/public/report-reasons?categoryId=` | done |

## Seller trust

| Item | Status |
|---|---|
| Admin: view, events, verification level, strike add and revoke, limit set and lift (permission `trust.manage`) | done |
| Escalation from active strikes using `moderation_settings` | done |
| Seeds `backend/seeds/moderation/01-seller-trust.sql` | done |

## Open

| Item | Owner |
|---|---|
| Response rate recalculation | done: `00127_response_rate.sql` and `jobs/src/tasks/trust.rs` (hourly). A response is an OWNER text in a POST chat within `response_window_hours` (24) of the first USER text, over `response_window_days` (90), published once `response_min_sample` (5) conversations exist. All three are rows of `moderation_settings`. The definition is mine and the owner can change the rows |
| Admin endpoints for `moderation_settings` | done: GET `/api/admin/moderation/settings`, PUT `/api/admin/moderation/settings/{key}`, `trust.manage`, audited |
| Flag labels in the locales | done: `moderationFlags` in `packages/i18n` en and fr |
| Admin endpoint to edit `moderation_settings` | backend |
| Locale entries for the new error codes | client slices |
| Compile and test run | owner |
