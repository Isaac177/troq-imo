# S3b: generic listing core, backfill and parity (migrations 00093 to 00097)

Slice S3b of the categories refactor. Scope: additive schema on `listings` and `listing_revisions`, new tables, SQL mapping functions, a re-runnable backfill, parity functions. No behaviour change: the old columns stay, the old code keeps writing them, no trigger keeps old and new in sync (S4 switches the writers). Everything below is read-checked only. No SQL was applied and nothing was compiled. Migration 00098 is unused. No Rust file was touched.

Status values: done, open.

## Migrations

| Migration | Content | Status |
|---|---|---|
| 00093 | Generic columns, CHECK lists, price shape checks, indexes on `listings` and `listing_revisions`. `offer_kind` becomes nullable on both tables | done |
| 00094 | `listing_translations`, `listing_revision_translations`, `listing_attribute_index`, `listing_promotions`, `plan_category_limits` | done |
| 00095 | Mapping functions | done |
| 00096 | `listing_backfill_missing(rebuild)` and its first run | done |
| 00097 | `listing_parity_report()`, `listing_backfill_counts()` | done |
| 00098 | Not used | done |
| seeds | `announcements/99-backfill-legacy.sql` calls `listing_backfill_missing()`, last line of `00-order.txt` | done |

## Tables and columns

| Object | Notes | Status |
|---|---|---|
| `listings.category_id` | FK `categories`, nullable until S12 | done |
| `listings.listing_type`, `price_model`, `price_max_cdf`, `price_unit` | CHECK lists of 28.4, `price_unit` only with `price_period = 'PER_UNIT'` | done |
| `listings.attributes` | jsonb object, NOT NULL default `{}` | done |
| `listings.source_locale` | text, `^[a-z]{2}$`, no languages table exists | done |
| `listings.region_id` | composite FK `(region_id, city_id)` to `regions (id, city_code)`, so a region of another city is rejected | done |
| `listings.location` | `geography(Point, 4326)`, PostGIS enabled since 00021 | done |
| `listings.location_precision`, `contact_mode` | CHECK lists of 28.4 | done |
| `listings_price_shape_check` | FIXED, NEGOTIABLE, FROM need `price_cdf` and no max. RANGE needs both and max >= min. ON_REQUEST, FREE, EXCHANGE need none | done |
| `listings_price_period_check` replaced | Any of the 8 periods, and the old kind to period tie only while `price_model IS NULL` | done |
| `listings_price_on_request_check` replaced | Old rule only while `price_model IS NULL` | done |
| `listings.offer_kind` | NOT NULL dropped so new categories can leave it empty. The legacy marker is `offer_kind IS NOT NULL` | done |
| `listing_revisions` generic columns | `category_id`, `listing_type`, `price_model`, `price_max_cdf`, `price_unit`, `attributes`, `source_locale`, `region_id`, plus `location` and `location_precision` because a live edit can move the point. Same CHECKs. `offer_kind` NOT NULL dropped | done |
| Indexes | `(city_id, status, category_id, published_at DESC)`, GIN `attributes jsonb_path_ops`, `(city_id, status, region_id)`, GIST `location`, revision category queue | done |
| `listing_translations` | PK `(listing_id, locale)`, origin SELLER, MACHINE, STAFF, `reviewed_at`, cascade | done |
| `listing_revision_translations` | Needed because revisions keep `title_en`, `title_fr`, `description_en`, `description_fr`. Same shape, cascade on the revision | done |
| `listing_attribute_index` | See range decision below | done |
| `listing_promotions` | Empty. Types BUMP, TOP, FEATURED, HIGHLIGHT, URGENT | done |
| `plan_category_limits` | Empty. Unique per `(plan_id, COALESCE(category_id, ''))`, `category_id` NULL means the plan wide row | done |
| NOT NULL on `listings.category_id` | S12 | open |

## Index storage decision

One row per attribute value in `listing_attribute_index`, surrogate identity key, uniqueness on `(listing_id, attribute_key, COALESCE(value_text, ''))`.

| Value type | Row shape |
|---|---|
| CHOICE, TEXT, LONG_TEXT, PHONE, URL | `value_text` |
| MULTI_CHOICE | one row per code in `value_text` |
| INTEGER, DECIMAL, YEAR, MONEY_CDF | `value_number` |
| BOOLEAN | `value_bool` |
| DATE | `value_text` as `YYYY-MM-DD` and `value_number` as days since 1970-01-01 |
| RANGE_INTEGER, RANGE_MONEY_CDF | one row, `value_number` is the minimum, `value_number_max` the maximum |

