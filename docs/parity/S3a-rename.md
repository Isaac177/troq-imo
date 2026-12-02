# S3a: offers to listings rename (migration 00081)

Slice S3a of the categories refactor. Scope: database object names only. No behaviour change, no API path change, no JSON field change, no Rust type, route, outbox event or permission rename. Checked by reading only. Nothing was compiled or run.

## Rename list

Tables:

| Old | New |
|---|---|
| `offers` | `listings` |
| `offer_media` | `listing_media` |
| `offer_threads` | `listing_threads` |
| `offer_messages` | `listing_messages` |
| `offer_contact_reveals` | `listing_contact_reveals` |
| `offer_reports` | `listing_reports` |
| `offer_revisions` | `listing_revisions` |
| `offer_revision_media` | `listing_revision_media` |
| `offer_engagement` | `listing_engagement` |

Kept unchanged: `offer_search` (S5), `offer_kinds`, `property_type_offer_kinds`, `city_offer_kinds` (S12), column `offer_kind` on `listings` and `listing_revisions` (S3b), column `plans.active_offer_limit` (S8), numbering scopes `POST` and `POST_REVISION`, text values `OFFER` (chat subject type), `offer` and `offer_media` (agent record types, audit resource type).

Columns `offer_id` to `listing_id`: `listing_media`, `listing_threads`, `listing_contact_reveals`, `listing_reports`, `listing_revisions`, `listing_engagement`, `offer_search`, `device_favorites`, `device_views`, `agent_tasks`.

Named indexes and constraints:

| Old | New |
|---|---|
| `offers_price_period_check` | `listings_price_period_check` |
| `offers_removed_at_check` | `listings_removed_at_check` |
| `offers_paused_at_check` | `listings_paused_at_check` |
| `offers_live_requires_expiry_check` | `listings_live_requires_expiry_check` |
| `offers_price_on_request_check` | `listings_price_on_request_check` |
| `offers_coordinates_pair_check` | `listings_coordinates_pair_check` |
| `offers_amenities_array_check` | `listings_amenities_array_check` |
| `offers_one_live_per_property_kind_idx` | `listings_one_live_per_property_kind_idx` |
| `offers_public_kind_idx`, `offers_public_price_idx`, `offers_public_bedrooms_idx`, `offers_public_area_idx`, `offers_public_plot_area_idx`, `offers_public_document_type_idx` | same names with `listings_` prefix |
| `offers_owner_status_idx`, `offers_property_idx`, `offers_expiry_idx`, `offers_reminder_idx`, `offers_property_status_idx`, `offers_price_on_request_idx`, `offers_standalone_type_idx` | same names with `listings_` prefix |
| `offers_title_en_trgm_idx`, `offers_title_fr_trgm_idx`, `offers_description_en_trgm_idx`, `offers_description_fr_trgm_idx` | same names with `listings_` prefix |
| `offers_id_owner_city_uidx`, `offers_id_city_uidx`, `offers_record_number_key` | same names with `listings_` prefix |
| `offers_live_amenities_idx`, `offers_live_published_idx`, `offers_live_neighborhood_idx` | same names with `listings_` prefix |
| `offer_media_one_cover_idx`, `offer_media_offer_idx`, `offer_media_storage_key_idx` | `listing_media_one_cover_idx`, `listing_media_listing_idx`, `listing_media_storage_key_idx` |
| `offer_threads_owner_idx`, `offer_threads_buyer_idx`, `offer_threads_offer_created_idx`, `offer_threads_offer_owner_city_fkey` | `listing_threads_owner_idx`, `listing_threads_buyer_idx`, `listing_threads_listing_created_idx`, `listing_threads_listing_owner_city_fkey` |
| `offer_messages_thread_idx` | `listing_messages_thread_idx` |
| `offer_contact_reveals_offer_idx`, `offer_contact_reveals_offer_user_idx`, `offer_contact_reveals_offer_time_idx` | `listing_contact_reveals_listing_idx`, `listing_contact_reveals_listing_user_idx`, `listing_contact_reveals_listing_time_idx` |
| `offer_reports_one_open_idx`, `offer_reports_status_idx`, `offer_reports_offer_idx`, `offer_reports_offer_city_fkey` | `listing_reports_one_open_idx`, `listing_reports_status_idx`, `listing_reports_listing_idx`, `listing_reports_listing_city_fkey` |
| `offer_revisions_price_check`, `offer_revisions_coordinates_pair_check`, `offer_revisions_amenities_array_check` | `listing_revisions_...` |
| `offer_revisions_one_pending_idx`, `offer_revisions_offer_idx`, `offer_revisions_city_status_idx`, `offer_revisions_record_number_key` | `listing_revisions_one_pending_idx`, `listing_revisions_listing_idx`, `listing_revisions_city_status_idx`, `listing_revisions_record_number_key` |
| `offer_revision_media_one_cover_idx`, `offer_revision_media_revision_idx` | `listing_revision_media_one_cover_idx`, `listing_revision_media_revision_idx` |
| `offer_engagement_offer_time_idx`, `offer_engagement_offer_type_time_idx`, `offer_engagement_offer_visitor_idx` | `listing_engagement_listing_time_idx`, `listing_engagement_listing_type_time_idx`, `listing_engagement_listing_visitor_idx` |
| `device_favorites_offer_idx`, `device_views_offer_idx` | `device_favorites_listing_idx`, `device_views_listing_idx` |

