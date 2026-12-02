# Parity ledger S5, data driven search, facets and suggestions

Source: `MUNGINI_CATEGORIES_REFACTOR.md` sections 6.3, 14, 17, 26 to 28.9. Target code: `backend/crates/domain/src/announcements/search_core/`, migrations `00101` to `00104`, `scripts/generate-listings-load.sql`. All Rust and SQL is read-checked only (cargo not run, SQL not applied). Status values: done, open.

## Migrations

| Migration | Content | Status |
|---|---|---|
| 00101 | `listing_ranking_settings` (seeded), `listing_search` table and indexes, search helper functions (`listing_search_token`, `listing_search_query`, `listing_search_rank`, `listing_search_similarity`, `listing_search_config`, `listing_ranking_value`) | done |
| 00102 | `refresh_listing_search(listing_id)`, `listing_search_quality(...)`, `listing_search_rebuild(path)` | done |
| 00103 | Triggers keeping the projection current, `listing_search_sweep()` | done |
| 00104 | `listing_term_stats`, `listing_suggestions` view, trigram indexes on category and region names, `listing_term_stats_refresh()`, `listing_search_maintenance()`, backfill calls | done |

`offer_search`, `refresh_offer_search` and their triggers are untouched (S12 drops them). The projection does not read `offer_kinds`, `property_types` or `city_offer_kinds`. `listings.offer_kind` may be NULL.

## listing_search

One row per listing, every status. `is_public` is the single visibility flag the queries use: status LIVE, owner ACTIVE, linked property not SUSPENDED or ARCHIVED (and present), every category of the chain ACTIVE and the category enabled for the city in `category_cities`. Listings with no category yet (legacy, unmapped) stay public.

| Column | Source |
|---|---|
| `city_id`, `category_id`, `category_path`, `listing_type`, `region_id`, `status`, `published_at` | `listings` |
| `region_ids` | region and all its ancestors, so a commune filter matches its neighbourhoods |
| `price_cdf` | `listings.price_cdf` (the minimum for RANGE), NULL for ON_REQUEST, FREE, EXCHANGE |
| `vec` | tsvector. Titles (weight A) and descriptions (D) of every `listing_translations` row with the locale config (french, english, simple otherwise) plus an unaccented simple copy. Legacy `title_en`, `title_fr` as fallback. Searchable attributes by `searchable_weight` (8 and up A, 5 B, 3 C, else D): option labels in all locales, free text in english, french and simple. Category names of the chain and region names with aliases (B). Sensitive attributes never |
| `terms` | trigram text, at most 600 characters: titles, category names, region names, choice labels of attributes with weight 3 or more |
| `location` | `listings.location`, NULL when `location_precision = HIDDEN` |
| `quality_score` | 0 to 1: photos (READY media against a target), required attribute completeness, description length, seller badge. Weights and targets are `quality_*` rows of `listing_ranking_settings` |
| `promotion_score` | active `listing_promotions` (TOP, FEATURED, BUMP, HIGHLIGHT, URGENT weights from settings), capped at 1 |
| `plan_weight` | 1 for an active paid subscription of the owner, else 0 |
| `seller_badge` | VERIFIED (linked property verified), BUSINESS (owner kind), else NULL |

Required attribute completeness resolves `category_attributes` over the category chain (attribute mounts and group mounts, excluded rows ignored) and checks keys in `listings.attributes`. It does not replay deepest-wins overrides, so it is an approximation used only for ranking.

The projection reads `listings.attributes`, not `listing_attribute_index`, so it does not depend on S4 writing the index first. Filters and facets read `listing_attribute_index`.

### Indexes

| Index | Purpose |
|---|---|
| GIN `vec` (partial `is_public`) | full text match |
| GIN `terms gin_trgm_ops` (partial) | typo tolerant match, `<%` |
| btree `(city_id, category_path text_pattern_ops, published_at DESC)` | category subtree browse, `path = x OR path LIKE 'x/%'` |
| btree `(city_id, category_id)` | category counts |
| btree `(city_id, listing_type, published_at DESC)` | type tabs, WANTED |
| btree `(city_id, price_cdf)` | price filter and sort |
| btree `(city_id, published_at DESC, listing_id)` | newest sort |
| GIN `region_ids` | region and subtree filter |
| GIST `location` (partial) | radius and distance |
| existing `listing_attribute_index` indexes (00094) | EXISTS per attribute filter: equality on `(city_id, category_id, attribute_key, value_text)`, range on `(attribute_key, value_number) INCLUDE (listing_id, value_number_max)`, boolean |
| GIN trigram on `lower(immutable_unaccent(name))` of `category_translations` and both `regions` names | suggestions |
| GIN trigram and btree prefix on `listing_term_stats.term` | term suggestions |

