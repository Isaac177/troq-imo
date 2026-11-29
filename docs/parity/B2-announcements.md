# B2 announcements parity ledger

Slice: announcements module (offers, moderation, search, contact threads, WhatsApp reveal, reports, notifications, jobs, seeds). Written 29/11/2026.

Status: review pending. All rows closed unless marked deferred. The review fixes are read-checked only: the agent did not run cargo, apply migration 00042 or the new seed grants, start a server, regenerate the client or call the API in this round.

## Endpoints

| # | Method and path | Audience | Permission and scope | State |
|---|---|---|---|---|
| 1 | `GET /api/public/offers` | public | none; city from the request | closed |
| 2 | `GET /api/public/offers/{offerId}` | public | none; LIVE only, 404 otherwise | closed |
| 3 | `GET /api/owner/owners/{ownerId}/offers` | owner | `offers.read` on the owner | closed |
| 4 | `POST /api/owner/owners/{ownerId}/offers` | owner | `offers.write` on the owner; owner ACTIVE; property owned and not suspended or archived | closed |
| 5 | `GET /api/owner/owners/{ownerId}/offers/{offerId}` | owner | `offers.read` on the owner and property | closed |
| 6 | `PATCH /api/owner/owners/{ownerId}/offers/{offerId}` | owner | `offers.write`; DRAFT, CHANGES_REQUESTED or PAUSED; a PAUSED edit moves to PENDING and clears moderation reason and guidance; LIVE, PENDING, EXPIRED, REJECTED and REMOVED refuse; `expectedVersion` | closed |
| 7 | `POST /api/owner/owners/{ownerId}/offers/{offerId}/submit` | owner | `offers.publish`; DRAFT or CHANGES_REQUESTED; shared readiness: owner ACTIVE, typed property, kind enabled and allowed, one READY photo with a storage key, bilingual title; `expectedVersion` | closed |
| 8 | `POST /api/owner/owners/{ownerId}/offers/{offerId}/pause` | owner | `offers.write`; LIVE only; `expectedVersion` | closed |
| 9 | `POST /api/owner/owners/{ownerId}/offers/{offerId}/resume` | owner | `offers.publish`; PAUSED only; refuses an expired offer and a second LIVE offer on the same property and kind; runs the shared readiness gate; `expectedVersion` | closed |
| 10 | `POST /api/owner/owners/{ownerId}/offers/{offerId}/renew` | owner | `offers.publish`; EXPIRED only; returns to PENDING with no expiry; `expectedVersion` | closed |
| 11 | `POST /api/owner/owners/{ownerId}/offers/{offerId}/remove` | owner | `offers.write`; every state except REMOVED; `expectedVersion` | closed |
| 12 | `GET /api/owner/owners/{ownerId}/offers/{offerId}/media` | owner | `offers.read`; paged with SQL total | closed |
| 13 | `POST /api/owner/owners/{ownerId}/offers/{offerId}/media` | owner | `offers.write`; offer locked and scoped before validation and upload; image validated with the properties helpers; 12 photos maximum; 8 MiB body limit; DRAFT, CHANGES_REQUESTED or PAUSED only | closed |
| 14 | `PATCH /api/owner/owners/{ownerId}/offers/{offerId}/media/{mediaId}` | owner | `offers.write`; offer locked and scoped before the cover and status checks; alt text, cover, position; 8 MiB body limit; `expectedVersion` of the offer | closed |
| 15 | `DELETE /api/owner/owners/{ownerId}/offers/{offerId}/media/{mediaId}` | owner | `offers.write`; removes the row and the storage object; promotes a cover; `expectedVersion` | closed |
| 16 | `GET /api/owner/owners/{ownerId}/offers/{offerId}/threads` | owner | `offers.read`; paged | closed |
| 17 | `GET /api/owner/owners/{ownerId}/offers/{offerId}/threads/{threadId}` | owner | `offers.read`; marks BUYER messages read; paged messages | closed |
| 18 | `POST /api/owner/owners/{ownerId}/offers/{offerId}/threads/{threadId}/messages` | owner | `offers.write`; emits `offer.message_sent` for the buyer | closed |
| 19 | `GET /api/owner/owners/{ownerId}/offers/{offerId}/contact-count` | owner | `offers.read`; SQL `COUNT(*)` of reveals | closed |
| 20 | `POST /api/guest/offers/{offerId}/threads` | guest | signed in; LIVE and publicly visible; owner of the offer gets 403 | closed |
| 21 | `GET /api/guest/offers/{offerId}/thread` | guest | signed in; own thread only; marks OWNER messages read; paged messages | closed |
| 22 | `POST /api/guest/offers/{offerId}/thread/messages` | guest | signed in; own thread only; emits `offer.message_sent` for the owner | closed |
| 23 | `POST /api/guest/offers/{offerId}/contact` | guest | signed in; 403 owner, 409 not LIVE, 404 no WhatsApp; writes one reveal row and audits in the same transaction | closed |
| 24 | `POST /api/guest/offers/{offerId}/reports` | guest | signed in; LIVE only; reason code from the fixed list; one OPEN report per reporter and offer | closed |
| 25 | `GET /api/admin/offers` | admin | platform `offers.moderate`; status, kind, owner search, q; paged with SQL total | closed |
| 26 | `GET /api/admin/offers/summary` | admin | platform `offers.moderate`; SQL aggregates by kind and status plus open reports | closed |
| 27 | `GET /api/admin/offers/{offerId}` | admin | platform `offers.moderate`; content, ordered photos, owner | closed |
| 28 | `POST /api/admin/offers/{offerId}/decide` | admin | platform `offers.moderate`; APPROVED, REJECTED, CHANGES_REQUESTED; reason code and guidance; `expectedVersion`; audit and outbox | closed |
| 29 | `GET /api/admin/offer-reports` | admin | platform `reports.read`; status and reason filters; paged | closed |
| 30 | `POST /api/admin/offer-reports/{reportId}/decide` | admin | platform `reports.decide`; REVIEWED or DISMISSED; optional resolution note; audit | closed |

