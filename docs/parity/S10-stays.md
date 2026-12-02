# S10 stays alignment

Status: backend rename and attachment written, read-checked only (cargo not run, owner compiles).

## Done

- Migration 00117: `ALTER TABLE stay_properties RENAME TO assets`. Constraints, indexes and triggers whose names start with `stay_properties` are renamed to `assets...` in a loop. Every function whose body mentions `stay_properties` is recreated from `pg_get_functiondef` with the new name (listing legacy mapping, backfill, parity report, search refresh, old offer search refresh). A final check raises if any function still mentions the old name.
- Migration 00118: `assets.category_id` (foreign key to `categories`), backfilled to `cat-travel-stays` for assets with stay units, rate plans or a listing under `travel-stays`, otherwise `cat-real-estate`. Default is `cat-travel-stays`. Index `assets_category_idx`. SQL function `asset_has_module(asset_id, module)` reads `vertical_modules` from the asset category.
- Rust and seeds: 88 occurrences of `stay_properties` replaced by `assets` (SQL strings and the media kind table name). No occurrence remains in `crates` or `seeds`.
- Seed `properties/20-asset-categories.sql` moves seeded assets that only back real estate listings to `cat-real-estate`. Registered at the end of `seeds/00-order.txt`.
- Other `stay_` tables keep their prefix (decision D-C4). Their foreign keys follow the table rename automatically.

## Open

- Expose `category_id` on the property read model and gate the reservation, inventory, pricing and review endpoints with `asset_has_module(..., 'RESERVATIONS')` in the services. The schema view already returns `verticalModules` for the clients.
- Asset creation through the property service uses the column default. Pass the category explicitly once the create input carries it.
- Clients: module registry visibility per asset category lands in client slice C5.
- Old migrations 00021 to 00103 still say `stay_properties`: they are applied history and stay untouched.