Not two rows `key_min` and `key_max`. Reason: one row per listing and key keeps the unique key simple and an overlap filter is `value_number <= :hi AND value_number_max >= :lo` on a single row. The query keys `key_min` and `key_max` of 28.9 stay a query level contract and do not need storage level names. Scalar rows leave `value_number_max` NULL. Only attribute definitions whose `filterable` is not `NONE` are indexed, regardless of the category mount. `city_id`, `category_id` and `status` are copies: S4 must refresh them when the listing status or category changes. `listing_attribute_index_entries(attrs)` returns the rows for an attributes object, so S4 can reuse the same rules in a test.

## Functions

| Function | Purpose | Status |
|---|---|---|
| `listing_category_for_legacy(property_type text, offer_kind text) returns text` | Category id by path. Not rent_nightly: PLOT land, HOUSE and VILLA and GUEST_HOUSE houses, APARTMENT apartments, ROOM and STUDIO rooms-studios. rent_nightly: HOUSE and VILLA stay-houses, APARTMENT and STUDIO stay-apartments, ROOM and GUEST_HOUSE stay-guest-houses. Anything else NULL | done |
| `listing_type_for_legacy(offer_kind text) returns text` | sale SELL, rent_long RENT_LONG, rent_nightly RENT_SHORT | done |
| `listing_price_model_for_legacy(price_on_request boolean, price_cdf bigint) returns text` | ON_REQUEST, FIXED, else NULL | done |
| `listing_source_locale_for_legacy(title_en, title_fr, description_en, description_fr text) returns text` | D-C2: fr when both languages have text and fr is as long or longer (title plus description length), en when en is longer, the only non-empty language otherwise, fr when both empty | done |
| `listing_place_key(value text) returns text` | Lower case, unaccented, single spaced | done |
| `listing_region_for_legacy(city_id text, neighborhood text) returns text` | Strips a trailing `, Goma`, `, Kinshasa` or `, Kin`, matches `name_en`, `name_fr`, `slug`, `aliases` of the city. Most specific level wins (neighborhood, commune, city). Returns NULL when nothing matches or when two regions tie | done |
| `listing_contact_mode_for_category(category_id text) returns text` | Nearest ancestor or self with a contact mode | done |
| `listing_attributes_compose(...) returns jsonb` | Shared builder, 16 scalar inputs | done |
| `listing_attributes_for_legacy(l listings)` and `(r listing_revisions)` | Builds the attributes object | done |
| `listing_legacy_region(l listings)` and `(r listing_revisions)` | Region for the effective neighbourhood | done |
| `listing_legacy_location(l listings)` and `(r listing_revisions)` | Point from own coordinates, else property coordinates | done |
| `listing_attribute_index_entries(attrs jsonb)` | Index rows for an attributes object | done |
| `listing_backfill_missing(rebuild boolean default false) returns table (step, affected)` | Idempotent backfill | done |
| `listing_parity_report()` | One row per mismatch, zero rows means pass | done |
| `listing_backfill_counts()` | Counts per category path, listing type, status, plus table totals | done |

## Standalone and property linked rows

The resolution copies the public read query in `announcements/query_public.rs`. Standalone rows (`property_id IS NULL`) read everything from the listing columns. Linked rows read each field from the listing first and fall back to `stay_properties`: area, plot area, bedrooms, bathrooms, rooms, document type, pets and smoking policy, neighbourhood, address, coordinates, house rules. Amenities come from the property for linked rows and from the listing for standalone rows. The facts that live only on the property (floor, total floors, year built, furnished state, building condition, water, electricity, guard, fence, camera, fenced plot, parking, road access, available from, deposit months) are read when `property_id` is set and are absent on standalone rows. Property type is `COALESCE(listing.property_type, property.property_type)`. For a revision the property is the one of its listing and the revision columns play the role of the listing columns.

## Column mapping

