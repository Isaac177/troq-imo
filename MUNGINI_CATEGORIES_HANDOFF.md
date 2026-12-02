# Mungini categories refactor: handoff

Written 02/12/2026. Paste or point a new chat at this file first. It is the single source of truth for what is done, what is half done and what remains. The plan is `MUNGINI_CATEGORIES_REFACTOR.md` (sections 26 to 29 hold audit corrections, decisions and the shared contract). Rules are in `AGENTS.md`. Slice rows are in `MUNGINI_AGENT_TASKS.md`. Parity ledgers are in `docs/parity/`.

## 0. How to continue

1. Read `AGENTS.md`, plan sections 26 to 29, this file, then the parity ledger of the slice you take.
2. Orchestration model: one lead edits the plan, the tasks file, shared wiring (`domain/src/lib.rs`, `api/src/registry.rs`, locale index files, permission names, migration numbers) and merges. Sub agents own disjoint files. After any merge the lead runs the type checks.
3. Hard rules that agents keep forgetting: no comments in code, no AI attribution, files at most 300 lines, never run cargo (owner's cargo watch compiles, so every Rust claim is "read-checked only"), never run a JS build, never open or grep `packages/api/generated.ts`, bun only, forward-only migrations, no ad-hoc SQL, dev passwords `Password1@`, use already running dev servers.
4. A usage limit interrupted the session twice. All sub agents are stopped. Resume an interrupted agent with SendMessage to its id (ids below), or start a new one with the brief summarised in section 4.

## 1. Owner decisions (decided 02/12/2026)

All defaults D-C1 to D-C12 approved (plan section 27). Highlights: launch categories are real estate, travel stays, vehicles, parts, electronics, home and garden, fashion, jobs, services (the other five roots seeded HIDDEN). English slugs. JSON attributes plus `listing_attribute_index`. Rent short only under travel stays. Business sellers post vacancies and wholesale, resumes visible to business accounts only. Public photo delivery with derivatives, private for chat, CVs, documents, agent photos. Wanted ads are a tab inside each category.

Deviation recorded in the plan (section 26 item 7): table renames moved to migration 00081 (early). Dropping real estate columns and old taxonomy stays in S12.

## 2. State by slice (everything backend is READ-CHECKED ONLY: nothing compiled, no migration applied)

| Slice | State | Notes |
|---|---|---|
| S1 taxonomy backend | done, wired | migrations 00083 to 00091, `domain/src/catalog`, kernel `Scope::Category`, presets CATEGORY_MODERATOR, CATALOG_MANAGER, TRUST_SAFETY_LEAD. 00092 unused. Owner must review prohibited item lists in 00091 (D-C8) |
| S2 locations | done, wired | 00080, 00082, kernel `city_registry.rs`, `domain/src/locations`. A city change needs an API restart. Owner reviews commune and neighbourhood list |
| S3a rename | done | 00081 (dynamic constraint rename loop, untested) plus 40 Rust files and 15 seed files |
| S3b listing core | done | 00093 to 00097, SQL mapping functions, `listing_backfill_missing`, `listing_parity_report()`, `listing_backfill_counts()`. 00098 unused |
| S3c demo seeds | done | `backend/seeds/listings/01..18`, 193 listings. Open: price units (listing prices stored x100 like legacy, attribute money in whole CDF: verify against `formatCdf`), plan quota for owner `lake`, 42 listings without photos |
| S4 listing services | done | `/listings` paths, create, update, revisions, lifecycle, moderation by category scope, public detail, 00099. Compile risk spots listed in `docs/parity/S4-listing-services.md`. Admin summary keys renamed (`byListingType`) |
| S5 search and facets | done, wired by lead | 00101 to 00104, `announcements/search_core/**`. Wired: `pub mod search_core`, routes, openapi, catalog counts line. Open: schedule `SELECT * FROM listing_search_maintenance();` every 5 minutes (S8 brief had this, not done); posted_within and seller badge filters deferred; relevance sort without text may be slow at 200 000 rows |
| S7 engagement | done | 00107 to 00109, partitions by local day, readers in `properties/analytics`, jobs registered |
| C1 shared packages | done | types, utils (51 tests pass), hooks, ui-web attribute fields, ui-native, i18n files. tsc clean everywhere except pre existing mobile error (`expo-clipboard` in `useRecordNumber.ts`). Nothing rendered |
| S6 media | done (02/12/2026, solo) | read-checked: pipeline, readers, covers, `media_job.rs` and job added, `image` and `webp` dependencies added, nine media modules declared. Revision media is now processed by the same job and its derivatives carry over on approval. Ledger `docs/parity/S6-media.md` |
| S8 plans and moderation | done (02/12/2026, solo) | read-checked: `domain/src/moderation` submit checks, report reason validation, seller trust admin endpoints (`trust.manage`), public `/report-reasons`, routes and openapi wired, seeds `seeds/moderation`, ledger `docs/parity/S8-moderation.md`. Response rate job (00127), admin endpoints for `moderation_settings` and flag labels are done. REJECT outcomes are not persisted |
| S9 jobs applications | done and wired (02/12/2026) | read-checked: module complete, jobs in `jobs/src/tasks/applications.rs`, seeds in `backend/seeds/applications`, routes and openapi in `api/src/registry.rs`, `chat::{access,service,types}` made `pub(crate)`. Resume gating done in the public detail through `OptionalActor` |
| S11 assistant | done (02/12/2026, solo) | read-checked: category aware tools, evidence from schema facts, per category photo analysis, new prompt, replacement on attributes, three data modules now declared. `suggest_price_range`, region resolution (`regionName` to `regionId`), eval harness on listings and `AGENT_*` locale codes are done. Ledger `docs/parity/S11-assistant.md` |
| S10 stays alignment | BACKEND DONE, read-checked | Migrations 00117, 00118, sweep, seed, module gate on inventory and pricing, `category_id` on the property model. Ledger `docs/parity/S10-stays.md` |
| S12 renames and cleanup | PARTIAL | 00121 drops `offer_search`, its triggers and functions (no readers). 00122 archives every listing and revision row as jsonb (`archive_listing_legacy`, `archive_listing_revision_legacy`), backfills revision attributes and translations from the legacy columns, drops the real estate columns (price on request, area, plot area, bedrooms, bathrooms, rooms, document type, amenities, house rules, pets, smoking, neighborhood, address, property type) and the one-off backfill and parity functions, and renames `listing_engagement` to `archive_listing_engagement`. Legacy seeds regenerated in the new shape; `99-backfill-legacy.sql` removed. Also drops `price_on_request` (search projection function and trigger recreated, card rows read `price_model`). Kept: `offer_kind`, `offer_kinds`, `city_offer_kinds`, `property_types`. Column drops, `property_types`, `offer_kinds`, `city_offer_kinds` stay blocked: 18 and 13 Rust files still read them and the plan asks for parity and owner sign-off first. Dead public offer code was already deleted |
| C2 web, C3 owner, C4 admin, C5 mobile | NOT STARTED | blocked on API rebuild and `bun run generate` |
| Wave 4 hardening | NOT STARTED | |

Migration numbers allocated and written: 00080 to 00091, 00093 to 00097, 00099, 00101 to 00116, 00119, 00120. Unused: 00092, 00098, 00100. Written for S10: 00117, 00118. S12: 00121 written, 00122 to 00126 reserved. Outside the reserved ranges: 00127 response rate.

## 3. Wiring the lead still owes

- Done 02/12/2026: `pub mod applications;` and `pub mod moderation;` in `domain/src/lib.rs`, applications routes and openapi in `api/src/registry.rs`, `listing_search_maintenance()` job in `jobs/src/tasks/search.rs`. Moderation routes and openapi are wired as well.
- `api/src/registry.rs`: merge applications guest, owner and admin routes and openapi; merge moderation public, admin and owner routes and openapi once S8 is finished. Already wired: locations, catalog, search_core.
- Verify permissions: S9 appended `applications.read` and `applications.write` to kernel names and presets (re-read `names.rs` and `presets.rs`; several agents edited them). Add `locations.write` to the platform only list if S1 did not (S1 report said it did).
- Done 02/12/2026: `catalogErrors` en and fr now hold 90 more codes from catalog, locations, announcements, search, media, applications, moderation, trust and plans (i18n type check clean). Not covered: `AGENT_*` codes, codes of the older modules, and the moderation flag codes (`BANNED_WORD`, `PRICE_LOW` and the rest in `moderation/types.rs`), which the owner and admin screens must label themselves. Params used: `max`, `limit`.
- Jobs: register `listing_search_maintenance()` every 5 minutes (not done), check `jobs/src/tasks/mod.rs` after S6, S8, S9 edits.
- `catalog/categories/counts.rs` and `mod counts` are now unused (dead code warning). Old `announcements/facets`, `search`, `query_public.rs` list parts, `PublicOffer*` types are unrouted and deleted in S12.
- Run `bun install` if dependencies change (done once, no changes).

## 4. Remaining work, tagged

Tags: [OWNER] needs the owner, [BACKEND], [CLIENT], [VERIFY].

### Immediate
- [OWNER] Dump the dev database into `backups/`. Rebuild with cargo watch and restart so migrations apply, report compile errors. Run `SELECT * FROM listing_backfill_counts();` and `SELECT * FROM listing_parity_report();` (zero rows) and compare counts against the dump. Count comparison queries for the renames are in `docs/parity/S3a-rename.md`. Load seeds in `backend/seeds/00-order.txt` order. Re-apply: migrations that are not yet on disk finalised (00105+ partial) should be applied only after the slices are finished, otherwise the owner applies unfinished files.
- [BACKEND] Finish S6, S8, S9, S11 (resume with SendMessage or re-brief). Brief for each is in the plan sections plus these notes:
  - S6: 00105 to 00106 exist; deliver kernel public storage visibility and `public_url`, derivatives via the `image` crate (add dependency), upload pipeline limits from category rules (`MEDIA_UNSUPPORTED`, `MEDIA_CORRUPT`, `MEDIA_LIMIT_REACHED` in a new `media_messages.rs`), switch every cover and photo URL reader (search_core/covers.rs, public_listing_build, owner and admin views), backfill job, `infra/.env.example` public bucket variables, ledger `docs/parity/S6-media.md`.
  - S8: finish `moderation` module (types, checks, service, queries, handler, routes, mod.rs), quota by category at the publish call site (`announcements/service_lifecycle.rs`), `run_submit_checks` call at submit, report reasons validation, seller trust, admin endpoints, jobs (search maintenance every 5 min, trust daily), seeds, ledger. Migration 00114 already converts bedrooms, bathrooms, rooms to RANGE.
  - S9: confirm completeness (read the module), add seeds `backend/seeds/applications/`, jobs task and registration, notifications copy, ledger done rows, report the one-line edit announcements needs for resume gating (hide contact and CV for non business viewers in `public_listing_build.rs`).
  - S11: category aware tools (`create_listing_draft`, `update_listing_draft`, `get_category_schema`, `search_categories`, `list_option_values`, `suggest_price_range`), prompt builder from effective schema, evidence from `fact` flags, photo analysis per category, stop using `announcements::legacy_input`, evals for vehicles, electronics, real estate, job, service (do not run), seeds, ledger. List owner app agent HTTP shape changes.
- [BACKEND] S10 stays alignment: rename `stay_properties` to `assets` with `ALTER RENAME` (migrations 00117 to 00118), attach reservations, inventory, rates and reviews to the `travel-stays` subtree via the assets record and `vertical_modules`; sweep Rust and seeds like S3a did; reservation modules visible only for stays.
- [BACKEND] S12 cleanup (last, only after parity passes with zero rows and the owner signs off): migrations 00121 to 00126: drop real estate columns on listings and listing_revisions, `property_types`, `property_type_offer_kinds`, `offer_kinds`, `city_offer_kinds`, `offer_search` plus its triggers and functions, old `listing_engagement` table; make `category_id` NOT NULL; remove `OFFER_KINDS` env switch and `Product` offer kind code; delete `announcements/facets`, `search`, `legacy_input`, `PublicOffer*`, `Dim`, `counts.rs`; redirect table for old URLs; remove `offer_kind` mirrors and legacy title_en/title_fr mirror columns only if readers are gone. Row count verification against the pre migration dump.

### Clients (start after the owner rebuild and `bun run generate` in `packages/api`)
- [CLIENT] First: swap C1's hand written types in `packages/types` to the generated ones where shapes match (keep app facing types), then fix every caller of renamed endpoints (`/offers` to `/listings`, `/offer-reports` to `/listing-reports`, `byKind` to `byListingType`, `offerKind` to `listingType`) in apps/web, owner, admin, mobile. Fix the pre existing mobile tsc error (`expo-clipboard`).
- [CLIENT] C2 web guest (Avito style per memory notes, city cookie, home at `/`): category tiles from the tree with counts, category pages with sub chips and schema driven filters in the query key format of plan 28.9, cards with three attributes and price model, detail with grouped attributes and category blocks (job apply, vehicle, property map), category scoped suggestions, new URL structure `/{city}/{category-path}` and `/{city}/{category-path}/{slug}-{id}` with redirects, sitemap index per city and top category, structured data per family, hreflang, schema driven posting wizard, region selector from `/api/public/regions`.
- [CLIENT] C3 owner app (mobile first, 375px): schema driven post create and edit with `useSchemaForm`, drafts with partial attributes, category picker, price model field, translations, per category plan limit screen (S8 endpoint), applications module for jobs (S9), reservations and calendar modules visible only for stays, seller dashboard filtered by category, assistant changes from S11.
- [CLIENT] C4 admin app: modules Categories (tree, reorder, enable per city), Attributes and groups (with form and filter preview), Option sets (dependent options, CSV import parsed client side), Category rules, Cities and regions, moderation queues by category and reports with category filter, taxonomy health, translation review queue, category scoped permissions UI (assign `moderation.category` grants), plans category limits, trust and verification, applications read only. Registry entries, icons, nav labels, routes.
- [CLIENT] C5 mobile (Expo): category browsing, schema driven filters and posting with `ui-native`, chat and notification deep links kept, shell navigation.
- [CLIENT] Locale files: `catalogAdmin`, `applications`, extend `catalogErrors`, wire index lines.

### Hardening
- [VERIFY] Parity and golden query runs (old versus new search), seeds on a clean database, load check with `scripts/generate-listings-load.sql` (200 000 listings, local dev only, owner approval first, relevance sort without text may need tuning), docs updates (architecture, announcements plan, parity ledgers, agent rules wording where they mention real estate only terms), regenerate client, type check everything.
- [VERIFY] Lead checks after every merge: `bunx tsc` in apps/web (tsconfig.json), apps/owner and apps/admin (`-p tsconfig.app.json`), apps/mobile, packages types, utils, hooks, session, ui-web, ui-native, i18n, theme. grep the diff for comments, hardcoded strings, `toLocaleString`, `Intl.NumberFormat`, raw select or input, files over 300 lines, and `bedrooms`, `property type`, `offer kind` inside the generic listing core.
- [VERIFY] Browser checks with the already running dev servers (check which app a port serves; passwords `Password1@`): home categories, one category page with filters, listing detail, posting a real estate listing, a vehicle and a job, the admin category editor, the owner post editor at 375px in English and French, dark mode, clean console. Few screenshots.
- [VERIFY] Walk the plan section 24 checklist item by item with evidence (pass, fail, blocked).
- [OWNER] Review: prohibited item lists (00091), commune and neighbourhood data (00080), ROOM and STUDIO nightly rental mapping (00095), price unit question (x100 versus whole CDF), vehicle make and model data, category enablement per city.

## 5. Known risks and open questions

- Nothing has been compiled. Expect a round of compile errors from cargo watch across S1 to S9. Highest risk: S4 (transaction deref coercions, QueryBuilder binds), S5 (async trait, SQL builders), S2 (city registry), S3a (dynamic rename loop, sqlx renames), S7 (partition SQL).
- Migrations are untested SQL generated by agents (S1 migrations were produced by a script). First restart may fail on a migration. A failed migration that rolled back can be fixed in place only if it never ran; otherwise add a corrective numbered migration.
- The new events table partitions by local `day`; sessions crossing midnight create a second row set.
- Rows with `offer_kind NULL` are not covered by `listings_one_live_per_property_kind_idx` (one live listing per property and kind): the exclusivity check runs in code only for new rows.
- `refresh_listing_search` lags for category, region and option label renames until the next write or a `listing_search_rebuild()`.
- Seed prices are stored x100 like legacy rows while attribute money is whole CDF: confirm and normalise before the clients show them.
- Category scoped access has no admin endpoint yet to assign grants (S1 note): C4 needs an endpoint (small backend task, tag [BACKEND]).
- Admin endpoints from S1 use platform scope only: a category scoped moderator cannot yet edit rules.
- Resume visibility gating call site in `public_listing_build.rs` is not applied yet (S9 note).