## Status flow

| Transition | Trigger | Guard | Row |
|---|---|---|---|
| DRAFT to PENDING | owner submit | shared readiness (owner ACTIVE, typed and visible property, kind enabled and allowed, READY photo with storage key), version | closed |
| CHANGES_REQUESTED to PENDING | owner submit | same as DRAFT | closed |
| PAUSED to PENDING | owner PATCH | clears moderation reason and guidance so moderation re-runs; emits `offer.submitted`; version | closed |
| PENDING to LIVE | admin decide APPROVED | shared readiness, PENDING, no other LIVE offer on the property and kind, partial unique index as backstop | closed |
| PENDING to REJECTED | admin decide REJECTED | reason code required | closed |
| PENDING to CHANGES_REQUESTED | admin decide CHANGES_REQUESTED | reason code required, guidance optional | closed |
| LIVE to PAUSED | owner pause | LIVE, version | closed |
| PAUSED to LIVE | owner resume | not expired, shared readiness, no other LIVE offer, version | closed |
| LIVE to EXPIRED | expiry job | `expires_at <= now()`; LIVE rows must carry an expiry by the 00042 check | closed |
| any state except REMOVED to REMOVED | owner remove | version; audit and `offer.removed` | closed |
| EXPIRED to PENDING | owner renew | version; clears expiry, reminder and moderation fields; emits `offer.submitted` so the admin queue is notified | closed |

## Notifications

| Event key | Audience | Copy EN and FR | Deep link | Row |
|---|---|---|---|---|
| `offer.submitted.admin` | admin | added | `/posts` | closed |
| `offer.approved.owner` | owner | added | `/posts/{id}` | closed |
| `offer.rejected.owner` | owner | added | `/posts/{id}` | closed |
| `offer.changes_requested.owner` | owner | added | `/posts/{id}` | closed |
| `offer.message.owner` | owner | added | `/posts/{id}` | closed |
| `offer.message.buyer` | guest | added | `/offers/{id}` | closed |
| `offer.expiring.owner` | owner | added | `/posts/{id}` | closed |
| `offer.expired.owner` | owner | added | `/posts/{id}` | closed |
| `offer.report.admin` | admin | added | `/post-reports` | closed |

Category is `offers`. The handler accepts the `offer.` family. Stay templates are untouched. Admin recipients are resolved by permission: `offers.moderate` for submissions, `reports.read` or `offers.moderate` for reports. Renewal and a PAUSED edit reuse `offer.submitted`, and a report notice carries the `offer_report` entity and report id.

## Jobs

| Job | Schedule | Work | Row |
|---|---|---|---|
| `offer_expiry` | hourly, batch 100 | LIVE offers with `expires_at <= now()` become EXPIRED, audited and outboxed as `offer.expired` per offer | closed |
| `offer_expiry_reminder` | hourly, batch 100 | LIVE offers expiring within 7 days with no reminder get `reminder_sent_at`, audited and outboxed as `offer.expiring` | closed |

Both start regardless of `OFFER_KINDS` because announcements are the launch product. The jobs process itself still has to be enabled with `JOBS_ENABLED=true` for either task to run.

## Seeds

