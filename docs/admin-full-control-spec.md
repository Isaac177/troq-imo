# Admin full control spec

The admin app is the guard of Mungini. An administrator must be able to see everything about any record, change it, remove it, bring it back and, when needed, erase it for good. This file is the working contract for that refactor. It replaces nothing in `admin-detail-and-crud-diagnosis.md`; it extends it with the decisions made on 06/12/2026.

## 1. Rules that never change

1. Every record that has an identity gets a full detail page, opened on click from its list. Small records get a drawer.
2. A detail page shows every piece of information the database holds about that record, read from the whole database (all linked tables), not only the row itself.
3. A detail page has an Activity part: what the record did and what was done to it (see section 4).
4. Hosts never delete for good and never know a delete is soft. Admins see soft-deleted items, can restore them, and can purge anything, finance and audit included, because demo data reached production.
5. Lists paginate on the server with a "#" column. Sections inside a detail page paginate on the server too. Totals come from SQL aggregates.
6. Every user-facing string goes through i18n (`en` and `fr`). Dates display dd/mm/yyyy. Money is CDF.
7. No ids typed by hand. Selectors only.
8. Phone first: every page is checked at 375px.
9. Rust is never compiled by the agent. The owner rebuilds and runs `bun run generate`.

## 2. Detail page anatomy

Every full detail page uses the same shell.

- Header: avatar or logo, name, record number, status, deleted badge when soft deleted, main actions (edit, move to trash, restore, purge).
- Summary strip: 4 to 6 compact figures (counts and totals that matter for this record).
- Tabs, in this order: Overview, the data tabs of the entity, Activity, Audit.
- Overview: every field of the record, grouped, with copy buttons on ids and references.
- Data tabs: one tab per linked collection. Each is a compact paged table with a "#" column.
- Activity tab: the behaviour of the record (section 4).
- Audit tab: every audited change on this record, who, when, what changed, why.
- Danger zone (admin only): move to trash, restore, purge with dry-run counts.

Backend contract for a detail page:

- `GET /api/admin/<entity>/{id}/overview`: the record, its summary figures and the counts of every tab.
- `GET /api/admin/<entity>/{id}/<section>`: one paged endpoint per tab (`page`, `pageSize`, filters in SQL).
- `GET /api/admin/<entity>/{id}/activity`: paged activity feed.
- `GET /api/admin/<entity>/{id}/audit`: paged audit records.

## 3. Sidebar grouping

The sidebar is too long. Items move under collapsible parents. A parent shows when at least one child is allowed for the admin. A parent opens by default when the current route is one of its children. Children keep their own routes and permissions.

| Parent | Children |
| --- | --- |
| Overview | Dashboard, Statistics, Reports |
| People | Owners, Users, Guests, Applications, Seller trust |
| Listings | Posts, Post reports, Listing reviews, Properties |
| Stays | Reservations, Calendar, Cases, Claims, Reviews, Tasks |
| Money | Plan payments, Plans, Assistant credits, Assistant pricing, Assistant consumption, Credits, Settlements |
| Messaging | Messages, Reported messages, Notifications, Notification templates |
| Catalog and rules | Categories, Attributes, Attribute groups, Option sets, Amenities, Property types, Document types, Catalog, Locations, Report reasons, Moderation settings, Search ranking |
| Content | Text pages, Agreements, Media library |
| Insights | Visitors and devices, Sessions and live, Search analytics, Favourites and likes |
| System | Audit log, Authentication events, Trash, Data cleanup, Site settings, Cities |

Rules: no parent with a single child (that child stays at the top level), group labels are short, the collapsed state is remembered per admin, the sidebar search finds children inside closed parents.

## 4. Activity model (analytics per record)

Activity is the behaviour data attached to a record. It is shown in the Activity tab of the detail page and aggregated in Insights.

### 4.1 User activity (people, guests, sellers)