Auto named objects (primary keys, unique keys, foreign keys and column checks such as `offers_pkey`, `offers_owner_id_fkey`, `offers_offer_kind_fkey`, `offer_media_offer_id_fkey`, `offer_media_offer_id_position_key`, `offer_search_offer_id_fkey`, `device_favorites_offer_id_fkey`) are renamed by the same rule inside the migration, which reads `pg_constraint` and `pg_indexes` for the renamed tables. The rule: prefix `offers` becomes `listings`, prefix `offer_<table>` becomes `listing_<table>`, `offer_id` becomes `listing_id`, `_offer_` not followed by `kind` becomes `_listing_`. `offer_search_pkey` and the indexes `offer_search_vec_idx`, `offer_search_terms_idx` keep their names.

Triggers:

| Old | New |
|---|---|
| `offers_record_number` | `listings_record_number` |
| `offer_revisions_record_number` | `listing_revisions_record_number` |
| `offers_search_refresh` | `listings_search_refresh` |
| `offer_threads_chat_mirror` | `listing_threads_chat_mirror` |
| `offer_messages_chat_mirror` | `listing_messages_chat_mirror` |

`stay_properties_search_refresh` keeps its name.

Functions:

| Old | New | Body |
|---|---|---|
| `chat_mirror_offer_thread()` | `chat_mirror_listing_thread()` | replaced, reads `NEW.listing_id` |
| `chat_mirror_offer_message()` | `chat_mirror_listing_message()` | replaced, joins `listing_threads`, uses `t.listing_id` |
| `refresh_offer_search(text)` | same name | replaced, reads `listings`, writes `offer_search.listing_id` |
| `offer_search_after_property()` | same name | replaced, reads `listings` |
| `offer_search_after_offer()`, `offer_search_token`, `offer_search_query`, `offer_search_score` | same names | no body change needed |
| `assign_record_number()` | same name | no change, scope keys stay `POST` and `POST_REVISION` |

Views: none exist in migrations 00001 to 00079, so no view is dropped or recreated.

Sequences: none are attached to the renamed tables (all ids are text).

## Reference checklist

Every place that names a renamed table or column, ticked after reading the final text.

| Table | Rust | Seeds and scripts | SQL functions and triggers |
|---|---|---|---|
| `listings` | [x] announcements: engagement/queries, jobs, kind_conflict, query_admin, query_drafts, query_media, query_owner, query_public, query_report, query_thread, readiness_db_tests, revisions/decision, seller_query, service_admin, service_create, service_lifecycle, service_update, standalone_queries. chat/queries. devices/queries. plans: db_tests, query. properties: activity/queries, analytics/queries | [x] analytics/01, announcements/03, 04, 10, 11, 17, 18, 19, scripts/backfill-post-inherit.sql | [x] refresh_offer_search, offer_search_after_property, trigger rename |
| `listing_media` | [x] media_attach, media_sources, query_admin, query_media, query_owner, query_public, readiness_db_tests, revisions/decision, revisions/queries, properties/analytics/queries, properties/media/queries | [x] announcements/05, 13, 14, 17, 18, 19 | [x] none |
| `listing_threads` | [x] query_thread, properties/analytics/queries | [x] announcements/06, 15 | [x] chat_mirror_listing_thread, chat_mirror_listing_message, trigger rename |
| `listing_messages` | [x] query_thread | [x] announcements/06, 15 | [x] trigger rename |
| `listing_contact_reveals` | [x] query_owner, query_thread, properties/analytics/queries | [x] announcements/07, 16 | [x] none |
| `listing_reports` | [x] query_admin, query_report, sql.rs index name | [x] announcements/07, 16 | [x] none |
| `listing_revisions` | [x] query_admin, query_owner, revisions/queries | [x] announcements/18 | [x] trigger rename |
| `listing_revision_media` | [x] revisions/decision, media_queries, media_service, queries | [x] announcements/18 | [x] none |
| `listing_engagement` | [x] engagement/queries, properties/analytics/queries | [x] analytics/01 | [x] none |

Column `offer_id` to `listing_id`, by table:

| Table | Rust and seeds | Notes |
|---|---|---|
| `listing_media`, `listing_threads`, `listing_contact_reveals`, `listing_reports`, `listing_revisions`, `listing_engagement` | [x] SQL strings updated in the files above | |
| `offer_search` | [x] query_public.rs join `s.listing_id`, refresh function | S5 replaces the table |
| `device_favorites`, `device_views` | [x] devices/queries | |
| `agent_tasks` | [x] agent/queries.rs column list, agent/service.rs insert | |