| Legacy column | New place | Status |
|---|---|---|
| `area_sqm` | `attributes.area_m2` | done |
| `plot_area_sqm` | `attributes.plot_area_m2` | done |
| `bedrooms`, `bathrooms`, `rooms` | same keys | done |
| `document_type` | `attributes.document_type`, only when the code exists in option set `document_types`, otherwise dropped and reported by the parity report | done |
| `pets_policy`, `smoking_policy` | same keys (codes equal the option codes) | done |
| `amenities` | `attributes.amenities`, codes kept when present in option set `amenities`, deduplicated, original order | done |
| `neighborhood` | `region_id`, or `attributes.address_note` when no region matches | done |
| `address_line` | `attributes.address_note`, joined with the unmatched neighbourhood by `, `, cut at 200 characters (the definition max length) | done |
| `latitude`, `longitude` | `location`, `location_precision = APPROXIMATE` (the public API already rounds the point) | done |
| `house_rules_en`, `house_rules_fr` | `attributes.house_rules`, the source locale text with fallback to the other | done |
| property `floor_number` | `attributes.floor` | done |
| property `total_floors`, `year_built`, `furnished_state`, `building_condition`, `water_supply`, `electricity_supply`, `has_guard`, `has_fence`, `has_camera`, `fenced_plot`, `parking_spaces`, `road_access` | same keys | done |
| property `available_from`, `deposit_months` | same keys (definitions exist, not in the section 15 table) | done |
| property `distance_to_main_road_m`, `minimum_lease_months` | no attribute definition exists in S1 | open |
| `title_en`, `title_fr`, `description_en`, `description_fr` | `listing_translations` and `listing_revision_translations`, origin SELLER, one row per language with a non-empty title or description | done |
| `price_cdf`, `price_on_request` | `price_model` FIXED or ON_REQUEST, `price_cdf` unchanged | done |
| `price_period` | unchanged | done |
| `offer_kind` | `listing_type`, `category_id` | done |
| `status` | untouched | done |
| `contact_mode` | from the category rules | done |

## Parity checks

`listing_parity_report()` covers listings and revisions that still carry an `offer_kind`. Check names: CATEGORY, CATEGORY_UNMAPPED, LISTING_TYPE, PRICE_MODEL, PRICE_SHAPE, SOURCE_LOCALE, REGION, LOCATION_LATITUDE, LOCATION_LONGITUDE, LOCATION_PRECISION, CONTACT_MODE, ATTRIBUTES_STALE (stored attributes against a fresh computation), AREA_M2, PLOT_AREA_M2, BEDROOMS, BATHROOMS, ROOMS, DOCUMENT_TYPE, PETS_POLICY, SMOKING_POLICY, AMENITIES (set equality), FLOOR, TOTAL_FLOORS, YEAR_BUILT, FURNISHED_STATE, BUILDING_CONDITION, WATER_SUPPLY, ELECTRICITY_SUPPLY, HAS_GUARD, HAS_FENCE, HAS_CAMERA, FENCED_PLOT, PARKING_SPACES, ROAD_ACCESS, AVAILABLE_FROM, DEPOSIT_MONTHS, TITLE_EN, DESCRIPTION_EN, TITLE_FR, DESCRIPTION_FR, INDEX_STATUS, INDEX_ROWS. Status is never written, so status parity is the unchanged count per status in `listing_backfill_counts()` against the pre migration dump.

| Check | Status |
|---|---|
| Parity run on a restored dev dump | open, owner step |
| Count comparison against the dump | open, owner step |

## Rows that will not map cleanly

| Case | Result |
|---|---|
| `property_type` NULL on a linked listing whose property has no type | `category_id` NULL, reported as CATEGORY_UNMAPPED |
| PLOT with rent_nightly | NULL category, not allowed by `property_type_offer_kinds` anyway |
| ROOM and STUDIO rent_nightly | mapped by decision to stay-guest-houses and stay-apartments, to confirm |
| Document type or amenity code absent from the S1 option sets | dropped from attributes, reported as DOCUMENT_TYPE or AMENITIES |
| Neighbourhood text with no region | stays in `address_note`, `region_id` NULL |
| Values in keys the category excludes or does not mount (for example `area_m2` on land, `plot_area_m2` on a stay) | kept, the backfill is lossless. S4 must tolerate them on read |
| `address_note` longer than 200 characters | truncated, ATTRIBUTES_STALE stays quiet because the function truncates too |
| Revisions of linked listings | revision own columns first, property second, same rule as the live row |

## Manual steps for the owner

1. Dump the dev database into `backups/` before restarting with the new migrations.
2. Restart, let migrations 00093 to 00097 run. 00096 runs the backfill once.
3. Run `SELECT * FROM listing_backfill_counts();` and compare the `total` rows and the `status` rows with the dump (`listings` and `listing_revisions` counts and per status counts must be equal).
4. Run `SELECT * FROM listing_parity_report();`. Zero rows is a pass.
5. After loading seeds, `announcements/99-backfill-legacy.sql` categorizes the seeded listings.
6. `SELECT * FROM listing_backfill_missing(true);` re-derives every legacy row. Use it only before S4 switches the writers.