- Presence: last seen (dd/mm/yyyy and time), online now, first seen, total sessions, total time, average session length, last device, last IP country and city.
- Devices: every device with platform (web, iOS, Android), browser or app version, first and last seen, push enabled, logged-in or anonymous history.
- Visits: pages and screens viewed with counts per page, per day, per week, most visited categories, most visited posts, most visited properties, most visited sellers.
- Views: every post and property viewed, how many times, last time, time spent when known.
- Favourites: every item added to favourites, when, current state, removed ones, favourites per category.
- Likes and follows: sellers followed, posts liked, searches saved.
- Searches: queries, filters used, results counts, clicks from results, searches with no result.
- Contact: contact reveals, calls, WhatsApp opens, messages started, messages sent, replies.
- Reports: reports filed, reports received, outcome.
- Transactions: reservations, payments, reviews written, cases opened.
- Authentication: logins, failed logins, OTP requests, password changes, sessions revoked, devices registered.
- Notifications: sent, delivered, opened, preferences.
- Funnel: signup date, source, first action, first contact, first booking.
- Risk: strikes, limits, flagged content, duplicates, suspicious logins.

### 4.2 Owner activity

- Presence: last login of every member, last post published, last reply, response time and rate.
- Business performance: views, contact reveals, favourites received, messages, conversion to reservation, per post and per property, per day.
- Assistant: tasks run, credits consumed, last use.
- Operations: posts created, edited, paused, removed, renewed; photos uploaded.
- Money: plan changes, payments, top-ups, settlements.
- Trust: reports, strikes, reviews.

### 4.3 Post and property activity

- Views, unique visitors, devices split (web, iOS, Android), logged-in versus anonymous, traffic by day and by hour, by source.
- Favourites (who, when), shares, contact reveals (who, when), messages, reports.
- Search impressions and positions, clicks from search.
- Moderation timeline and revisions.

### 4.4 Platform activity (Insights)

- Visitors and devices: daily and monthly visitors, new versus returning, logged-in versus anonymous, web versus mobile, platform and version split, countries and cities.
- Pages: views per page and screen, entry and exit pages, bounce, time on page.
- Sessions and live: who is online now, active sessions, last 24 hours.
- Search analytics: top queries, no-result queries, filters used, conversion.
- Favourites and likes: most favourited posts, properties, sellers, categories; trends.

### 4.5 Data pipeline needed

Existing: devices, device views, device favourites, listing engagement, stay search events, identity auth events.

To add:

- `activity_events` (anonymous device id, user id when known, platform, app version, event type, target type, target id, path or screen, referrer, city, country, created at), written by a single public ingestion endpoint used by web and mobile, batched, rate limited, no personal data beyond ids.
- `activity_sessions` (device, user, started, last seen, ended, pages count), updated by a heartbeat.
- Daily roll-up tables for fast dashboards. Raw events pruned by an admin-controlled retention setting.
- Mobile app sends the same events as web (today only the web sends engagement).
- A device is linked to a user at login, and the link is kept so anonymous history joins the account.

## 5. Per entity specification

For each: tabs, then what the Overview must contain. Every tab is a paged table. Activity and Audit tabs always exist and are not repeated.

### People

**Owners**
- Overview: logo, display name, legal name, status and status history, city, contact phone and email, WhatsApp, guest contact, description, plan, verification, agreement acceptances, created by, commission rate, payout state.
- Tabs: Members (role, status, last login), Applications and documents, Properties, Posts, Reservations, Reviews received, Plan and plan payments, Assistant (balance, purchases, movements, tasks), Commission credits and top-ups, Settlements and payouts, Payout accounts, Transfers of ownership, Trust (verification, strikes, limits), Reports received, Chats and cases.
- Activity: section 4.2.

**Users**
- Overview: avatar, name, email, phone, status, language, city, created, last seen, roles and every permission grant with scope, verification, notification preferences.
- Tabs: Memberships, Owner applications, Posts, Reservations as guest, Reviews written, Favourites, Views, Searches, Followed sellers, Reports filed, Reports received, Chats, Devices and sessions, Authentication events, Notifications, Credits.
- Activity: section 4.1.

**Guests**: Overview (profile, contact, first and last booking, lifetime spend), tabs Reservations, Payments, Reviews, Cases, Messages, Favourites, Views, Reports.

**Applications**: Overview (applicant, business details, decision, reviewer, reasons), tabs Documents with preview, Timeline, Resumes, Created owner, Applicant history.

**Seller trust**: Overview (score, verification, limits), tabs Strikes, Events, Posts, Reports against, Moderation outcomes.

### Listings

**Properties**: Overview (all fields, address, map, policies, check-in and out, verification, publication, owner, category), tabs Photos, Amenities, Documents, Unit types and units, Revisions with diff, Posts, Reservations, Calendar, Reviews, Cases, Claims, Moderation, Messages.