Row structs that decode a renamed column keep their Rust field `offer_id` (JSON stays `offerId`) and read the column through `#[sqlx(rename = "listing_id")]`: `TaskRow` (agent/types.rs), `OfferMediaRow` (media_view.rs), `OfferThreadRow` (owner_view.rs), `AdminReportRow` (admin_view.rs), `OfferRevisionRow` (revisions/view.rs), `PostRow` (properties/analytics/types.rs), `DeviceOfferRef` (devices/types.rs). The analytics query that built `PostRow` now aliases `o.id AS listing_id`.

Constraint names matched in Rust: `REPORT_OPEN_INDEX` is `listing_reports_one_open_idx` and `OFFER_LIVE_INDEX` is `listings_one_live_per_property_kind_idx` (announcements/sql.rs). Both are read by `unique_violation`.

## Not changed on purpose

- Route paths `/offers`, `/offer-reports`, `/offer-kinds`, JSON `offerId`, Rust type names, error codes `OFFER_*`, outbox and audit event names `offer.*`, permission names `offers.*`, notification template keys `offer.*`.
- Storage key prefixes `goma/offers/` and `kin/offers/` in `listing_media.storage_key`, in seeds and in `media-manifest.txt` (S6 owns media keys).
- Seed file names and seed ids `seed-offer-*`.
- Env `OFFER_KINDS`.

## Before and after row counts

The owner dumps the dev database first. Run the first query before restarting the API (old names), then restart so migration 00081 applies, then run the second query. The two result sets must be identical row for row.

Before:

```sql
SELECT 'listings' AS table_name, count(*) AS rows FROM offers
UNION ALL SELECT 'listing_media', count(*) FROM offer_media
UNION ALL SELECT 'listing_threads', count(*) FROM offer_threads
UNION ALL SELECT 'listing_messages', count(*) FROM offer_messages
UNION ALL SELECT 'listing_contact_reveals', count(*) FROM offer_contact_reveals
UNION ALL SELECT 'listing_reports', count(*) FROM offer_reports
UNION ALL SELECT 'listing_revisions', count(*) FROM offer_revisions
UNION ALL SELECT 'listing_revision_media', count(*) FROM offer_revision_media
UNION ALL SELECT 'listing_engagement', count(*) FROM offer_engagement
UNION ALL SELECT 'offer_search', count(*) FROM offer_search
UNION ALL SELECT 'device_favorites', count(*) FROM device_favorites
UNION ALL SELECT 'device_views', count(*) FROM device_views
UNION ALL SELECT 'agent_tasks', count(*) FROM agent_tasks
ORDER BY table_name;
```

After:

```sql
SELECT 'listings' AS table_name, count(*) AS rows FROM listings
UNION ALL SELECT 'listing_media', count(*) FROM listing_media
UNION ALL SELECT 'listing_threads', count(*) FROM listing_threads
UNION ALL SELECT 'listing_messages', count(*) FROM listing_messages
UNION ALL SELECT 'listing_contact_reveals', count(*) FROM listing_contact_reveals
UNION ALL SELECT 'listing_reports', count(*) FROM listing_reports
UNION ALL SELECT 'listing_revisions', count(*) FROM listing_revisions
UNION ALL SELECT 'listing_revision_media', count(*) FROM listing_revision_media
UNION ALL SELECT 'listing_engagement', count(*) FROM listing_engagement
UNION ALL SELECT 'offer_search', count(*) FROM offer_search
UNION ALL SELECT 'device_favorites', count(*) FROM device_favorites
UNION ALL SELECT 'device_views', count(*) FROM device_views
UNION ALL SELECT 'agent_tasks', count(*) FROM agent_tasks
ORDER BY table_name;
```

Leftover names check, run after the migration. It must return no rows other than the kept objects (`offer_search*`, `offer_kinds*`, `property_type_offer_kinds*`, `city_offer_kinds*`, `offer_kind` columns, `*_offer_kind_fkey` constraints):

```sql
SELECT 'relation' AS kind, relname AS name FROM pg_class
WHERE relnamespace = current_schema()::regnamespace AND relname ~ 'offer'
UNION ALL
SELECT 'column', table_name || '.' || column_name FROM information_schema.columns
WHERE table_schema = current_schema() AND column_name ~ 'offer'
UNION ALL
SELECT 'constraint', conname FROM pg_constraint
WHERE connamespace = current_schema()::regnamespace AND conname ~ 'offer'
UNION ALL
SELECT 'trigger', tgname FROM pg_trigger WHERE NOT tgisinternal AND tgname ~ 'offer'
UNION ALL
SELECT 'function', proname FROM pg_proc
WHERE pronamespace = current_schema()::regnamespace AND proname ~ 'offer'
ORDER BY 1, 2;
```

Expected rows left: relations and indexes of `offer_search`, `offer_kinds`, `property_type_offer_kinds`, `city_offer_kinds`; columns `offer_kind` (listings, listing_revisions, property_type_offer_kinds, city_offer_kinds), `active_offer_limit`; functions `refresh_offer_search`, `offer_search_*`.
