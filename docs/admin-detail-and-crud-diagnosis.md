# Admin detail pages, CRUD and analytics: diagnosis

Date: 06/12/2026. Scope: every sidebar item of `apps/admin`, the admin API in `backend/crates`, and the tracking that feeds the admin.

## 1. What the audit found

1. Lists are rich, details are thin. Most rows open a small dialog that repeats the columns of the row. Only properties, posts (listings), categories, option sets and chat have a real detail experience.
2. Management is incomplete. From the route matrix (245 admin endpoints) most reference data has create and patch only, owners and users have no update, no suspend flow on users, and nothing can be deleted or restored in a managed way.
3. There is no soft delete model. Deletion is a mix of status values (`REMOVED`, `ARCHIVED`, `DELETED`), `active` flags, and plain `DELETE FROM` on join and rule tables. There is no admin view of removed data and no permanent purge.
4. Analytics covers one thing: engagement on posts. Visitors, devices, sessions, searches, page and screen views, authentication and the mobile app are not observable from the admin.

## 2. Target model

### 2.1 Detail experience

- Page: a route `/<module>/:id` with header (identity, status, actions), tabs, and every field the backend holds for the record. Used for records that have relations, history or media.
- Drawer: a right drawer fetching `GET /<module>/{id}` for small reference records and for queue items that need a quick decision.
- Every detail screen has the same tabs when relevant: Overview, Fields (every column, read only unless editable), Relations, Activity (audit log and status history), Analytics (views, visitors, devices), Media, Danger zone (archive, delete, restore, purge).
- Every detail screen shows the record number, created and updated dates (dd/mm/yyyy), created by, last changed by, and the raw id with a copy button.

### 2.2 Delete model

Host side (owner app, mobile): "delete" and "archive" call the same soft delete. The response and the UI say the item was removed. The host never sees `deleted_at`, never sees a trash, and cannot restore.

Admin side:
- Every list has a segmented filter: Active, Archived, Deleted. `deleted=only` is an admin only query parameter.
- Restore is available on archived and deleted items.
- Permanent delete (purge) is available only on deleted items, needs the new permission `data.purge`, a confirm dialog that shows the record number and requires a checkbox (nothing is typed), is audited, and runs in one transaction with explicit child handling.
- One Trash screen in the sidebar lists deleted items of all types with type filter, deleted by, deleted on, retention countdown, restore and purge actions, and bulk purge.

Schema: add `deleted_at timestamptz`, `deleted_by text`, `deletion_reason text` to each soft deletable table, a partial index `WHERE deleted_at IS NULL`, and a shared SQL predicate constant `LIVE` used by every owner, guest and public query. State machine tables keep their status and also get `deleted_at` so a removed item can return to its previous status on restore.

Purge applies to every entity, finance and audit included, because admins are the guard of the platform and must be able to clean production. Safeguards instead of exclusions: only `data.purge` holders, a confirm dialog listing what will be removed (record number, children counts), one transaction with explicit child handling, and an immutable purge record (who, when, entity type, record number, child counts, reason) written to the audit log before the data goes. Purged ledgers and payments leave a tombstone row with totals so balances can still be reconciled.

### 2.2b Demo and test data purge

Development data reached production. Seed rows use `seed-*` ids (users, owners, properties, listings, offers, and the rest of `backend/seeds`). Reference data (cities, categories, attributes, amenities, report reasons, text pages, plans) is real and must stay.

- A Data cleanup screen (sidebar, `data.purge`) scans the city database and shows, per table, how many `seed-*` rows exist, grouped by entity type, with a dry run count of children that would go with them.
- Selection by checkboxes per entity type, then one confirm. The run is a background job with progress, executed in dependency order, resumable, and written to the audit log.
- Same tool offers a custom filter (created before a date, id prefix, owner) for non seed test records.
- Media in MinIO belonging to purged rows is deleted in the same job.
- Reference seeds are marked so the scan never lists them.

### 2.3 Analytics model

Existing:
- `devices` (anonymous id, platform, user link, city, locale, timezone, app version, kind, push token, first and last seen, linked at), `device_views`, `device_favorites`.
- `offer_engagement` (impression, view, dwell, gallery, scroll, share per session and offer, source, device kind), `offer_contact_reveals`, `offer_threads`.
- `stay_search_events`, `identity_auth_events`, `identity_login_attempts`, `owner_followers`.
- Admin `GET /api/admin/analytics` (engagement only) and the Statistics page.
- Web registers the device and sends post engagement. Mobile only has `services/device/device.api.ts` and sends no engagement.

Missing:
- A generic event pipeline: page view, screen view, session start and end, search query and filters, click, share, outbound link, error, app open, install, login, logout, signup, checkout steps.
- A sessions table with referrer, UTM, entry page, exit page, duration, country and region from the edge, user agent summary.
- Identity stitching: when a device is linked to a user, the admin must show the full timeline across anonymous and logged in time.
- Admin screens: live visitors, visitors and devices explorer, device detail with timeline, user detail with devices and timeline, per entity analytics (post, property, category, owner), search analytics (top queries, zero result queries), acquisition (sources), retention and cohorts, funnels, platform split (web, Android, iOS), app version adoption.