**Posts**: Overview (title and description EN and FR, category path, every attribute value, price, location, seller, linked property, status, promotion and ranking), tabs Media, Revisions with diff, Moderation checks and flags, Reports, Threads and messages, Contact reveals, Favourites (who), Views (who and device), Engagement charts, Promotions.

**Post reports**: Overview (reporter, reason, free text, snapshot), tabs Other reports on this post, Seller history, Decisions.

**Listing reviews**: Overview (live versus revision), tabs Checks, Reviewer notes, History.

### Stays

**Reservations**: Overview (guest, property, unit, dates, price breakdown, commission, status), tabs Payments, Messages, Cancellations and amendments, Cases, Review, Settlement line, Guests.
**Cases and Claims**: Overview (parties, amount, status), tabs Evidence, Messages, Timeline, Linked reservation, Resolution.
**Reviews**: Overview (rating breakdown, text, reply), tabs Reservation, Author history, Moderation.
**Tasks**: Overview (type, assignee, due), tabs Related record, History.

### Money

**Plan payments**: Overview (payer, plan, provider, reference, amount, status), tabs Provider payloads, Timeline, Refunds, Owner effect.
**Assistant credits**: purchase page (provider payload, timeline, ledger entry) and movement page (source, balance before and after).
**Assistant consumption**: owner page with ledger, tasks (inputs, outputs, cost), balance history.
**Plans**: Overview (limits, price), tabs Subscribers, Payments, Revenue.
**Credits and Settlements**: every entry and line, linked reservations, owner, payout state.

### Messaging

**Messages**: full conversation, participants, attachments, linked post or reservation, reports.
**Reported messages**: the report, the message in context, both users' history.

### Catalog and rules

Every definition (categories, attributes, groups, option sets, amenities, property types, document types, report reasons, locations) gets a page with the EN and FR content, the full usage list (posts, properties, owners using it, with counts and a paged list), children, and change history. Deleting something in use shows the dependants and offers replace-then-delete.

### Content

**Text pages and Agreements**: all versions and languages, preview, acceptance list with who and when.

### New items to add (not asked, needed for full control)

- **Audit log**: global feed of every audited action, filter by actor, resource type, action, date, city; opens the record.
- **Authentication events**: logins, failures, OTP, password resets, with device and location.
- **Sessions and live**: who is online, revoke a session, revoke all sessions of a user.
- **Site settings**: global switches (maintenance mode, feature flags, limits, retention of raw analytics).
- **Cities**: city list, timezone, status, per-city figures.
- **Notification templates**: edit every template in EN and FR with preview and test send.
- **Media library**: all uploaded files, who uploaded, where used, orphan files, delete files.
- **Impersonation (view as)**: read-only view of what a user or owner sees, audited.
- **Bulk actions** on every list: select, export, trash, restore.
- **Export** (CSV) on every list and on every detail tab.
- **Global search** in the admin header across owners, users, posts, properties, reservations by name, number, phone, email.
- **Notes**: private staff notes on any record, shown on its page.
- **Tags and flags**: staff labels on records (vip, watch, fraud), filterable in lists.
- **Saved filters** per admin.
- **Health page**: queue sizes, failed jobs, failed payments, webhook failures, storage usage.
- **Data cleanup**: already built; extend to any prefix and to orphan finding.

## 6. Soft delete in lists

Every list has a shared state filter: Active, Archived, Deleted. Deleted rows show who removed them, when and why. The Trash page lists every soft-deleted record across entities. Restore returns the record to the status it had.

## 7. Permissions

- Reading a detail page needs the entity read permission. Activity needs `analytics.read`. Audit needs `audit.read`.
- Trash and restore need `data.trash`. Purge needs `data.purge`.
- New: `users.activity.read` for personal activity of users, kept separate because it is sensitive. Every read of a user activity page is audited.

## 8. Work order

1. Sidebar grouping with collapsible parents (shell only, no route changes).
2. Detail shell (header, tabs, summary strip, danger zone) as shared components and hooks.
3. Activity pipeline: tables, ingestion endpoint, web and mobile senders, roll-ups.
4. Owners detail page (first full example, backend sections plus UI).
5. Users detail page with full activity.
6. Properties and Posts detail pages.
7. Applications, Guests, Seller trust.
8. Reservations, Cases, Claims, Reviews, Tasks.
9. Money pages.
10. Messaging pages.
11. Catalog and rules pages.
12. Insights pages, Audit log, Authentication events, Sessions.
13. New system items (settings, cities, templates, media library, health).
14. Cross cutting: bulk, export, global search, notes, tags.

