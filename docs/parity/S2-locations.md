# S2 locations: cities and regions as data

Status: written, read-checked only (cargo not run, migrations not applied).

## Migrations

| Number | Effect |
|---|---|
| 00080 | Creates `cities` and `regions`, seeds GOMA and KIN, one CITY region per city, 26 communes (2 Goma, 24 Kinshasa) and 36 curated neighbourhoods. Idempotent (`ON CONFLICT DO NOTHING`). |
| 00082 | Replaces every CHECK on `city_id` that lists GOMA and KIN with a foreign key to `cities(code)`. Discovers constraints from `pg_constraint`, so it follows the renames of 00081. No data is rewritten. |

## Tables whose CHECK became a foreign key (36 as written in 00012 to 00077)

stay_reservations, stay_reviews, stay_operator_commission_rates, stay_commission_batches, stay_commission_batch_items, stay_credit_accounts, stay_credit_entries, stay_rate_plans, stay_rate_rules, stay_promotions, stay_promotion_funding, stay_platform_settings, stay_quotes, stay_unit_types, stay_physical_units, stay_inventory_pools, stay_inventory_allocations, stay_availability_blocks, stay_restrictions, stay_unit_assignments, stay_calendar_feed_tokens, stay_properties, stay_accommodation_templates, city_offer_kinds, listings (was offers), listing_threads, listing_contact_reveals, listing_reports, owner_plan_subscriptions, plan_payments, listing_revisions, devices (nullable), kernel_number_counters, stay_claim_statements, chat_conversations, chat_reports.

Tables with a `city_id` column and no CHECK (audit, outbox, identity, agent, notifications and others) are not changed.

## Free text neighbourhood mapping (for S3b)

Values stored today: Himbi, Quartier Himbi, Katindo, Kyeshero, Birere, Mikeno, Ndosho, Mabanga Nord, Le Volcan, Lakeshore, Gombe, Bandalungwa, Binza Ozone, Kalamu, Kintambo, Lemba, Limete, Ma Campagne, Mont-Ngafula, Ngaliema. Most carry a ", Goma" or ", Kinshasa" suffix. Match on `regions.name_en`, `name_fr`, `slug` and `aliases` after removing the suffix. Street values (Avenue du Lac, Avenue du Fleuve, Route de Rutshuru) have no region and go to `address_note`.

## API

Public: `GET /api/public/cities` (replaces the identity route, same operation id `cities_list`), `GET /api/public/regions?city=&parent=&level=&lang=`.
Admin, permission `locations.write`: `GET/POST /api/admin/cities`, `GET/PATCH /api/admin/cities/{code}`, `GET/POST /api/admin/regions`, `GET/PATCH /api/admin/regions/{regionId}`.
Error codes: CITY_NOT_FOUND, REGION_NOT_FOUND, REGION_CITY_MISMATCH, REGION_SLUG_TAKEN, REGION_FIELD_INVALID, REGION_LEVEL_INVALID, REGION_PARENT_INVALID, CITY_CODE_TAKEN, CITY_FIELD_INVALID, CITY_TIMEZONE_UNSUPPORTED, CITY_LAST_ACTIVE.

## Rows

| Row | Status |
|---|---|
| cities table and seeds | done |
| regions table and seeds | done, curated list awaits owner review |
| CHECK to FK | done |
| kernel City registry | done |
| public and admin endpoints | done |
| resolve_region | done |
| restart needed after a city change | documented |
