# Record numbering

Status: implemented in the numbering refactor. Migration `backend/migrations/00073_record_numbers.sql`, kernel module `backend/crates/kernel/src/numbering`.

## Format

`<record letter><city letter><five digits>`, with no year and no separators. The digits widen past 99 999 without changing the prefix.

- City letters: `G` for Goma (`GOMA`), `K` for Kinshasa (`KIN`).
- Record letters:

| Scope | Record | Letter | Example |
|---|---|---|---|
| RESERVATION | Reservation | R | RG00042 |
| POST | Post (annonce) | A | AK00007 |
| PROPERTY | Property | P | PG00003 |
| SETTLEMENT | Settlement (commission batch) | S | SG00003 |
| CASE | Claim or case | C | CK00011 |
| DOCUMENT | Messaging document | D | DG00120 |
| PLAN_PAYMENT | Plan payment | T | TG00005 |
| CREDIT_PURCHASE | Credit pack purchase | X | XK00009 |
| OWNER | Owner account | O | OG00002 |
| APPLICATION | Owner application | J | JK00004 |
| POST_REVISION | Post revision | V | VG00010 |
| CLAIM_STATEMENT | Claim statement | E | EG00006 |
| AMENDMENT | Reservation amendment | M | MG00002 |
| LEDGER_ENTRY | Credit ledger entry (agent and operator ledgers share one counter) | L | LG00100 |
| OPERATIONS_TASK | Operations task | Q | QK00003 |

## Storage

Each numbered table has `record_number bigint NOT NULL` with a unique index on `(city_id, record_number)`. The counter table `kernel_number_counters (scope, city_id, last_value)` holds the last issued value per scope and city and never goes down.

`claim_statements` gained a `city_id` column in the same migration, copied from its case.

## Issuing a number

Inside the same transaction that inserts the record:

```rust
let issued = kernel::numbering::issue(&mut tx, NumberScope::Reservation, city).await?;
```

`issued.value` is stored in `record_number`. `issued.display` is the string shown to people. The counter row is locked until the transaction commits, so a rollback also rolls back the counter, and the sequence has no gaps.

## Reading a number

Views expose the display string as `recordNumber` (camelCase JSON, type `string`). Build it with `kernel::numbering::format_for_city_code(scope, city_id, record_number)` or `format_number(scope, city, value)`.

The API responses no longer return the old `reference` (`STY-…`) or `CB-…` values. The columns stay in the database and are not read by any view.

## Clients

- Shared component `RecordNumber` in `@mungini/ui-web` shows the value in a monospaced style with a copy button. It takes a `value: string` prop and uses the `ui.recordNumber` locale keys.
- Mobile uses its own component in `apps/mobile/components/common/`.
- Every screen that lists or details one of these records shows `recordNumber`, with the copy button, in both English and French, checked at 375px.

## Backfill

Existing rows are numbered once, in creation order (`created_at`, then `id`) per city, inside the migration. Each counter is then set to the highest backfilled value. Seed rows must set `record_number` explicitly, with `seed-*` ids, unique per city.