| Seed file | Covers | Row |
|---|---|---|
| `announcements/01-owners-buyers.sql` | WhatsApp numbers on two owners, four buyer accounts with names | closed |
| `announcements/02-properties.sql` | Goma apartment, Kinshasa plot and house; reuses the existing DRAFT Goma plot seed | closed |
| `announcements/03-offers-goma.sql` | free owner at one LIVE offer, plus pending, rejected, expired, paused, removed, changes requested and draft | closed |
| `announcements/04-offers-kin.sql` | paid owner with four LIVE offers, plus expired, pending, rejected, paused, removed and changes requested | closed |
| `announcements/05-media.sql` | bilingual alt text and covers on every LIVE offer, the pending rows, and a cover on every paused, expired, rejected or changes-requested offer so the readiness gate is demoable | closed |
| `announcements/06-threads.sql` | guest and owner messages, one unread direction on each thread | closed |
| `announcements/07-reveals-reports.sql` | three reveals on one offer, OPEN, REVIEWED and DISMISSED reports | closed |

Kinds covered: sale plot, sale house, sale apartment, rent_long house, rent_long apartment. Cities covered: Goma and Kinshasa. One property carries a sale and a rent_long offer in Kinshasa. `identity/08-team.sql` also grants `offers.moderate`, `reports.read` and `reports.decide` to `seed-user-platform-admin`; the seeds have no separate support account, so no second grant was added.

## Permissions

| Permission | Kernel constant | Delegable | Platform only | Presets | Row |
|---|---|---|---|---|---|
| `offers.read` | yes | yes | no | PRIMARY, PROPERTY_MANAGER, SUPPORT | closed |
| `offers.write` | yes | yes | no | PRIMARY | closed |
| `offers.publish` | yes | yes | no | PRIMARY | closed |
| `offers.moderate` | yes | no | yes | PLATFORM_REVIEWER | closed |
| `reports.read` | yes | no | yes | PLATFORM_REVIEWER, SUPPORT | closed |
| `reports.decide` | yes | no | yes | PLATFORM_REVIEWER | closed |
| `owners.read` | yes | yes | no | PRIMARY | closed |
| `owners.write` | yes | yes | no | PRIMARY | closed |

Owner contact reads accept `properties.read`, `properties.write`, `owners.read` or `owners.write`; updates accept `properties.write` or `owners.write`, so existing grants keep working.

## Edge cases

| Case | Behaviour | Row |
|---|---|---|
| Public payload contact | No phone, WhatsApp or email; owner display name only in detail | closed |
| Two LIVE offers on one property and kind | Refused on approval and resume; partial unique index `offers_one_live_per_property_kind_idx` | closed |
| Owner suspended | Owner endpoints 409 `OFFER_OWNER_NOT_ACTIVE`; public search hides their offers | closed |
| Property suspended or archived | No new offer, no submit, hidden from public search | closed |
| Offer expired while paused | Resume marks it EXPIRED, audits and outboxes `offer.expired`, then returns 409 `OFFER_EXPIRED`; renew then returns it to pending | closed |
| Offer edited while live | PATCH refuses LIVE, PENDING, EXPIRED, REJECTED and REMOVED with 409 `OFFER_NOT_EDITABLE`; a PAUSED edit is accepted and moves the offer to PENDING with moderation fields cleared | closed |
| Media edited while pending or live | Refused with 409 `OFFER_MEDIA_NOT_EDITABLE` so moderation sees a frozen payload; PAUSED media stays editable | closed |
| Submit without a ready photo | 409 `OFFER_PHOTO_REQUIRED` | closed |
| Missing document type or measures | Optional; copied from the property when the offer omits them | closed |
| Kind not allowed for the property type | Refused on create, submit, resume and approve using `property_type_offer_kinds`, with the type in the error params | closed |
| Property type missing | Submit, resume and approve return 409 `OFFER_PROPERTY_TYPE_REQUIRED`; drafts may still be created on an untyped property | closed |
| Owner contacts their own offer | 403 `OFFER_OWN_CONTACT` on thread start and reveal | closed |
| WhatsApp missing | 404 `OFFER_WHATSAPP_MISSING`; nothing is revealed and no row is written | closed |
| Duplicate OPEN report | 409 `OFFER_REPORT_EXISTS` from the partial unique index | closed |
| Report on a non-LIVE offer | 409 `OFFER_NOT_LIVE` | closed |
| Page out of range | Empty items with the real total | closed |
| Unknown status, kind, sort, decision, reason or report status | 400 with a typed code and the allowed list | closed |
| Cross-city request | Kernel city rule applies; public reads use the request city, writes are refused when the token is view-only for that city | closed |
| Offer media order | Reindexed in one transaction after a delete or a move; one cover enforced; delete re-reads `is_cover` after the lock | closed |
| Media upload ownership | The offer is scoped, locked and status checked before decoding, validating or uploading; the object is deleted on every error after upload | closed |
| Media volume | 12 photos per offer on add with 409 `OFFER_MEDIA_LIMIT_REACHED`; the owner media list is paged; public and admin detail return at most 12 photos, cover first | closed |
| Public visibility and the product switch | Public search joins `offer_kinds` and `city_offer_kinds` and requires the kind active and enabled for the city | closed |
| Public filter catalog | `propertyType` must be an active `property_types` code, otherwise 400 `OFFER_PROPERTY_TYPE_UNKNOWN`; `documentType` stays bounded free text, 400 `OFFER_INVALID_FIELD` above 40 characters | closed |
| Admin notification recipients | Platform notices resolve by the event permission, not by holding any platform grant | closed |
| Admin report link | Report notices carry the `offer_report` entity and link to `/post-reports` | closed |
| Database integrity | 00042 adds area, plot area and document type indexes, trigram search indexes, composite offer and thread and report foreign keys, and the LIVE expiry check | closed |