Each step ends with: seeds so the page is not empty, i18n en and fr, `bunx tsc` clean, a list of changed services and manual steps.

## 9. Definition of done for a detail page

- Every column and every linked table of the record appears somewhere on the page.
- Every tab paginates on the server and shows a "#" column.
- Activity and Audit tabs work and have seed data.
- Soft delete, restore and purge work from the page.
- Checked at 375px in English and French.
- No hardcoded text, no comments, files under 300 lines, logic in hooks.

## Pipeline status

Built: migration 00145 (activity_sessions, activity_events, activity_daily, activity_daily_search, activity_settings, activity_rollup_day), public batched ingestion POST /api/public/activity/events (50 events per batch, 300 per device per minute), hourly summarise and prune triggered by ingestion, admin endpoints under /api/admin/insights (visitors, live, search, favourites, sessions, retention, maintenance), web and mobile senders through the shared tracker in packages/session, Insights sidebar group with four pages, user activity sections (timeline, screens, search terms, visits) and post activity events. Anonymous history joins an account through devices.user_id, set when the device is linked at login. Seed: seeds/activity/01-activity-events.sql.

Not built: summarised terms older than the retention window beyond the top 20. The other gaps are listed under Leftover from the refactoring.

## Detail pages status

Built (work order items 4 to 8): Owners, Users, Properties, Posts, Applications, Guests, Seller trust, Reservations, Cases, Claims, Reviews, Tasks. Money pages started (item 9): Plan payments (backend `money_detail/plan_payment`, route `/plan-payments/:id`, decision dialog reached with the Decide button) Assistant credit purchases (`money_detail/credit_purchase`, route `/assistant-credits/purchases/:id`, replaces the old read-only dialog) and Assistant credit movements (`money_detail/credit_movement`, route `/assistant-credits/movements/:id`, with balance before and after) and Assistant consumption owner page (`agent/src/consumption_detail`, route `/assistant-consumption/owners/:id`, replaces the old history drawer, keeps the adjust action) and Plans (`money_detail/plan`, route `/plans/:id`, subscribers, payments, revenue by month, category limits, audit; Edit opens the existing form on the list), Settlements (`money_detail/settlement`, route `/settlements/:id`, lines with linked reservations, payout account masked, Manage opens the existing drawer) and Credit accounts (`money_detail/credit_account`, route `/credits/owners/:id`, entries, top-ups, rate history, settlements, audit). Each has a backend overview and sections module, a frontend detail page on the shared record detail framework, list rows that open the page, and en and fr text. Cases and claims keep their decision drawers behind a Manage button that needs `properties.moderate`. Code values (case type, task type, priority, role, party) are translated through the `code` column kind and the `codes` list in each namespace. Messaging pages (item 10): Conversations (`chat_detail/conversation`, route `/messages/conversations/:id`, reached with the Details button in the support inbox; messages, reports, audit; Open thread returns to the inbox) and Reported messages (`chat_detail/report`, route `/message-reports/:id`, the conversation with the reported message flagged, reporter and reported history, messages sent by the reported user; Resolve reopens the existing dialog). Chat actions write no audit records yet, so the audit tabs stay empty until they do. Seeds for the stay pages are in seeds/reservations/11-detail-coverage.sql.

## Leftover from the refactoring

To be added later.

Work order items not started:
- 10. Messaging pages are done.
- 9. Money pages are done. Plan payments have no provider payload or refund tabs because payments are manual and no refund table exists.
- 10. Messaging pages.
- 11. Catalog and rules pages.
- 12. Audit log, Authentication events, Sessions.
- 13. New system items: site settings, cities, notification templates, media library, health.
- 14. Cross cutting: bulk actions, export, global search, notes, tags, Active/Archived/Deleted filter, owner soft-delete UI, audit read endpoint and Activity tab.
- Content pages.

Gaps in what is built:
- Property and owner detail pages have no activity sections.
- Applications tab has no document preview.
- Web search events send no result count.
- User activity timeline shows raw event kind codes.
- Demo seeds are missing for the application, guest, seller trust and activity detail tabs.

Not verified:
- Rust is uncompiled for the stay_detail, money_detail, chat_detail, activity, application, guest and trust modules.
- No page was viewed in a browser and no 375px check was done in English and French.
- `bun run generate` is needed for the new endpoints.