Suggested EXPLAIN checks after the load script: a category browse sorted by newest should use `listing_search_category_idx` or `listing_search_newest_idx` with a top-N sort; a filter with two attributes should show two index scans on `listing_attribute_index` as semi joins; a text query should use a BitmapOr of `listing_search_vec_idx` and `listing_search_terms_idx`. A relevance sort without text scores every matching row (no index can order it), so it is bounded by the category and city filters; keep an eye on it at 200 000 rows.

## Triggers and cost

| Trigger | Fires on | Cost |
|---|---|---|
| `listings_search_projection` | insert and update of the columns that feed the projection | one refresh (about 10 small queries by key) per row |
| `listing_translations_search_projection` | insert, update, delete | one refresh per translation row, so a listing with two languages is refreshed up to three times in one write |
| `listing_media_search_projection` | insert, delete, status update | one refresh per media row |
| `listing_promotions_search_projection` | any change | one refresh |
| `owners_search_projection` | status or kind change | refresh of all listings of the owner |
| `owner_plan_subscriptions_search_projection` | insert, status, plan, end date | refresh of the owner's LIVE listings |
| `stay_properties_search_projection` | status or verification change | refresh of linked listings |
| `categories_search_projection`, `category_cities_search_projection` | category status or path change, city enable change | rebuild of the subtree (admin action, rare, cost proportional to listings in the subtree) |

Not triggered, documented lag: category translation renames, region renames, option label edits, ranking quality settings. They show in `vec` and `quality_score` on the next change of each listing, or immediately after `SELECT listing_search_rebuild('real-estate');` (argument is a category path, no argument rebuilds all). Time based decay (a promotion or plan ending) is handled by `listing_search_sweep()`.

Bulk writers (imports, the load script) can disable `listings_search_projection` and `listing_translations_search_projection` for the load and call `listing_search_rebuild()` afterwards.

## Maintenance the lead must schedule

`SELECT * FROM listing_search_maintenance();` every 5 minutes: runs the sweep (ended promotions and plans) and refreshes `listing_term_stats` (full recompute from `listing_search.terms`, public rows, terms of 3 to 32 characters seen in at least 2 listings). Without it suggestions of terms go stale and ended promotions keep their boost.

## Ranking

Setting rows in `listing_ranking_settings` (key, value numeric, no migration needed to change). Read once per 30 seconds per process. A negative or non finite value, a half life under 1 or a proximity scale of 0 makes the whole set fall back to defaults with a warning, so a bad edit never breaks search.

```
score = weight_text * ts_rank_cd(vec, query, 33)            (only with q)
      + weight_similarity * avg(word_similarity(token, terms))   (only with q)
      + weight_quality * quality_score
      + weight_freshness * exp(-age_days / freshness_half_life_days)
      + weight_promotion * promotion_score
      + weight_plan * plan_weight
      + weight_proximity * 1 / (1 + distance_km / proximity_scale_km)   (only with lat and lon)
ORDER BY score DESC, published_at DESC, listing_id
```

Defaults: text 4, similarity 1, quality 1.5, freshness 1, promotion 2, plan 0.5, proximity 1, half life 14 days, proximity scale 10 km. Other sorts: `newest`, `price_asc`, `price_desc` (NULL prices last), `distance` (needs lat and lon).

## Endpoints and query keys

`GET /api/public/listings`, `GET /api/public/listings/facets`, `GET /api/public/listings/suggest`, served by `search_core::public_search_routes()`.

Reserved keys: `q`, `type` (comma list of listing types), `category` (id or path), `region` (comma list of ids or slugs, includes children), `price_min`, `price_max`, `sort`, `page`, `pageSize`, `lat`, `lon`, `radius_km`, `lang`, `city`. Any other key is an attribute filter: `key` for EQUALS, MULTI and BOOLEAN (comma list, `true` or `false`), `key_min` and `key_max` for RANGE. Without `type` the WANTED tab is excluded (D-C11); `type=WANTED` shows it.

