# A1 owner rename parity

Slice A1 renames the Stay concept `host` to `owner` across the backend, the generated contract, the clients, seeds and the current specs. `MUNGINI_ANNOUNCEMENTS_PLAN.md` section 9 is the brief. This ledger records what moved, what was verified and what remains open.

## Vocabulary mapping

| Before | After | Note |
|---|---|---|
| `host` | `owner` | Entity, audience, module, route segment, table prefix |
| `hosts` | `owners` | Table and module |
| `host_id` / `hostId` | `owner_id` / `ownerId` | Column and wire field |
| `is_owner` / `isOwner` | `is_primary` / `isPrimary` | Member flag for the account that holds the entity |
| `HOST_OWNER` / `HOST_OWNER_PROTECTED` | `PRIMARY` / `PRIMARY_PROTECTED` | Preset code and protected-member error code |
| `host_ownership_transfers` | `owner_transfers` | Table |
| `HOSTS_TEAM`, `HOSTS_SETTINGS`, `HOSTS_REVIEW_APPLICATIONS` | `OWNERS_TEAM`, `OWNERS_SETTINGS`, `OWNERS_REVIEW_APPLICATIONS` | Permission constants; values become `owners.*` |
| `/api/host/...` | `/api/owner/...` | Audience prefix; `/hosts/...` resources become `/owners/...` |
| role `host` | role `owner` | `identity_users.role` value and JWT role |
| scope `HOST` | scope `OWNER` | `identity_grants` and `identity_member_overrides` |
| party `HOST` | party `OWNER` | `stay_claim_statements` |
| `apps/host` | `apps/owner` | Package `@mungini/host` becomes `@mungini/owner` |
| `HOST_BASE_URL` | `OWNER_BASE_URL` | Notification link base |
| French `hôte` | French `propriétaire` | UI copy only; French grammar forms handled by hand |

Excluded from the rename, as instructed: `localhost`, `hostname`, SMTP `EMAIL_HOST`, `MUNGINI_API_HOST_PORT`, `ghost` button variants, the npm dependency `hosted-git-info`, and the historical legacy documents under `docs/legacy-troq-stays/`.

## Database

Migration `00035_owner_rename.sql` is forward-only and uses `ALTER TABLE ... RENAME TO` and `ALTER TABLE ... RENAME COLUMN`, never drop and create. It renames eight tables, ten `host_id` columns, every primary key, foreign key, check and unique constraint that carried `host`, and the non-constraint indexes. No view references a renamed table; the schema has no views.

Migration `00037_owner_primary.sql` renames the member flag `owner_members.is_owner` to `is_primary`. Migration `00038_owner_outbox_values.sql` rewrites the outbox `event_type` column, the envelope `eventType`, audit `change_record` keys and notification delivery audiences and snapshot keys.

The same migration rewrites the persisted role, scope, claim party and permission values that the Rust now expects, and recreates the six check constraints that named `HOST`. Migration `00036_owner_values.sql` rewrites notification audiences and event keys, pending outbox aggregate types and payload `data` keys, and audit resource types and actions. Migration `00038_owner_outbox_values.sql` covers the outbox `event_type` column and envelope `eventType` that `00036` left behind, plus audit change payload keys and notification delivery audiences.

Before applying, the dev database was dumped to `backups/mungini_pre_owner_rename_20261128_2244.dump` and a data-only SQL copy. The first apply stopped on an ordering bug; the database was restored from the dump, the restore row counts matched the pre-rename counts, and then migrations `00032` to `00038` were applied in order with no error.

A separate rehearsal database was created and every migration `00001` to `00038` was applied in order, then every seed in `backend/seeds/00-order.txt` was loaded. Both steps passed, which proves the forward-only sequence and the renamed seed columns and values on a fresh schema.

Row counts after the rename match the dump:

| Before | After | Rows |
|---|---|---|
| `hosts` | `owners` | 9 |
| `host_members` | `owner_members` | 9 |
| `host_applications` | `owner_applications` | 5 |
| `host_application_documents` | `owner_application_documents` | 7 |
| `host_status_history` | `owner_status_history` | 1 |
| `host_ownership_transfers` | `owner_transfers` | 0 |
| `host_payout_accounts` | `owner_payout_accounts` | 0 |
| `stay_message_host_reads` | `stay_message_owner_reads` | 0 |

`pg_tables`, `pg_views`, `information_schema.columns`, `pg_constraint` and `pg_indexes` report no `host` name left in the public schema.

## Backend

