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
| Response rate recalculation job (needs a definition of a response from chat) | owner decision |
| Admin endpoint to edit `moderation_settings` | backend |
| Locale entries for the new error codes | client slices |
| Compile and test run | owner |
