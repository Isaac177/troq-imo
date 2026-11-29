# Parity ledger B1, offer kinds and property types

Source: new catalog defined by `MUNGINI_ANNOUNCEMENTS_PLAN.md` sections 3 and 13a, not a Stay port. System catalog rows live in migrations `00039_offer_catalog.sql` and `00040_offer_catalog_system.sql`; demo rows live in `backend/seeds/offer-catalog` and `backend/seeds/properties`. Target code: `kernel/src/product.rs`, `domain/src/properties/{offer_kinds,property_types}` and the property, revision and listing paths. Status values: done, dropped by decision D#, open. The agent changes are read-checked only; the lead's applied, rehearsal and generated state is recorded at the end.

Accepted lead decision flagged to the owner: the two small system catalogs store `name_en` and `name_fr` inline, following decision D13 for ported Stay entities, instead of per-locale content tables. A later migration can move them to locale content tables. This is a deliberate deviation from the default for new entities.

| Capability | System or demo data | Mungini location | Status |
|---|---|---|---|
| System offer kinds sale, rent_long, rent_nightly | system, migration 00039 | `offer_kinds` insert | done |
| Offer kind table with lowercase code, bilingual names, icon, sort and active flag | system, migration 00039 | `offer_kinds`, `domain/src/properties/offer_kinds` | done |
| Public paginated offer kind list filtered by process kinds, city enablement and active rows | system | `GET /api/public/offer-kinds`, `offer_kinds/queries.rs catalog` | done |
| Admin paginated offer kind list with search and status filter, status validated | system | `GET /api/admin/offer-kinds`, `offer_kinds/queries.rs list` | done |
| Admin offer kind create and update | system | `POST /api/admin/offer-kinds`, `PATCH /api/admin/offer-kinds/{code}` | done |
| Offer kind cannot be deactivated while a property type link or city row references it | system | `offer_kinds/service.rs update`, `OFFER_KIND_IN_USE` | done |
| System property types PLOT, HOUSE, APARTMENT, ROOM, STUDIO, VILLA, GUEST_HOUSE with fields and links | system, migration 00040 | `property_types`, `property_type_offer_kinds` inserts | done |
| Required type fields, PLOT requires plotArea | system, migration 00040 | `required_fields` column, `field_rules.rs` | done |
| Field whitelist in SQL and Rust | system, migration 00039 and 00040 | table checks, `property_types/validation.rs FIELDS` | done |
| Per city offer kind enablement, sale and rent_long enabled, rent_nightly disabled | system, migration 00040 | `city_offer_kinds` insert | done |
| Public paginated property types filtered by process and city enabled kinds, offer kind filter and active links | system | `GET /api/public/property-types`, `property_types/queries.rs catalog` | done |
| Public property type DTO without property count, active flag and updated time | system | `PropertyTypePublicView` | done |
| Admin paginated property type list with search, status and offer kind filters, status validated | system | `GET /api/admin/property-types`, `property_types/queries.rs list` | done |
| Admin property type create and update with fields, required fields and offer kind validation | system | `POST /api/admin/property-types`, `PATCH /api/admin/property-types/{code}` | done |
| Property type deactivation blocked while a non-archived property uses it, row locked first | system | `property_types/writes.rs update`, `PROPERTY_TYPE_IN_USE` | done |
| Field removal blocked while a non-archived property of that type has the column set | system | `property_types/writes.rs update`, `PROPERTY_TYPE_FIELD_IN_USE` | done |
| Demo inactive offer kind and inactive property type for status filters | demo, `seeds/offer-catalog/01-property-types.sql` | `seed_open_house`, `SEED_DUPLEX` | done |
| Demo ROOM, STUDIO and VILLA properties in GOMA and KIN | demo, `seeds/properties/02c-demo-type-properties.sql` | six DRAFT properties | done |
| Property accepts and returns type and optional type specific fields | system, migration 00039 columns | `property/{types,queries,validation,service}.rs` | done |
| Type fields validated by type on create, revision writes and approval | system | `ensure_declared`, `listings/review.rs decide` | done |
| Type fields kept in the revision snapshot with serde defaults | system | `revisions/content.rs` | done |
| Legacy snapshots backfilled and seed snapshots carry the new keys | system, migration 00040 and `seeds/properties/03-revisions.sql` | snapshot merge and seed object | done |
| Type fields written back when a revision is applied | system | `listings/apply.rs apply_content` | done |
| Admin changed-field count includes the seven new fields | system | `listings/admin_queue.rs CHANGED_FIELDS_SQL` | done |
| Kernel product switch from OFFER_KINDS with default sale and rent_long | system | `kernel/src/product.rs`, `Config.product` | done |
| Stay only routes and documents removed when rent_nightly is off | system | `api/src/registry.rs` gates guests, reviews, pricing, inventory, reservations, billing and admin | done |
| Shared property module stays registered because it serves the offer kind and property type catalogs | system | `properties` stays mounted; property moderation, accommodation category and template routes are shared catalog infrastructure that the client module flag hides | done |
| Public product payload of kinds, public types, stay flag and module flags | system | `GET /api/public/product`, `api/src/product.rs` | done |
| Stay hold expiry and guest retention jobs not started when rent_nightly is off | system | `jobs/src/tasks/mod.rs` | done |
| Admin catalog writes guarded by properties.moderate | system | `offer_kinds/service.rs`, `property_types/service.rs` | done |

Client module filtering is not part of B1. The `modules` object in the product payload is produced here and consumed by the F1 and F2 briefs, which own registry filtering and screen removal. B3 owns plan and credit routes; the billing and admin modules are gated as whole modules for now and are remounted when nightly work resumes.

Open rows: none.

Applied state: migrations 00039 and 00040 are applied. A fresh 00001-00040 plus all seeds rehearsal passed, and the client was regenerated and verified. The product-switch contract test is written but still not run. The test uses the real gated paths (`/api/owner/reservations`, `/api/owner/calendar`, `/api/owner/properties/{propertyId}/rate-plans`, `/api/guest/reservations`, `/api/admin/reservations`, `/api/admin/guests`, `/api/owner/dashboard`, `/api/owner/analytics/summary`, `/api/owner/commission-settlements`) because `/api/owner/rates` and `/api/guest/stays` do not exist in this tree.

Demo data state: the demo typed property rows are proven by the fresh 00001-00040 plus seed rehearsal only. The current dev database still carries pre-rename `seed-host-*` owner ids, so `properties/02b-property-types.sql` and `properties/02c-demo-type-properties.sql` cannot load there. The dev database needs a reset and a seed reload before it shows the demo typed rows or the demo inactive catalog rows.
