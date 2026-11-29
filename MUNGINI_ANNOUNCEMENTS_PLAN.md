# Mungini announcements plan

Status: draft, written 28/11/2026. Read with `MUNGINI_ARCHITECTURE.md`, `MUNGINI_MIGRATION_PLAN.md` and `MUNGINI_AGENT_TASKS.md`. Items marked (Q#) are open questions; the default is what agents build until the owner answers.

## 1. Direction

The Stay port is built on the Airbnb model: property, unit, rate plan, reservation, commission. The first product to launch is different: classified announcements in the style of Craigslist. The Airbnb style nightly rental comes later and must plug into what is built now without a rewrite.

Launch scope: owner app and admin app first. Guest web and mobile follow. Existing stay screens are hidden through the module registry and the product switch, never deleted.

## 2. Vocabulary

| Old term | New term | Meaning |
|---|---|---|
| host | owner | Any account that lists something: a property owner or an announcement owner. Generic. |
| host member | owner member | A teammate of an owner account. |
| property | property | The real-world asset. Gets a type: apartment, house, plot, room and others from the API. |
| listing | offer | What is advertised on a property. Has a kind. |
| guest | buyer or guest | The person browsing and contacting. Keep "guest" for nightly stays. |
| ad, announcement | post | What an owner publishes on a property. "Ad" is reserved for paid advertising, which is a separate future feature. The owner app route is `/posts`, the English UI word is "Post", and the French UI word stays "Annonce". The backend keeps the neutral name `offer`. |

## 3. Content model

A property is the asset. An offer is the ad on it. One property can carry several offers over time, and at once (Q1, default yes).

Offer kinds:

| Kind | Meaning | Price | Booking engine |
|---|---|---|---|
| `sale` | Apartment, house or plot for sale | One CDF price | none |
| `rent_long` | Monthly or long term rental | CDF per month | none |
| `rent_nightly` | Airbnb style stay | CDF per night | inventory, pricing, reservations, billing |

`sale` and `rent_long` are announcements: contact, moderation, expiry, renewal, reports. Only `rent_nightly` uses the parked stay modules. Per city configuration lists the enabled offer kinds. At launch: `sale` and `rent_long`.

Property types and their fields come from the API. A plot has no bedrooms or units, so type specific fields are optional and validated by type. Filters depend on kind and type: price, area, bedrooms, plot size, title or document type.

Categories are two levels: offer kind first, property type second. The existing category and template tables are reused and extended with an offer kind link.

## 4. Contact

- In-app messaging: a buyer opens a thread from the ad. Reuses the guest message and inbox code.
- WhatsApp reveal: the owner stores a WhatsApp number. It is never in public list or detail payloads. A signed-in buyer calls a reveal endpoint. The server logs each reveal, which also gives a contact count per ad.

## 5. Posting plans and quota

- Free plan: one active ad per owner.
- Paid plans: more active posts, priced by number of posts. Shape (Q2): default is tiered packs (for example 5, 10, 25 active posts) with a monthly CDF price, editable by admin.
- Data: a plans table (name, active ad limit, price in CDF, period), an owner subscription or credit balance, and a ledger.
- Enforcement: the publish service checks the quota on the server. The UI only displays it.
- Payment (Q3, D5): default is a manual top-up approved by admin until a provider is chosen. The existing `billing` credits ledger carries balance and history. Commission stays parked.

## 6. Product switch

- Backend: a `product` configuration lists enabled offer kinds. Route registration, jobs and OpenAPI follow it. Stay only routes are not registered when `rent_nightly` is off.
- Clients: the module registry (`src/modules/registry.ts`) in owner, admin and web filters modules by the same flag. No hardcoded nav changes.
- Parked modules keep their code and migrations: `inventory`, `pricing`, `reservations`, `billing` commission, stay parts of `guests` and `reviews`.

## 7. Owner verification (Q4)

Default: reuse the host onboarding documents flow. Owners of sale and rent ads can attach proof of ownership or authority. Admin reviews it. Verification is optional at launch and shows as a badge. Change to mandatory only if the owner decides so.

## 8. Backend

New module `domain/src/announcements`, one file per concern: `types`, `queries`, `service`, `validators`, `handler`, `messages`, `routes`.

Holds: offers, offer status (draft, pending, live, paused, expired, removed), expiry and renewal, contact requests and reveals, reports, search and filters in SQL, paging with totals.

Touches, with ownership kept (writes are owned):
- `properties`: type and optional fields.
- `identity` and `hosts` renamed to owners.
- `billing`: plans, quota and ledger entries.
- `notifications`: new templates for message received, offer approved or rejected, offer expiring, quota reached.
- `admin`: moderation queue, reports, plans, owner verification.
- `jobs`: offer expiry and renewal reminders.

New permissions in `kernel`, shaped `<domain>.<action>`: `offers.read`, `offers.write`, `offers.publish`, `offers.moderate`, `plans.read`, `plans.write`, `owners.read`, `owners.write`, `reports.read`, `reports.decide`. The rename slice converts the existing `hosts.*` constants.

## 9. Owner rename

First slice, run alone because it touches almost every file.

1. Dump the local dev database into `backups/`.
2. Migration, forward-only, `ALTER TABLE ... RENAME` and `RENAME COLUMN`, never drop and create. Recreate any view that references renamed tables in the same migration. Verify row counts per table against the dump.
3. Rust: modules, types, queries, routes (`/hosts/...` to `/owners/...`), permission constants, notification event keys, seeds.
4. Regenerate the API client and types.
5. Apps: `apps/host` becomes `apps/owner`, routes, services, hooks, components, locales (`en` and `fr` keys and text), registry entries.
6. Docs and parity ledger rows renamed.
7. Check: `bunx tsc` in each workspace. Rust is read-checked only.

Public URLs that matter for SEO do not change because of internal renames.

## 10. Owner app screens (mobile first, 375px)

- Ads list: server paged, row number, title, price, status, kind filter.
- Ad editor: property type, offer kind, bilingual content, photos, price, area and type specific fields, publish and pause.
- Messages inbox.
- Plan and quota: current plan, active ads used, upgrade, ledger.
- Profile: WhatsApp number, contact, verification documents.
- Team (existing, renamed).

## 11. Admin app screens

- Offer moderation queue: reuse the listing review flow (live versus proposed, approve, request changes, reject).
- Reports queue.
- Plans and prices.
- Owners, with verification review and manual top-up approval.
- Existing catalogs: categories, property types, amenities, templates.
- Dashboard aggregates by offer kind, in SQL.

## 12. Order of work

| Step | Slice | Depends on |
|---|---|---|
| 1 | Owner rename (backend, then clients, locales, docs) | none |
| 2 | Property types and offer kinds: migrations, categories, optional fields, product switch | 1 |
| 3 | `announcements` module, contact and WhatsApp reveal | 2 |
| 4 | Plans, quota and ledger | 3, Q2, Q3 |
| 5 | Owner app screens | 3, 4 |
| 6 | Admin app screens | 3, 4 |
| 7 | Guest web browse, search and detail | 3 |
| 8 | Mobile | 7 |
| 9 | `rent_nightly` switched on | later phase |

Steps 5 and 6 run in parallel after the API client is regenerated. Each step has a parity ledger in `docs/parity/` and seed data for every status and edge case: free owner at quota, paid owner, expired offer, pending and rejected offer, reported offer, plot, apartment, house, long rental, revealed contact.

## 13. Open questions

| Q | Question | Default |
|---|---|---|
| Q1 | Can one property carry several offers at once or over time | yes |
| Q2 | Paid plan shape | tiered packs, monthly CDF price |
| Q3 | How owners pay | admin approved manual top-up |
| Q4 | Mandatory ownership documents | optional badge |

## 13a. Decisions taken for this build

The defaults above are followed. These shape decisions are recorded so every slice builds the same thing.

| Topic | Decision |
|---|---|
| Category levels | A new `offer_kinds` catalog is the first level (`sale`, `rent_long`, `rent_nightly`) and a new `property_types` catalog is the second level (`PLOT`, `HOUSE`, `APARTMENT`, `ROOM` and more as seeds). `stay_accommodation_categories` stays the Stay room category catalog and keeps its template link; it is not reused as the property type catalog because a plot is not an accommodation category. The admin catalog screens manage both catalogs. |
| Type specific fields | `property_types` declares which fields apply through a `fields` array. `PLOT` has area and document type, no bedrooms and no units. `HOUSE` and `APARTMENT` have bedrooms, bathrooms and area. Fields are nullable on the property row and validated by type in the service, never by the database alone. |
| Per city kinds | `city_offer_kinds` holds `city_id`, `offer_kind` and `enabled`. Products are resolved from this table with a config default of `sale` and `rent_long`. |
| Product switch | `OFFER_KINDS` in the kernel config lists the process level enabled kinds. `GET /api/public/product` returns the enabled kinds, the property types per kind and the client module flags. The API registry merges Stay only modules only when `rent_nightly` is enabled. Clients filter the same modules from this endpoint. |
| Offer photos | An offer has its own media rows. A property can carry a sale offer and a long rental offer with different photos. |
| WhatsApp | The number lives on the owner profile (`owners.whatsapp_number`). It is never selected into a public payload. A signed in buyer calls `POST /api/guest/offers/{offerId}/contact`, the service writes an `offer_contact_reveals` row and returns the number. |
| Quota | The publish service counts live and pending offers for the owner in SQL and compares it with the active plan limit. The client never decides. |
| Plans | `posting_plans` holds admin editable CDF prices and active post limits. Owner purchases are manual top-up requests approved by admin. Balance and movement history reuse `stay_credit_accounts` and `stay_credit_entries`; commission stays parked. |
| Verification | Ownership documents reuse the onboarding document flow and show as an optional badge at launch. |

## 13b. Announcements data model

One property can carry several offers. Only one offer per property and offer kind may be live at a time; the rest are drafts, paused or expired. This is enforced with a partial unique index, not in the client.

| Table | Holds |
|---|---|
| `offers` | id, city_id, owner_id, property_id, offer_kind, status, bilingual title and description, price_cdf, price_period (ONE_TIME, MONTH, NIGHT), area_sqm, plot_area_sqm, bedrooms, bathrooms, rooms, document_type, expires_at, published_at, paused_at, removed_at, moderation reason and guidance, version, timestamps |
| `offer_media` | id, offer_id, position, is_cover, bilingual alt text, storage key, mime type, size, status |
| `offer_threads` | id, city_id, offer_id, owner_id, buyer_user_id, created_at, last_message_at, unique (offer_id, buyer_user_id) |
| `offer_messages` | id, thread_id, sender_role BUYER or OWNER, sender_user_id, body, created_at, read_at |
| `offer_contact_reveals` | id, city_id, offer_id, user_id, revealed_at. One row per reveal; the contact count per ad is `COUNT(*)` |
| `offer_reports` | id, city_id, offer_id, reporter_user_id, reason_code, note, status OPEN, REVIEWED, DISMISSED, resolved_by, resolved_at, created_at |
| `owners.whatsapp_number` | E.164 number on the owner profile. Never selected into a public payload |

Status flow: `DRAFT` → `PENDING` → `LIVE`, `REJECTED` or `CHANGES_REQUESTED`; `CHANGES_REQUESTED` → `PENDING`; `LIVE` → `PAUSED`, `EXPIRED` or `REMOVED`; `PAUSED` → `LIVE`, `EXPIRED` or `REMOVED`; `EXPIRED` → `PENDING` on renewal. Every transition is a service function with a typed error code, an audit entry and an outbox event.

Expiry default is 30 days from publication. The daily job marks `LIVE` offers whose `expires_at` has passed as `EXPIRED` and queues an `offer.expired` event. A reminder runs at 7 days before expiry. Renewal moves an expired offer back to `PENDING` with a new expiry, so moderation sees it again.

Contact: the buyer starts a thread from the ad. The thread and messages belong to the announcement module; they do not reuse reservation messages. The WhatsApp reveal is `POST /api/guest/offers/{offerId}/contact`, signed in only, writes an `offer_contact_reveals` row in the same transaction, and returns the number. Public list and detail payloads have no owner phone, no WhatsApp and no contact email.

Moderation reuses the listing review shape: admin sees live versus proposed content, then approves, requests changes with a reason code and guidance, or rejects. Reports are a separate admin queue.

## 13c. Plans and quota model

Plans are CDF priced and admin editable. The default shape is tiered packs measured by active ads.

| Table | Holds |
|---|---|
| `posting_plans` | code, bilingual name, active_ad_limit, price_cdf, period_days (30 default), sort_order, active, timestamps. The free plan is code `free`, limit 1, price 0, and is not deletable |
| `owner_plan_assignments` | id, city_id, owner_id, plan_code, starts_at, ends_at, status ACTIVE/EXPIRED/CANCELLED, source (FREE, PURCHASE, ADMIN), created_by, created_at. One ACTIVE row per owner |
| `plan_purchase_requests` | id, city_id, owner_id, plan_code, amount_cdf, status PENDING/APPROVED/REJECTED/CANCELLED, payment_ref, note, requested_by_user_id, decided_by_user_id, decided_at, created_at |

Balance and history reuse `stay_credit_accounts` and `stay_credit_entries`. Admin approval of a top-up adds a credit entry; buying a plan debits the balance into the same ledger with a plan reference. An owner with no assignment is on the free plan. An expired assignment falls back to free.

Quota: the publish service counts the owner's offers in `LIVE` and `PENDING` in SQL and compares the count with the active plan limit before a submit or resume. One active ad per owner on free. The check is a single billing function called inside the announcement transaction; the client only displays the numbers. Admins can override by assigning a plan with an expiry.

Payment: no provider at launch. The owner requests a plan, admin confirms the money was received and approves, which writes the ledger entries and the assignment. A rejected request keeps a reason. Every approval and rejection is audited and notifies the owner.

Permissions: `plans.read` and `plans.write`; owner reads its plan and ledger with `plans.read`, admin manages with `plans.write`. Plan approval also needs `billing.approve_payouts` or a dedicated `plans.approve`; use `plans.write` for the first release.

## 14. Rules that stay

No comments in code, files at most 300 lines, every string in `en` and `fr`, dates dd/mm/yyyy, CDF only, server paging with a row number column, no ids typed by users, owner app checked at 375px in both languages, no `cargo` runs, `bunx tsc` for frontends, no builds, no deploys.