Proposed pipeline:
- `analytics_events` (id, device_id, session_id, user_id nullable, city_id, platform, event_type, route or screen, entity_type, entity_id, props jsonb, referrer, utm jsonb, ip_hash, region, created_at) partitioned by month, and `analytics_sessions`.
- `POST /api/public/analytics/events` batch, idempotent per event id, rate limited, accepts bearer or cookie session optionally. Client SDK in `packages/` used by web, owner, admin and mobile, with an offline queue on mobile.
- Rollup job to `analytics_daily` by dimension for fast dashboards; raw events kept 90 days, rollups kept forever.
- Admin read API under `/api/admin/analytics/...` with SQL aggregates only (rule 7).
- Consent stored per device and respected by the SDK.

## 3. Module by module

Legend: P = detail page, D = detail drawer, Q = keep as queue dialog. "Missing CRUD" lists what the backend and UI lack today. Delete column: S = soft delete with admin trash, V = void or cancel only, A = admin hard purge after soft delete.

### Platform

| Sidebar item | Today | Detail needed | Missing CRUD | Delete |
|---|---|---|---|---|
| Statistics | Engagement totals only | Replace by Analytics hub (section 4) | not applicable | not applicable |
| Dashboard | Owner revenue table | P per owner (links to owner page) | read only | not applicable |
| Reports | Summaries, owner table | drill down to owner and reservation pages | read only, export missing | not applicable |

### Operations

| Sidebar item | Today | Detail needed | Missing CRUD | Delete |
|---|---|---|---|---|
| Properties | List and detail page | P: all facts, units, rate plans, promotions, media, revisions, reservations, reviews, analytics, activity | update exists, no archive and delete UI, no restore | S, A |
| Posts (listings) | Queue and detail page | P: full content, attributes, media, revisions, reports, threads, contact reveals, engagement and device analytics, price history, activity | admin edit, remove, restore, purge | S, A |
| Post reports | List and dialog | D: reporter, post, owner, history, decision trail | decide exists, no reopen | not applicable |
| Plans | List and dialog | P: limits per category, subscribers, payments, revenue | create and patch exist, no archive | S |
| Plan payments | List and dialog | D: owner, plan, proof, decision trail | no detail endpoint, no void or refund | V |
| Assistant credits | Payments, movements, grant | D: payment with provider payload, ledger rows, owner | no manual reconcile | V |
| Assistant pricing | Pricing, packs, terms | D pack with sales history | pack archive and reorder exist, no delete | S |
| Assistant consumption | Owners and ledger | P owner: tasks, ledger, spend per day | read only plus adjust | V |
| Owner applications | List and dialog | P: applicant, documents with preview, decisions, timeline | delete or archive missing | S, A |
| Users | List and access drawer | P: profile, contact, sessions and devices, login history, owners, grants, posts, reviews, messages, analytics timeline | no update profile, no suspend or reinstate, no delete or anonymize, no create staff user | S (account lifecycle), A |
| Owners | List and status dialog | P: profile, logo, contact, members, properties, posts, reservations, payout account, trust, credits, plan, activity, analytics | no detail endpoint, no update, no create, no delete | S, A |
| Text pages | List and editor | D: versions, preview, both languages | no create, no delete, no version history | S |
| Owner agreement | Create, publish, retire | D: versions, acceptances count and list | no detail endpoint | V |
| Guests | List and drawer | P: profile, reservations, reviews, devices, wishlists, searches | no update, no delete | S, A |
| Calendar | Read only | link to reservation and property pages | read only | not applicable |
| Reservations | List and drawer | P: timeline, guest, owner, payments, commission, messages, cases, claims, review | cancel exists, no notes | V |
| Tasks | List and dialog | D: transitions history, assignee | no delete | S |
| Credits (stay) | Accounts, drawer | P owner credit: ledger, topups | adjust and topup exist | V |
| Settlements | List and drawer | P: items, payout, approvals, audit | create, approve, pay, fail exist | V |
| Amenities and groups | List and dialog | D: usage count, categories using it, properties using it | no delete (active flag only) | S, A |
| Catalog templates | List and drawer | P: media, capacity, rates, owners using it | patch exists, no delete | S, A |
| Categories | List and detail page | P: tree path, attributes, rules, amenities, cities, image, posts count, analytics | delete route exists, behaviour to verify, no restore | S, A |
| Attributes | List and dialog | D: mounts, categories using it, values usage | delete route exists | S, A |
| Attribute groups | List and dialog | D: attributes inside | delete route exists | S, A |
| Option lists | List and routes | P: options, usage by attributes | delete exists | S, A |
| Locations | List and dialog | P region: neighbourhoods, properties, posts | regions get and patch exist, no delete | S, A |
| Property types | List and dialog | D: usage, image | delete only for image | S, A |
| Property documents | List and dialog | D: usage | no delete | S, A |
| Report reasons | List and dialog | D: usage count | no delete | S, A |
| Moderation settings | Key value list | D: change history | patch only | not applicable |
| Search ranking | Settings page | D: preview of ranked results | put only | not applicable |
| Seller trust | List and dialog | P owner trust: strikes, events, limits, verification | strikes and limits exist | V |
| Reviews | Queue and dialog | D: review, reservation, reply, moderation trail | moderation only, no delete | S, A |
| Cases | List and drawer | P: evidence, timeline, assignees, reservation | create, assign, close, escalate exist | V |
| Listing reviews (queue) | Queue | D shared with Posts | decisions exist | not applicable |
| Claims | List and drawer | P: statement, evidence, decision, payout | exist | V |
| Messages | Inbox | already a thread view, add user and owner panels | create, assign, status exist, no delete | S, A |
| Message reports | List and dialog | D: transcript context | resolve exists | not applicable |
| Notifications | List | D: payload, delivery per channel | no templates admin, no broadcast | S |