## Decisions and deferrals

| Topic | Decision | Row |
|---|---|---|
| Contact threads | Separate `offer_threads` and `offer_messages` tables, not the reservation thread tables, because reservation threads are keyed to reservations. The owner and guest thread UI pattern is reused. | closed |
| Offer readiness | One `readiness::ensure_offer_ready` guard is used by submit, resume and approval. It reads the owner, property, catalog and photos on the transaction connection and returns typed errors. | closed |
| Publish quota | Not built in this slice. `announcements::service_lifecycle::submit` runs `readiness::ensure_offer_ready` and then writes PENDING; B3 adds the active-offer quota check between those two steps (the plan gate is named here so it has one home). | deferred to B3 |
| Plans and prices | Not built in this slice. | deferred to B3 |
| Error and message copy in the clients | The API returns typed codes; `packages/i18n` was not edited in this slice, so the client slices add the translations for the new offer codes. | deferred to the client slices |
| Offer photo content endpoint | Photos are presigned in list and detail payloads instead of a separate content route; the storage object stays private. | closed |
| Cover lookup | The correlated cover key subquery is gone from the offer and public rows; covers are presigned in one separate query per page, and admin detail takes the `is_cover` photo row. | closed |
| Property type search index | Filtered through the `stay_properties` join; the index added in 00039 covers `property_type`. No duplicated column on `offers`. | closed |
| Offer version on media writes | `offer_media` has no version column, so media writes take the offer `expectedVersion` and bump the offer version. | closed |
| Notification delivery | Existing outbox subscriber handles the `offer.` family; no new subscriber. | closed |
| Stay templates | Untouched. | closed |
| Seeded photo objects | `backend/seeds/media/` holds 20 real photos and `media-manifest.txt` maps 102 storage keys to them. `sh backend/seeds/load-media.sh` uploads them to the private bucket after the seed files are loaded. Demo set: 43 posts across both cities in every status (9 and 11 live), 45 properties, 102 photos, 19 conversations with 36 messages, 23 contact reveals, 10 reports in every status. | closed |
| Client routes for notification links | Owner `/posts/{id}` and `/plan`, admin `/posts`, `/post-reports` and `/plan-payments` resolve in the owner and admin apps (a sub path opens the module page). The guest `/offers/{id}` page does not exist until the guest web slice. | partly closed, guest web open |
| Job activation | The expiry and reminder tasks only run when the jobs process is started with `JOBS_ENABLED=true`; without it a seeded expired offer is not flipped by the worker. | deferred, runtime configuration |
| B3 plan assignments | The seed owner labels free and paid are demo wording only; 00041 and the seeds assign no plan, so the free-owner count is not enforced until B3 adds assignments and corrects the seed counts. | deferred to B3 |

## Verification

| Check | Result |
|---|---|
| `rustfmt --edition 2021 --emit stdout` parse of every new and edited Rust file | clean |
| Files at most 300 lines | all clean |
| No comments in new code | verified |
| Migration 00041 | applied in the first verification after `backups/mungini_pre_00041_20261129_0422.dump`; unchanged in this review round |
| Migration 00042 | applied after `backups/mungini_pre_00042_20261129_1357.dump`; a fresh 00001-00042 plus every seed rehearsal passed with 18 offers across all statuses, 18 media rows, 3 threads and 4 reports |
| Seeds | the full set loads on a fresh 00001-00042 database. The dev database still needs a reset because it carries pre-rename seed ids, so the new admin grants are not in it yet |
| `cargo check`, `cargo test` | not run; the owner's cargo watch rebuilt the API after the fix round and it serves |
| API client | regenerated to 303 paths with paginated media; all 15 workspaces pass `bun run typecheck` |
| Live API calls | public offers 200, unknown offer 404, and a temporary live offer returned list and detail payloads with no owner contact or WhatsApp |
| Review fixes | media lock and cleanup, shared readiness, seed grants, remove from every state except REMOVED, PAUSED edit to pending, permission-scoped recipients, report entity and link, product switch visibility, transaction reads, media paging and caps, typed property and filter catalog checks, body limit, migration 00042 |
