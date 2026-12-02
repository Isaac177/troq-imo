# S11 assistant

Status key: done means written and read-checked only, open means waiting on the owner or another slice.

| Item | Where | Status |
|---|---|---|
| Migrations 00119, 00120: task category, category profiles, photo attributes, evidence and step renames | `backend/migrations` | done |
| Tools renamed: `create_listing_draft`, `update_listing_draft`, `submit_listing`, `get_listing_readiness`, `get_property_listings` | `agent/src/tools` | done 02/12/2026 |
| New tools: `search_categories`, `get_category_schema`, `list_option_values` | `tools/catalog.rs` | done 02/12/2026 |
| Writes use the generic create and update inputs, no `announcements::legacy_*` | `tools/write.rs`, `listing_input.rs` | done 02/12/2026 |
| Evidence from `fact` flags of the effective schema, photo evidence from `agent_photo_attributes` | `fact_specs.rs`, `evidence.rs`, `tools/listing_guard.rs` | done |
| Photo analysis per category (focus text, allowed fact keys, facts stored as observations) | `tools/photos.rs`, `observation_queries.rs` | done 02/12/2026 |
| Minimum description words per category profile | `tools/description_length.rs` | done 02/12/2026 |
| Prompt built for any category | `prompt.rs` | done 02/12/2026 |
| Evidence replacement and clearing on attributes and price | `replacement.rs`, `service.rs` | done 02/12/2026 |
| Field assist context accepts attribute keys | `field_assist_types.rs` | done 02/12/2026 |
| Modules `fact_specs`, `category_queries`, `option_queries` declared | `lib.rs` | done 02/12/2026 (were not compiled in) |
| Eval cases for vehicles, electronics, real estate, job, service guards | `evals/agent/guards.json` | done, not run |

## Open

| Item | Owner |
|---|---|
| `suggest_price_range` tool (needs the price median query from moderation exposed) | backend |
| Eval harness still scores the real estate shape (`offerKind`, `areaSqm`): `evals/agent/types.ts`, `observe.ts`, `score.ts`, `cases.json` | backend |
| Region is evidence only: the tool does not resolve `regionName` to a `regionId` | backend |
| Property drafts still use real estate property types until S10 | S10 |
| Owner app HTTP shape: agent routes unchanged, evidence field paths are now attribute keys, tool step names renamed | client slices |
| Compile and test run, evals not run | owner |