### Missing sidebar items to add

| New item | Purpose | Backend today |
|---|---|---|
| Trash | Deleted items of every type, restore and purge | does not exist |
| Data cleanup | Purge demo and test data (`seed-*`) and custom filters | does not exist |
| Visitors and devices | Anonymous and logged in devices, timeline | `devices` table, no admin endpoint |
| Sessions and live | Current visitors, session explorer | does not exist |
| Search analytics | Queries, filters, zero results | `stay_search_events` partial |
| Audit log | Who changed what | `kernel::audit` writes, no admin read endpoint |
| Site settings | Global settings | `GET /settings`, `PATCH /settings/{key}` exist, no screen |
| Cities | City records and activation | endpoints exist, no sidebar item |
| Notification templates | Global message templates | no admin CRUD |
| Media library | All media across posts and properties, orphans | per entity endpoints only |
| Authentication events | Logins, failures, devices | `identity_auth_events`, no admin read |

## 4. Work packages, in order

1. Foundation: soft delete columns and `LIVE` predicate, `data.purge` permission, trash API, purge engine with child handling and tombstones, Data cleanup screen for `seed-*` data, shared Archived and Deleted segmented filter, shared detail page shell (header, tabs, activity, danger zone), audit read endpoint and Activity tab.
2. Tracking pipeline: events and sessions tables, ingest endpoint, SDK in `packages/`, wire web, owner, admin and mobile, device and user stitching, consent flag.
3. Analytics hub: replace Statistics with Overview, Live, Visitors and devices, Search, Acquisition, Retention, Platform, plus per entity Analytics tabs.
4. People: Owners detail and CRUD, Users detail and CRUD (suspend, reinstate, anonymize), Applications detail, Guests detail.
5. Content: Posts and Properties detail completion with edit, remove, restore, purge and analytics tabs, Post reports and Reviews detail.
6. Money: Plan payments, Assistant credits, Settlements, Reservations, Credits detail pages with void and reverse flows.
7. Reference data: categories, attributes, groups, option lists, amenities, property types, documents, report reasons, locations: detail drawers with usage counts, delete and restore, no orphan creation.
8. Operations: Cases, Claims, Tasks, Messages, Notifications, Text pages, Agreements detail and missing CRUD, new sidebar items (Site settings, Cities, Notification templates, Media library, Authentication events).

Each package ships backend endpoints, frontend, i18n (en and fr), seed data and the type check, one module at a time, with the owner app and mobile app delete calls switched to soft delete in the same package as their entity.

## 5. Decisions taken by default

- Soft delete everywhere a host can delete; hard purge only by admin, available on every entity including finance, with an audit record written first.
- Retention: deleted items stay until an admin purges them; no automatic purge, a configurable countdown label only.
- Raw analytics events kept 90 days, rollups kept forever, IP stored only as a salted hash.
- Detail pages for records with relations or history, drawers for small reference data.

## 6. Logs (next, after package 1)

The audit log is the next piece of work once the foundation lands. `kernel::audit` already writes entries; the work is an admin read API with filters (actor, action, entity type, record number, city, date range), an Audit log screen with detail drawer (before and after values, request id, IP hash, device), an Activity tab on every detail page, and coverage of every mutating endpoint so each action is recorded. Purge and restore actions are the first entries to be guaranteed.

## Package 1 status

Done: soft delete columns (migration 00143), backfill of existing removed listings and archived properties (00144), permissions data.trash and data.purge with the Data steward preset, FK graph purge engine with dry run, trash API (list, soft delete, restore, purge), data cleanup API (scan, preview, run), Trash and Data cleanup screens, move to trash on post and property detail pages, host removal paths now fill the deleted columns, demo trash rows in seeds/trash.

Not done in package 1: owners soft delete from the admin UI (no owner detail page yet), shared Active/Archived/Deleted filter, shared detail page shell, audit read endpoint and Activity tab (start of the logs work).
