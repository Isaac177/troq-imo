# Mungini refactor and roadmap

Written 02/12/2026. This file replaces the old plans, parity ledgers and legacy Stay docs. Those are in git history. Rules live in `AGENTS.md`, `MUNGINI_AGENT_RULES.md`, `MUNGINI_UI_DESIGN.md` and `MUNGINI_ARCHITECTURE.md`. The assistant plan is `MUNGINI_AGENTIC_PROPERTY_PLAN.md` and open slices are in `MUNGINI_AGENT_TASKS.md`. Domain specs live in `docs/`.

## What the categories refactor changed

Mungini moved from real estate only to an Avito style marketplace with many categories. The old real estate shape is gone.

### Data model
- One category tree (`categories`, 143 rows, translations, per city enablement, rules with inheritance). Each category carries its listing types, price models, price periods, expiry, photo limits, moderation level, contact mode and seller types.
- Schema driven attributes: `attribute_groups`, `attribute_definitions`, `option_sets`, `options`, `category_attributes`. Listing values live in `listings.attributes` (jsonb) with an index table (`listing_attribute_index`) for filters.
- Listing text lives only in `listing_translations` and `listing_revision_translations`. Read it with the SQL functions `listing_title`, `listing_description` and `revision_title` (requested locale, else the source locale, else empty).
- Location is the `location` geography column. Price uses `price_model`, `price_cdf`, `price_max_cdf`, `price_period`, `price_unit`.
- `category_id` is required on listings and revisions. Assets (`assets`, formerly `stay_properties`) carry a vertical category and module flags (`asset_has_module`).
- Search is a projection table (`listing_search`) rebuilt by triggers through `refresh_listing_search`.

### What was removed
- Real estate columns on listings and revisions (area, bedrooms, document type, amenities and so on), price on request, the text mirror columns (`title_*`, `description_*`) and `latitude`, `longitude`.
- `offer_kind` and the `offer_kinds`, `city_offer_kinds`, `property_type_offer_kinds` tables. The kind conflict rule (a property cannot hold live, pending or paused listings of two different kinds) now derives the kind from `listing_type`.
- `offer_search`, the old facets and search code, the legacy mapping and parity functions, the kind availability endpoint and the `/offer-kinds` routes.
- Everything dropped was archived first in `archive_*` tables (migrations 00122, 00128, 00129, 00130). `mungini_old` is dropped; its rows are in dev or in `archive_mungini_old_rows`.

### Apps
- Owner app: post create and edit, drafts, live revisions, property posts, all schema driven.
- Admin app: post moderation, decisions and bulk actions.
- Web guest app: category pages, schema driven filters, detail pages, contact actions.
- API docs: `GET /api/docs` (Scalar viewer) and `GET /api/openapi.json`.

### Still in place on purpose
- `property_types` (used by the properties module), the `OFFER_KINDS` env switch (gates the stays modules), and `OfferKind` in `kernel::product`.
- No redirect table: category slugs are immutable and `/offers/[id]` redirects in the web app.

## Incoming work: admin catalog management

The backend has most endpoints. The admin app has no screens for them yet (`catalog.api.ts` only covers accommodation categories and templates). Every screen follows the business app rules: server pagination, row numbers, translations in `en` and `fr`, phone first.

### Core catalog
1. Categories: tree view, create, edit, reorder, archive, icon, image or banner.
2. Category translations and SEO: name, short name, description, `seo_title`, `seo_description` per locale, with length rules and a completeness check.
3. Category rules: listing types, price models, periods, expiry, photo limits, moderation level, contact mode, seller types, wanted allowed, with inheritance shown.
4. Category attributes: which attributes apply, required level, excluded, order.
5. Category cities: enable per city.
6. Attributes (208): type, unit, limits, pattern, filterable, searchable weight, sortable, sensitive, AI hint, labels per locale.
7. Attribute groups (30), with translations.
8. Option sets (119).
9. Options (1,153): brands, models, colours, sizes. Models belong to a parent make. CSV import exists.

### Images and SEO (needs schema work first)
- Options need an `image` (brand logos for car, moto and commercial makes, phones, TVs, computers, tyres, fashion, generators, appliances). Models inherit the make image. Use the existing media storage and the `meta` jsonb only for small values.
- Categories need an image or banner.
- Regions need SEO fields and optionally an image.
- Options used as brand landing pages need SEO fields per locale.

### Places and taxonomies
10. Regions (65): level, parent, names, aliases, centroid.
11. Cities.
12. Property types.
13. Property document types (no admin endpoint yet).
14. Amenity groups and amenities, linked to categories.
15. Accommodation categories and templates (screens exist).

### Platform rules that shape listings
16. Report reasons (no admin endpoint yet).
17. Moderation settings and checks.
18. Search ranking weights (`listing_ranking_settings`, no admin endpoint yet).
19. Plans and per category plan limits, checked against the new categories.
20. Seller trust rules.

### Order
Build backend gaps first (image columns, SEO fields, missing endpoints), regenerate the API client, then the admin screens: categories, attributes, option sets and options first, then places, then platform rules. Seed demo data for each, including brand images.

## Other open items
- Every new feature, including each admin catalog screen, follows `MUNGINI_AGENTIC_PROPERTY_PLAN.md` for assistant entry points and `MUNGINI_AGENT_RULES.md`.
- Mobile app slice (deferred by the owner).
- WhatsApp notifications: sender, per-user switch (migration 00151) and auth code copy are built and read-checked. Not sent live yet; needs `JOBS_ENABLED=true` in production for notices, and a provider rate limit check.
- Browser checks not done: admin decisions, owner live revision edit and submit, French screens, web contact actions.