| Area | Location | Status |
|---|---|---|
| Module | `domain/src/owners/` from `domain/src/hosts/` | done |
| Audience | `api/src/audience.rs` prefix `/api/owner` | done |
| Permissions | `kernel/src/permissions/names.rs`, `grants.rs`, `access.rs`, `OwnerId` in `ids.rs` | done |
| Role and scope | `identity/session_tokens.rs`, `session_view.rs`, `directory.rs`, `presets.rs` | done |
| Team flag | `identity/team.rs`, `owners/membership.rs`, `session_view.rs` use `is_primary` | done |
| Transfers | `identity/transfers.rs` writes `owner_transfers` and the `owner.transfer_*` events | done |
| Onboarding | `owners/onboarding/`, `owner_applications`, `owner_status_history`, `owner_application_documents` | done |
| Contact | `owners/contact.rs`, `identity/handlers_owner.rs` | done |
| Notifications | audience `owner`, event keys `.owner`, `OWNER_BASE_URL` | done |
| Billing, pricing, reviews, admin, inventory, reservations | table joins, route modules and handler names renamed | done |
| Seeds | `backend/seeds/**` insert `owners`, `owner_id`, `is_primary`, role `owner`, scope `OWNER`, permission `owners.*`, and `seed-owner-*` ids | done |
| Tests | test modules renamed with their code; `identity/team_tests.rs` moved out of `team.rs` | done |

File split to keep the 300 line rule: `owners/onboarding/admin.rs` was 363 lines, so `list_owners`, `change_owner_status` and their filter helper moved to `owners/onboarding/owner_admin.rs`; `identity/team.rs` was 311 lines, so its test module moved to `identity/team_tests.rs`. Both files are now under 300 lines.

## Clients and packages

| Area | Location | Status |
|---|---|---|
| Owner app | `apps/owner`, package `@mungini/owner` | done |
| App services, hooks, components, views, types | `apps/owner/src/**` | done |
| Admin app | `apps/admin/src/**`, `hooks/owners`, `views/owners`, `useOwners` | done |
| Guest web and mobile | renamed session, host and owner references | done |
| Generated contract | `packages/api/openapi.json`, `packages/api/generated.ts` | done: regenerated from the rebuilt API binary after the rename, 43,047 spec lines and 21,239 type lines |
| Session package | `packages/session` uses `owners`, `ownerId`, `isPrimary` | done |
| Locales | `packages/i18n/locales/{en,fr}`: `host*.ts` files become `owner*.ts`; object keys and copy renamed; French uses `propriétaire` | done |
| Module registries | owner and admin registries use `owners.*` permissions and `/owners` routes | done |

## Documentation

`AGENTS.md`, `MUNGINI_AGENT_RULES.md`, `MUNGINI_ARCHITECTURE.md`, `MUNGINI_MIGRATION_PLAN.md`, `docs/api-contract.md`, every `docs/parity/*.md` ledger and `scripts/cutover/TABLE-MAPPING.md` now use the owner vocabulary and the new paths. The ledgers `B1-identity-hosts.md` and `F3-host-app.md` were renamed to `B1-identity-owners.md` and `F3-owner-app.md` and every reference was updated. `MUNGINI_ANNOUNCEMENTS_PLAN.md` keeps the old and new terms because it defines the rename. `MUNGINI_STAY_INVENTORY.md` and `docs/legacy-troq-stays/` keep the legacy vocabulary because they describe TROQ Stay. `MUNGINI_AGENT_TASKS.md` keeps its historical rows and records this slice in the claims table.

## Checks

- `bun run typecheck` (all 15 workspaces: api, hooks, i18n, mobile, owner, admin, web, session, state, storage, theme, types, ui-native, ui-web, utils) passed with `tsc`, no build.
- `grep` over `backend/crates`, `backend/seeds`, `apps` and `packages` finds no `host` token outside `localhost`, `hostname`, `EMAIL_HOST`, `MUNGINI_API_HOST_PORT`, `ghost` and the npm dependency name.
- Locale key parity is enforced by the typed locale files and the i18n type check.
- Migration applied to the local dev database after a dump; row counts compared; schema grep clean.
- Rust was read-checked by the author. No `cargo` command was run by the agent. The owner's `cargo watch` rebuilt `backend/target/debug/mungini-api` at 23:01 after the rename and the API is listening on port 8080, so the workspace compiles.
- The API client was regenerated with `bun packages/api/scripts/generate.mjs` from the rebuilt binary and all 15 workspace type checks pass after it.

## Open

- Generated client: regenerated from the rebuilt binary. The regeneration also picked up endpoints that were already in the code but missing from the previous committed client (agreements, payout accounts and others). All workspaces type check against it.
- Local dev seed ids: the dev database still holds the pre-rename `seed-host-*` ids and the pre-rename English notification copy because seeds were loaded before the rename. A seed reload on a reset database is needed to align both with the seed files. Nothing at runtime depends on the id text; the stale copy is visible on notification rows until the reload.
- `OWNER_BASE_URL` replaces `HOST_BASE_URL`. None of the env examples defined the old variable, so the notification links fall back to the config default until the owner sets it.
- Live authenticated API requests and 375px English and French visual checks were not run. The running API now serves `/api/owner/...`.