Attribute filters need a `category` (the effective schema of that category and its ancestors defines the keys). Unknown or non filterable keys return `ATTRIBUTE_UNKNOWN` with `params.key`. A wrong value shape returns `ATTRIBUTE_TYPE_INVALID`. Other invalid input returns `SEARCH_QUERY_INVALID` with `params.field` and `params.reason`.

Semantics: CHOICE and numeric values with a comma list match any value. MULTI_CHOICE with a comma list matches listings that have all the codes. RANGE and RANGE_* types use overlap (`value_number <= max AND COALESCE(value_number_max, value_number) >= min`). BOOLEAN `true` matches rows with value true.

Facet response: `{ filters: [{ key, widget, label, options: [{ code, label, count }], min, max, step, unit }] }`. `widget` is the filterable value of the definition (EQUALS, MULTI, RANGE, BOOLEAN). A built in `price` filter (RANGE, empty label, the client translates the key) is always first when there are results. Counts apply every active filter except the filter's own. Responses are cached 30 seconds per (city, category, hash of the filter state and language), at most 256 entries.

## Legacy filter dimensions of the old `Dim` enum

| Old dimension | New equivalent | Status |
|---|---|---|
| OfferKind | `type` (listing type: sale to SELL, rent_long to RENT_LONG, rent_nightly to RENT_SHORT) | done |
| PropertyType | `category` (leaf or subtree path, for example `real-estate/apartments`) | done |
| Furnished | attribute `furnished_state` (MULTI) | done |
| Condition | attribute `building_condition` (MULTI) | done |
| Water | attribute `water_supply` (MULTI) | done |
| Electricity | attribute `electricity_supply` (MULTI) | done |
| RoadAccess | attribute `road_access` (MULTI) | done |
| DocumentType | attribute `document_type` (MULTI) | done |
| Pets | attribute `pets_policy` (MULTI) | done |
| Smoking | attribute `smoking_policy` (MULTI) | done |
| Neighborhood | `region` (id or slug, subtree aware) | done |
| Bedrooms | attribute `bedrooms` (definition is MULTI, so `bedrooms=2,3`; the old "n or more" threshold needs the definition switched to RANGE, then `bedrooms_min=3`) | open |
| Bathrooms | attribute `bathrooms` (same note as bedrooms) | open |
| Rooms | attribute `rooms` (same note as bedrooms) | open |
| Parking | attribute `parking_spaces` (RANGE, `parking_spaces_min=1`) | done |
| Price | `price_min`, `price_max` and the `price` facet | done |
| Area | attribute `area_m2` (RANGE, `area_m2_min`, `area_m2_max`) | done |
| PlotArea | attribute `plot_area_m2` (RANGE) | done |
| Guard | attribute `has_guard` (BOOLEAN) | done |
| Fence | attribute `has_fence` (BOOLEAN) | done |
| Camera | attribute `has_camera` (BOOLEAN) | done |
| FencedPlot | attribute `fenced_plot` (BOOLEAN) | done |
| VerifiedOwner | `listing_search.seller_badge` exists, no query key yet | open |
| PostedWithin | no query key yet (`published_at` is indexed) | open |
| Amenities | attribute `amenities` (MULTI_CHOICE, all codes must match) | done |

Rows marked done depend on the S1 definitions staying filterable as seeded in migration 00089.

## Other rows

| Capability | Status |
|---|---|
| `SearchBackend` trait with `SqlSearchBackend`, native async fn in trait (no dyn), so an external engine is a second implementation chosen where the handler builds the backend | done |
| Public results as `ListingCard` rows with `cardAttributes` (show_on_card, card_position order, up to 3, labels and option display in the request language), cover URL presigned like the old public view, price object | done |
| Extra fields beyond 28.5: card attribute `valueType` and `unit`, listing `distanceKm` only when `lat` and `lon` are given | done |
| Category counts from SQL aggregates, 30 second cache, `category_counts` (rolled up) and `category_own_counts` | done, wiring open (lead) |
| Suggestions: categories (scoped by `category` when given), terms, regions | done |
| Sort by an attribute (`sortable` definitions) | open |
| Seller pages (`/sellers/{owner}`) | keep their own query, they filter by owner and are not text search. They can move to the backend later by adding an owner filter to `SearchQuery` |
| Load check with 200 000 listings (`scripts/generate-listings-load.sql`, local dev only, ids `seed-load-*`, re-runnable) | open, owner step |
| Compile check, migration rehearsal | open, owner step |
