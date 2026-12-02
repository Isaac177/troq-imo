# Parity ledger S1, taxonomy and attribute definitions

Source: `MUNGINI_CATEGORIES_REFACTOR.md` sections 4 to 9 and 26 to 28. Not a Stay port. Target code: `backend/crates/domain/src/catalog`, kernel permission additions, migrations `00083` to `00091`, seeds `backend/seeds/catalog`. All Rust is read-checked only (cargo not run), SQL is generated and not applied. Status values: done, open.

| Capability | System or demo data | Mungini location | Status |
|---|---|---|---|
| Taxonomy tables categories, category_cities, category_translations, category_rules, category_rule_translations with closed vocabulary CHECK lists | system, migration 00083 | `00083_catalog_taxonomy.sql` | done |
| Nullable rule columns on non-root rows mean inherit, root rows must carry every rule | system | `categories` CHECK, `schema/chain.rs effective_rules` | done |
| Attribute, option and mount tables with partial unique indexes | system, migration 00084 | `00084_catalog_attributes.sql` | done |
| Revision counter bumped by statement triggers on all catalog tables | system, migration 00085 | `catalog_state`, `catalog_bump_revision` | done |
| CATEGORY scope accepted by identity grants and member overrides | system, migration 00085 | scope CHECK rewrite | done |
| Launch taxonomy, 14 roots, 5 non-launch roots hidden, EN and FR names and icons | system, migration 00086 | `00086_catalog_system_categories.sql` | done |
| Rules per section 8 stored as root values and sparse overrides | system, migration 00086 | `categories` rule columns | done |
| category_cities enabled for GOMA and KIN for active categories only | system, migration 00086 | `category_cities` insert | done |
| Option sets including amenities migrated from property_amenities | system, migration 00087 | `00087_catalog_system_option_sets.sql` | done |
| Vehicle makes and models by vehicle type | system, migration 00088 | `00088_catalog_system_vehicle_options.sql` | done |
| Attribute groups and definitions of sections 7.1 to 7.12 with EN and FR labels | system, migration 00089 | `00089_catalog_system_attributes.sql` | done |
| Mounts per category with required, card, filter and override columns | system, migration 00090 | `00090_catalog_system_mounts.sql` | done |
| Moderation rules per category, banned words EN and FR, prohibited items | system, migration 00091 | `00091_catalog_system_rules.sql` | done |
| Prohibited item lists reviewed by the owner (decision D-C8) | system | migration 00091 | open |
| Permission constants categories.read, categories.write, attributes.write, options.write, moderation.category, promotions.write | system | `kernel/src/permissions/names.rs` | done |
| Scope::Category, Grant::covers_category, Access::require_category, Actor::require_category | system | `kernel/src/permissions/{grants,access}.rs`, `auth/actor.rs` | done |
| Presets CATEGORY_MODERATOR, CATALOG_MANAGER, TRUST_SAFETY_LEAD | system | `domain/src/identity/presets.rs` | done |
| Session view and directory read and write the CATEGORY scope | system | `identity/session_view.rs`, `identity/directory.rs` | done |
| Demo staff grants including a category scoped moderator | demo, `seeds/catalog/01-staff-grants.sql` | `seed-grant-*` rows | done |
| Public category tree for the request city, localized, with listing counts | system | `GET /api/public/categories` | done |
| Listing counts per category | system | `categories/counts.rs`, returns zero until `listings.category_id` exists | open |
| Public effective schema with groups, attributes, inlined option sets under 200 options | system | `GET /api/public/categories/{categoryId}/schema` | done |
| Public paged option endpoint with parent, search and language | system | `GET /api/public/option-sets/{key}/options` | done |
| Mount resolution, deepest wins, groups before attributes, exclusion, overrides, 3 card cap, filter re-rank | system | `schema/resolve.rs` | done |
| load_effective with revision keyed TTL cache and city availability check | system | `schema/load.rs`, `schema/cache.rs` | done |
| Pure attribute validation with typed violations carrying key and kind | system | `validation/` | done |
| Listing type, price model, price period, photo count and seller type check | system | `rules/check.rs check_listing` | done |
| Price shape check per price model | system | `rules/check.rs check_price` | done |
| Effective moderation rules per category with deeper override and ALLOW cancel | system | `rules/resolve.rs`, `effective_rules_for` | done |
| Admin category list, detail, create, update with expectedVersion, retire | system | `/api/admin/categories` | done |
| Admin sibling reorder | system | `PUT /api/admin/categories/reorder` | done |
| Admin enable per city | system | `PUT /api/admin/categories/{id}/cities` | done |
| Rule consistency across the subtree checked on every write | system | `categories/consistency.rs` | done |
| Moving a category to another parent, slug change | system | none in v1 | open |
| Admin attribute definition list, detail, create, update, retire with key and type immutable | system | `/api/admin/attributes` | done |
| Admin attribute group list, create, update, retire | system | `/api/admin/attribute-groups` | done |
| Admin category mounts list, create, update, delete with override validation | system | `/api/admin/categories/{id}/attributes`, `/api/admin/category-attributes/{id}` | done |
| Admin option sets and options CRUD | system | `/api/admin/option-sets`, `/api/admin/options` | done |
| Bulk option import from client parsed rows, parents first, one transaction | system | `POST /api/admin/option-sets/{key}/options/import` | done |
| Admin category rule CRUD | system | `/api/admin/categories/{id}/rules`, `/api/admin/category-rules/{id}` | done |
| Audit record on every admin write | system | `kernel::audit::record` | done |
| Unit tests next to the code | system | `#[cfg(test)]` in each module | done, not run |
| Compile check and migration rehearsal | system | owner cargo watch, lead rehearsal | open |
