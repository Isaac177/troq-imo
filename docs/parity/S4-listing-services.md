# S4 listing services parity

Slice S4 moves the owner side and the moderation side of listings onto the generic category and attribute core. No real estate column is written any more. Everything here was written and read-checked only: cargo was not run.

Status key: done means written and read-checked, open means not done or waiting on another slice.

## Endpoints

| Legacy | New | Permission | Status |
|---|---|---|---|
| GET `/api/public/offers` | GET `/api/public/listings` | public | done, simple filters on new columns, S5 replaces the SQL |
| GET `/api/public/offers/{offerId}` | GET `/api/public/listings/{listingId}?lang=` | public | done, new detail shape |
| GET `/api/public/offers/facets` | GET `/api/public/listings/facets` | public | route moved, handler is S5 |
| GET `/api/public/offers/suggest` | GET `/api/public/listings/suggest` | public | route moved, handler is S5 |
| POST `/api/public/offers/{offerId}/engagement` | POST `/api/public/listings/{listingId}/engagement` | public | route moved, handler is S7 |
| POST `/api/guest/offers/{offerId}/threads`, GET `thread`, POST `thread/messages`, POST `contact`, POST `reports` | same under `/api/guest/listings/{listingId}/...` | signed in | done, path only |
| GET, POST `/api/owner/owners/{ownerId}/offers` | `/api/owner/owners/{ownerId}/listings` | `offers.read`, `offers.write` | done, new payload |
| GET `/api/owner/offers/{offerId}` | `/api/owner/listings/{listingId}` | `offers.read` | done |
| GET, PATCH `/api/owner/owners/{ownerId}/offers/{offerId}` | `.../listings/{listingId}` | `offers.read`, `offers.write` | done, new payload |
| GET `.../offers/{offerId}/readiness` | `.../listings/{listingId}/readiness` | `offers.read` | done, `missing` carries attribute keys |
| GET `.../offers/kind-availability` | `.../listings/kind-availability` | `offers.read` | done, unchanged logic |
| POST `.../offers/{offerId}/submit,pause,resume,renew,remove` | `.../listings/{listingId}/...` | `offers.publish`, `offers.write` | done |
| `.../offers/{offerId}/media...` | `.../listings/{listingId}/media...` | `offers.write` | done, path only |
| `.../offers/{offerId}/revisions...` | `.../listings/{listingId}/revisions...` | `offers.read`, `offers.write` | done, generic payload |
| `.../offers/{offerId}/threads...`, `contact-count` | `.../listings/{listingId}/...` | `offers.read` | done, path only |
| GET `/api/owner/post-drafts` | unchanged | `offers.read` | done |
| GET `/api/admin/offers`, `summary` | `/api/admin/listings`, `summary` | `offers.moderate` or `moderation.category` | done, category filter and scope |
| GET `/api/admin/offers/{offerId}` | `/api/admin/listings/{listingId}` | `offers.moderate` or `moderation.category` on the listing category | done |
| POST `.../offers/{offerId}/decide`, `bulk-decision` | `.../listings/{listingId}/decide`, `bulk-decision` | same | done, scope checked per listing |
| GET, POST `.../offers/{offerId}/revisions/{revisionId}`, `decide` | `.../listings/{listingId}/revisions/{revisionId}`, `decide` | same | done |
| GET `/api/admin/offer-reports` | `/api/admin/listing-reports` | `reports.read`, or `moderation.category` | done, `categoryId` filter and scope |
| POST `.../offer-reports/{reportId}/decide` | `.../listing-reports/{reportId}/decide` | `reports.decide`, or `moderation.category` | done, scope checked on the reported listing |

Operation ids, outbox event names and template codes are unchanged.

## Validation order on create and update

| Step | Rule | Status |
|---|---|---|
| 1 | Category exists, is an ACTIVE leaf and is enabled in the city (`load_effective`, `ensure_leaf`) | done |
| 2 | Listing type, price model and period against the category rules (`check_listing`) | done |
| 3 | Price shape (`check_price`) | done |
| 4 | Attributes against the schema (`validate_attributes`), partial on drafts, strict on publish | done |
| 5 | Region belongs to the city (`resolve_region`) | done |
| 6 | Source locale and source text, required at publish | done |
| 7 | Seller type derived from `owners.kind`, never sent by the client | done |
| 8 | Property link: owner match, not suspended or archived, exclusivity per property and listing type | done |

## Persistence

| Item | Status |
|---|---|
| Generic columns on `listings` and `listing_revisions` only | done |
| `listing_translations` and `listing_revision_translations` written in the same transaction | done |
| Compatibility mirror `title_en`, `title_fr`, `description_en`, `description_fr` filled from translations, falling back to the source text | done |
| `listing_attribute_index` replaced in the same transaction on every write and status change | done |
| Live edit: revision carries the same generic fields, applied on approval in one transaction (content, translations, index, media) | done |
| Migration 00099: attributes `distance_to_main_road_m` and `minimum_lease_months` | done |
| Migration 00100 | not needed |

## Lifecycle

| Rule | Status |
|---|---|
| Expiry from the category rule `expiry_days` at approval (also covers renew, which goes back through PENDING) | done |
| Exclusivity on SELL, RENT_LONG and RENT_SHORT per property through `exclusivity_kind` and `kind_sql` | done |
| Quota counts `listings` | done, unchanged |
| Reminder job 7 days before expiry | done, unchanged |
| Expiry job syncs the attribute index | done |

## Notifications and jobs

| Item | Status |
|---|---|
| `offer.submitted`, `offer.updated`, `offer.approved`, `offer.rejected`, `offer.changes_requested`, `offer.paused`, `offer.resumed`, `offer.expired`, `offer.expiring`, `offer.removed`, `offer.revision_*` | done, names and payload keys unchanged, titles from the mirror |
| `expire_offers`, `remind_expiring` | done |

## Cross-crate

| Crate | Change | Status |
|---|---|---|
| agent | `legacy_create`, `legacy_update`, `legacy_view` adapter in `announcements::legacy_input`; `write.rs`, `service.rs`, `field_assist.rs`, `tools/read.rs`, `tools/inherited.rs` use it | done |
| devices | `offer_kind` read through `COALESCE(offer_kind, listing_type, '')` | done |
| properties analytics | ranking query reads the same coalesced value | done |
| notifications, jobs, guests, chat, plans | no code change needed | done |

## Open

| Item | Owner |
|---|---|
| Facet, suggest and search SQL on the new columns | S5 |
| Engagement handler path annotation `/api/public/listings/{listingId}/engagement` | S7 |
| Legacy public item and detail types in `public_view.rs` still compiled for S5 | S5 |
| Agent still speaks the legacy sale and long rent vocabulary | later slice |
| Compile and test run | owner (`cargo watch`) |
