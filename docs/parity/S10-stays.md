# S10 stays alignment

Status: backend rename and attachment written, read-checked only (cargo not run, owner compiles).

## Done

- Migration 00117: `ALTER TABLE stay_properties RENAME TO assets`. Constraints, indexes and triggers whose names start with `stay_properties` are renamed to `assets...` in a loop. Every function whose body mentions `stay_properties` is recreated from `pg_get_functiondef` with the new name (listing legacy mapping, backfill, parity report, search refresh, old offer search refresh). A final check raises if any function still mentions the old name.
- Migration 00118: `assets.category_id` (foreign key to `categories`), backfilled to `cat-travel-stays` for assets with stay units, rate plans or a listing under `travel-stays`, otherwise `cat-real-estate`. Default is `cat-travel-stays`. Index `assets_category_idx`. SQL function `asset_has_module(asset_id, module)` reads `vertical_modules` from the asset category.
- Rust and seeds: 88 occurrences of `stay_properties` replaced by `assets` (SQL strings and the media kind table name). No occurrence remains in `crates` or `seeds`.
- Seed `properties/20-asset-categories.sql` moves seeded assets that only back real estate listings to `cat-real-estate`. Registered at the end of `seeds/00-order.txt`.
- Other `stay_` tables keep their prefix (decision D-C4). Their foreign keys follow the table rename automatically.

## Added after the first pass

- `properties/module_gate.rs`: `require(pool, property_id, module)` calls `asset_has_module` and answers `ASSET_MODULE_UNAVAILABLE`. It guards `inventory/scope.rs` (owner and admin property scopes) and `pricing/scope.rs`, so rates, calendars, restrictions and unit types work only for assets whose category carries `RESERVATIONS`.
- `PropertyView.category_id` is returned, and `CreatePropertyInput.categoryId` is accepted (`cat-travel-stays` default, `cat-real-estate` allowed).

## Open

- Reservation holds and stay reviews are not gated by asset module; they reach the property through inventory and pricing lookups already gated.
- Clients: module registry visibility per asset category lands in client slice C5.
- Old migrations 00021 to 00103 still say `stay_properties`: applied history, untouched.
