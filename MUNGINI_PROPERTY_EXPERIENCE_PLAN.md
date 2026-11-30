# Mungini property and post experience

Status: partly implemented, 29/11/2026. Sections 1 and later describe the target; the implementation status below says what exists. Read it with `AGENTS.md`, `MUNGINI_UI_DESIGN.md`, `MUNGINI_ARCHITECTURE.md`, `MUNGINI_ANNOUNCEMENTS_PLAN.md`, and `MUNGINI_AGENTIC_PROPERTY_PLAN.md`.

## Implementation status, 29/11/2026

Everything below is written and type-checked (`bunx tsc` clean in every workspace). Rust is read-checked only: cargo has never compiled it. Nothing has been run against a database, a model or a browser, and no screen was checked at 375px. The slice log is in `MUNGINI_AGENT_TASKS.md`.

### Built

- Phase 0 repairs: property type fields in the create form and revision editor, revision editing keeps untouched fields, offer readiness enforces the property type catalog, a price above zero and both descriptions (`OFFER_PRICE_REQUIRED`, `OFFER_DESCRIPTION_REQUIRED`), renew re-checks readiness, paused edits check the updated data, property readiness asks for check-in and check-out times, a sellable unit and a base rate only when `rent_nightly` is enabled for the city.
- Owner properties: `/properties`, `/new`, `/:id`, `/:id/edit` (opens or creates the editable revision), `/:id/media`, `/:id/activity` (audit trail endpoint `GET /api/owner/properties/{propertyId}/activity`), `/:id/posts/new`, a paged posts section with a `propertyId` filter on the owner offers list, Ask AI and evidence sections.
- Owner posts: `/posts`, `/new`, `/:id`, `/:id/edit`, `/:id/preview`, buyer conversations, photos; the drawer and dialog are gone.
- Media: multi-file upload queue with per-file status, retry and alt text for properties and posts; "Use property photos" on a post copies references (`POST .../offers/{offerId}/media/from-property`, `offer_media.source_property_media_id`, migration 00046); a stored file is deleted only when no property photo, post photo or assistant attachment still uses it.
- Public web (`apps/web`): `/[city]/posts` with filters and pagination, `/[city]/posts/[slug--id]` with canonical redirect, metadata, sitemap, contact, message and report; home redirects to posts when nightly rentals are off.
- Assistant: see `MUNGINI_AGENTIC_PROPERTY_PLAN.md`.

### Not built

- A single shared `media_assets` table, resumable or parallel uploads, image decoding and resized variants, metadata policy, photo rights statement.
- Post performance events (impressions, views, saves, contact intent), the performance page, owner funnel metrics.
- Saved searches and alerts, ranking and duplicate or fraud controls, load tests and query plans for public search.
- Price on request, live post revisions while the old version stays visible, a property-level completeness score, compare and restore in activity.
- Buyer conversations as their own page, plan and quota inside the post flow beyond the existing `/plan` page.
- Paid promotion.
- Browser and 375px checks in English and French, light and dark.

### Before it runs

Rebuild the API, apply migrations 00045 to 00050 and the seeds in `seeds/00-order.txt`, run `bun run generate` in `packages/api` (the client files were hand-edited), set `OPENROUTER_API_KEY`, restart the owner dev server.

## 1. Purpose and product principles

Mungini needs a complete property management experience for owners who advertise real estate in Goma and Kinshasa. An owner must be able to create, understand, update, advertise, and manage a property on a phone or desktop. The experience must support both independent manual work and AI-assisted work, with the same business rules and the same underlying records.

A property is the physical asset. A post is the commercial announcement attached to the property; the backend currently calls it an offer. A property revision is a proposed change to property content. These concepts must be visible and understandable in the product. A post for sale and a post for long-term rent have different commercial terms, but neither should require nightly-stay inventory or check-in settings. Nightly stays remain a later product behind the existing feature switch.

The owner retains control of their content and can change an AI-prepared draft manually. A task started in either mode can continue in the other without losing data. The system must never imply that a draft is live, that a fact is verified, or that a change has been approved when it is not.

All monetary amounts are CDF. English and French are supported. Phone and desktop layouts must follow the current Mungini design guide. Owner-facing flows are phone first. A public post uses a stable, shareable URL; internal management pages use stable record identifiers in their URLs, never identifiers that the user must enter by hand.

## 2. Current state and urgent problems

The existing system has useful foundations: an owner-scoped, paginated property list; property creation and lifecycle operations; versioned property revisions; media upload and cover selection; classified post drafts and lifecycle actions; plan quota checks; moderation; audit and outbox records; and a public offer API. These should be evaluated and reused through their owning domain services.

The current experience is fragmented and has serious gaps:

1. The owner property creation form does not expose or send the property type needed by the post creation flow. A newly created property can therefore be unusable for creating a classified post through the normal UI.
2. The revision editor rebuilds its content without the newer real-estate fields. The backend treats missing fields as empty values in the stored snapshot, which can clear existing property type and characteristics when the revision is approved. Preserve data and add regression coverage before relying on the editor or an agent.
3. Property revision readiness contains stay-specific requirements such as check-in, sellable units, and base nightly rates. Those must not block ordinary sale or long-term rental management.
4. Post readiness does not currently enforce all commercial and type-specific information required for a trustworthy announcement. Required fields must be enforced by the backend as well as shown in the UI.
5. The property list opens a drawer using local component state. It does not provide a durable record workspace that can be linked, refreshed, or used as the center of property operations.
6. Property images and post images are separate. A property photo does not automatically satisfy the post's photo requirement. Owners should not need to upload the same image repeatedly.
7. Upload is currently oriented around one image at a time and base64 transport. It needs a more reliable batch and mobile experience.
8. The public classified offer API exists, but the inspected public web app is centered on stays and does not provide the complete sale/rental post discovery and detail journey.
9. The current UI combines property details, stay units, media, revisions, and lifecycle controls in a narrow drawer. It provides limited context, limited space for reviewing changes, and no property-level performance workspace.
10. The property selector in post creation fetches only the first matching page. Large owner portfolios need a paginated searchable selector and stable selected values.

11. The property drawer was seen reporting that accommodation types could not be loaded in a live preview. The cause is not diagnosed. Reproduce and fix it before the new creation page depends on the same catalog call.
12. Public offer queries use SQL filtering with offset pagination, and the property list computes several correlated facts per row. Scale claims need representative data, query plans, deep-page behavior and load measurements before deciding whether Postgres alone is enough.

These are source-based findings. Verify each against the current branch and running environment before implementation; do not infer production behavior from seed data alone.

## 3. Desired information model

### 3.1 Property

A property represents a real-world asset, belongs to an owner and city, and has a stable identity independent of its marketing copy. It holds the facts the product decides are shared between posts: property type, location, relevant physical attributes, amenities, media references, verification state, and history. The exact authoritative ownership of each field must be decided before schema changes.

### 3.2 Post

A post is an owner's advertisement for a property, such as a sale or long-term rental. It has its own title, description, price and period, status, moderation history, expiry, public URL, selected media, and commercial performance. The backend's `offer` terminology may remain internal, but user-facing English is Post and French is Annonce.

### 3.3 Draft, review, and publication

Distinguish private drafts, submitted material, moderator decisions, live content, paused content, expiry, and removal. The exact lifecycle for edits to a live post must be explicit: define whether edits create a pending revision, temporarily pause visibility, or use another approved mechanism. Never silently replace live content while bypassing the domain's moderation rules.

### 3.4 Provenance and uncertainty

For each important fact, the experience should distinguish information provided by an owner, proposed by AI, confirmed by an owner, and verified by an authorized process. A visual guess is not a legal or ownership verification. The proposed agent model and evidence records are detailed in `MUNGINI_AGENTIC_PROPERTY_PLAN.md`.

## 4. Navigation and page contracts

Every destination must have a working route, parent, entry point, back path, permission check, and loading, empty, error, and unavailable states. A visible action must not lead to a stub or orphan page. The owner sidebar keeps Properties and Posts as primary destinations; record-specific pages are reached from the relevant list, record workspace, notification, or agent result.

Suggested owner routes, subject to the registry architecture:

| Route | Purpose | Entry points |
|---|---|---|
| `/properties` | Search and manage properties | Owner sidebar, assistant results |
| `/properties/new` | Create a property manually or with AI | Properties list, post creation, assistant |
| `/properties/:propertyId` | Property overview | Property row, post, notification, assistant result |
| `/properties/:propertyId/edit` | Edit facts and descriptions | Property overview, readiness issue, agent review |
| `/properties/:propertyId/media` | Manage reusable photos and media | Property overview, creation, post editor, assistant |
| `/properties/:propertyId/posts` | Posts attached to the property | Property navigation and overview |
| `/properties/:propertyId/activity` | Property history and review activity | Property navigation, task result |
| `/posts` | Search and manage all owner posts | Owner sidebar, property navigation |
| `/posts/new` | Create a post and choose a property | Posts list, assistant |
| `/properties/:propertyId/posts/new` | Create a post for a known property | Property overview and its Posts section |
| `/posts/:postId` | Post overview | Posts list, property, notification, assistant result |
| `/posts/:postId/edit` | Edit post content and commercial terms | Post overview and moderation feedback |
| `/posts/:postId/preview` | Review the buyer-facing presentation | Post editor, post overview, assistant review |
| `/posts/:postId/conversations` | Buyer conversations for the post | Post overview, notification |
| `/posts/:postId/performance` | Post performance based on real events | Post overview, assistant analysis |
| `/assistant` and `/assistant/tasks/:taskId` | Assistant workspace and resumable task | Shell button, contextual actions, notifications |

Use a stable identifier in owner routes. For public posts, use a human-readable localized slug combined with a stable post identifier, for example `/goma/posts/house-in-himbi--<stable-id>`. The identifier keeps the link valid when a title changes, is translated, or duplicates another title. Define canonical URLs and redirect an outdated slug to the current one. Public URLs must not depend on a private owner-app route.

### 4.1 Owner shell destinations and map

The owner sidebar exposes Properties, Posts, AI assistant, Plan and quota, Notifications, and Settings, filtered by permission. Record pages are not sidebar items. The media page, for example, is reached from the property overview, the property navigation, the post editor when selecting photos, and the assistant's Review photos action.

```mermaid
flowchart TD
    Shell["Owner shell"] --> Properties["Properties"]
    Shell --> Posts["Posts"]
    Shell --> Assistant["AI assistant"]
    Shell --> Plan["Plan and quota"]
    Shell --> Notifications["Notifications"]
    Shell --> Settings["Settings"]
    Properties --> NewProperty["Create property"]
    Properties --> Property["Property details"]
    NewProperty --> Property
    Property --> EditProperty["Edit property"]
    Property --> Media["Photos and media"]
    Property --> PropertyPosts["Property posts"]
    Property --> Activity["Activity and history"]
    Property --> PropertyAI["Ask AI about this property"]
    PropertyPosts --> NewPost["Create post"]
    PropertyPosts --> Post["Post details"]
    Posts --> NewPost
    Posts --> Post
    NewPost --> Post
    Post --> EditPost["Edit post"]
    Post --> PostPreview["Buyer preview"]
    Post --> Conversations["Buyer conversations"]
    Post --> Performance["Post performance"]
    Post --> PostAI["Ask AI about this post"]
    Assistant --> NewProperty
    Assistant --> Property
    Assistant --> NewPost
    Assistant --> Post
```

### 4.2 Navigation contract per page

No page is built without this table filled in for it:

| Check | Example |
|---|---|
| Route exists | `/properties/:propertyId/media` |
| Entry points exist | Property overview, property navigation, post editor, assistant result |
| Back path exists | Returns to the same property and section |
| Direct access works | Refresh and deep link reload the correct record |
| Authorization works | City, owner and property scope enforced on the server |
| Agent can reference it | A task result contains a real link to the page |
| States work | Loading, empty, error, unavailable, unauthorized |
| Phone and desktop work | 375px and desktop, English and French, light and dark |
| No unfinished destination | Every visible action leads to a working page |

### 4.3 End-to-end journeys

Verify complete journeys, not only single screens:

1. Properties, create manually, property page, edit, add photos, create post, preview, submit.
2. Assistant, upload photos, answer questions, review result, open property, open post.
3. Post rejected or changes requested, notification, post page, Ask AI, review changes, resubmit.
4. Resume an interrupted AI task, inspect the result, continue manually.
5. Start from a property, ask AI to create a post, return to the same property and see the post.

## 5. Properties list

The list should let an owner find and prioritize work across their portfolio. Show a meaningful cover, title, property type, neighborhood or appropriate location, property state, relevant post state, and any missing-action indicator. Offer server-side search and filters for type, location, state, completeness, and post status when supported by the API. Keep pagination server driven.

Primary actions are Create property and Create with AI. Every row opens the property page. The empty state explains how to start and offers both paths. Loading, API failure, no matches, lack of permission, and no owner context have distinct states.

On a phone, retain the row number, identifying title, and the most useful main information without page-wide horizontal scrolling. Use the existing design tokens and primitives, a fixed rounded content surface, and the shared pagination control.

## 6. Create property

This is a full page, not a small modal. The user can choose manual entry or AI assistance and switch modes without losing the draft.

Manual creation should guide the owner through:

1. Owner and city context, selected from authorized options when more than one is available.
2. Property type and only the fields relevant to that type.
3. Location and physical facts, clearly identifying required versus optional information.
4. Amenities and other supported details selected from valid catalogs.
5. A batch media upload with visible progress and retry.
6. Descriptions and translated content.
7. Review, save draft, and the next action: open the property or create a post.

AI creation starts with a prompt, photos, or both. The agent analyzes the available evidence, creates a resumable private task, fills supported draft data, asks for missing facts, and links to the resulting property. It must not pretend that an unknown price, location, legal status, or room count is known.

The create form starts with the photos section, because the assistant reads photos first. Under the bilingual inputs (names, descriptions, house rules), a small gradient AI line fills the empty field in place, without leaving the form. When the other language has text and this field is empty, the line translates that text; otherwise it writes the field and its empty twin from the photos picked so far and the values already entered. A line under the photos fills every empty bilingual field at once. While the call runs the line shows a working state, and the result lands in the inputs for the owner to edit before saving. Fields that already hold text show no line. Neighbourhood and address are never filled by AI, because photos cannot prove them. Each call goes through `POST /api/owner/agent/field-assist`, is charged to the owner's assistant credits, and stays out of the chat task list (`agent_tasks.kind = 'FIELD_ASSIST'`). The create form is a server-side draft: every field is saved to `property_drafts` about 700 ms after typing stops (`PUT /api/owner/property-drafts`), and every photo is uploaded to `property_draft_photos` the moment it is picked. Reloading or switching device restores the draft. The AI call carries no content: the server reads the saved draft and its photos itself. When the property is created, the draft photos are moved onto it (`POST /api/owner/property-drafts/attach`) and the draft is deleted. The same lines appear on the property edit page, where the server reads the property's own photos.

A saved draft must have a stable identity and a direct route. Navigating away, a failed upload, and a network interruption must not silently lose completed work. Define save semantics and unsaved-change handling before implementation.



### 6.1 Property completeness and post readiness

Completeness is computed on the server in `properties/completeness.rs` and returned in `PropertyView.completeness`. Each item maps to a form section anchor. The percentage is the share of fifteen checks that pass; unknown values are missing, never zero.

| Check | Section | Sale | Long rental |
|---|---|---|---|
| property type | facts | required | required |
| area or plot area | facts | required | required |
| document type | facts | required | required |
| neighbourhood | location | required | required |
| address line | location | required | required |
| coordinates | location | required | required |
| three amenities | amenities | required | required |
| description en and fr | descriptions | required | required |
| one photo | photos | required | required |
| contact phone and email | contact | required | required |
| house rules, pets, smoking | rules | recommended | required |

A sale post cannot be submitted without type, area or plot area, neighbourhood, a photo and both descriptions. A long rental additionally needs rooms or bedrooms and at least one of house rules, pets policy or smoking policy. The post readiness service raises `OFFER_PROPERTY_INCOMPLETE` with the missing keys before moderation.

## 7. Property workspace

The property overview is the central page for an asset. It includes identity, cover, type, location, state, completeness, current posts, recent activity, and meaningful next actions. It links to Edit, Photos and media, Posts, Activity, and Ask AI. Do not show stay-only concepts when stays are disabled.

The property facts editor groups identity, location, characteristics, amenities, content, and relevant verification information. Unknown values remain unknown. Distinguish a suggested value from an owner-confirmed or verified one. Explain whether a change is immediately saved, remains a draft, or enters moderation.

The media page supports multi-file upload, reordering, cover choice, removal, alternate text, and reuse across posts. It shows failures per file and distinguishes private and public use. It is reachable from property creation, the property workspace, the post editor, and agent results.

The property Posts section lists attached posts, their kind, price, status, moderation feedback, expiration, and links. It offers Create post manually and Create post with AI. It must not require the owner to type a property identifier.

Activity shows the actor, date, action, affected fields, review decision, and whether an agent participated. Add compare or restore only when the underlying domain can support it correctly; do not fabricate history.

## 8. Post creation and management

The post list and property-specific post list both link to a full post page. Creation selects a property from authorized server-paginated options, selects a permitted kind, and presents applicable commercial and physical fields. Capture price and period in CDF, bilingual content, post-specific media selection, contact configuration, and a buyer preview. The backend must validate the actual requirements independently of the UI.

Post details show status, property, terms, content, photos, moderation feedback, expiry, conversations, contact activity, and available lifecycle actions. Editing happens on a dedicated page with explicit save and review behavior. A rejected or change-requested post links directly to the feedback and the relevant editing page. A post submitted by an agent follows the same permission, readiness, quota, and moderation checks as a manual post.

Implement readiness as specific actionable blockers, each linking to the relevant field or page. Keep separate rule sets for property completeness, sale posts, long-term rentals, and future nightly stays. The owner should never have to configure stay rates to advertise a plot for sale.

## 9. Public experience and commercial outcomes

Build a public classified marketplace for live sale and long-term rental posts, including search, filters, property/post details, shareable pages, contact, messaging, reporting, and appropriate empty and error states. The public experience must show actual approved information and respect the contact-reveal rules.

For each public post, provide a stable canonical URL, localized page content, title and description metadata, social preview, accessible image alt text, and sitemap inclusion according to lifecycle. Structured data must describe visible content and meet the relevant search-engine rules; do not promise a rich result or stuff keywords. AI-generated text must be grounded in confirmed facts.

Record well-defined events for impressions, post views, saves, conversation starts, and contact reveals before presenting performance claims. Report owner-level metrics from aggregates rather than downloading all events. Separate future paid advertising from normal post creation, and clearly label paid placements.

## 10. Media and data foundations

Introduce a shared media asset and references so one upload can be used by the property and its posts. Define access, ownership, deletion, ordering, cover selection, and public visibility before implementing reuse. Support resumable or safely retryable uploads, generated display sizes, validated image decoding and dimensions, orientation, and an explicit metadata and rights policy. AI processing works from verified media records rather than arbitrary user-supplied URLs.

Decide field ownership between property and post, conflict handling when facts change, and how old posts and revisions are migrated without losing historical meaning. All schema changes are forward-only. Reuse existing domain permissions, audit, optimistic versioning, idempotency, and outbox patterns, improving gaps where necessary.

## 11. Interaction and motion

Use the fixed shell and rounded content surface described in `MUNGINI_UI_DESIGN.md`. Property and post work happens on pages; small confirmations can remain overlays when appropriate. Page navigation should have a short transition, preserve browser history, support direct links, and show an immediate loading state. Section tabs inside a record change content without shifting the shell. Saving shows distinct saving, saved and failed states and never discards entered values. Returning to an interrupted task or draft restores the last completed step. Changed fields are highlighted temporarily and a before and after view is available when reviewing a change set. On a phone, substantive work happens on full-screen pages and scrolling stays inside the fixed content surface. Changes, uploaded files, and AI suggestions should appear progressively with restrained animation. Respect reduced-motion preferences. Do not delay actions with decorative animation.

For each page, verify keyboard and screen-reader names, focus behavior, long translations, loading and error states, phone widths, desktop, and light and dark themes. Controls must remain usable while long-running tasks progress.

## 12. Prioritized delivery and acceptance

### Phase 0: repair existing integrity

- Preserve all existing revision fields and test save, submit, approval, and stale-version behavior.
- Make property type and required type-specific fields available in the owner flow.
- Separate classified readiness from stay-specific readiness and enforce commercial rules on the backend.
- Confirm owner, property, and city scope for all reads and writes.

Acceptance: an owner can create a typed property and a valid sale or long-term rental draft without configuring nightly stays; editing a revision cannot silently erase unrelated fields.

### Phase 1: connected manual workspace

- Implement the property and post page routes, list links, back paths, manual creation/editing, and readiness feedback.
- Keep all existing supported actions available through an appropriate page.
- Provide loading, empty, error, conflict, and permission states.

Acceptance: a user can follow the full manual journey, refresh each record page, and return from every destination without losing saved work. Every page has a completed navigation contract (section 4.2) and journeys 1 and 5 of section 4.3 pass.

### Phase 2: reusable media and public posts

- Implement reusable photo assets and batch upload.
- Build public post search and detail pages and contact flows.
- Add lifecycle-aware SEO and measurement foundations.

Acceptance: an authorized owner can upload once, select the photos for a post, submit it, and a buyer can discover and view the approved live post.

### Phase 3: agentic creation and management

Implement the agent task and review experience and its domain tools as specified in `MUNGINI_AGENTIC_PROPERTY_PLAN.md`. Manual and agent paths operate on the same drafts and validation rules.

Acceptance: an owner can provide a prompt and photos, answer genuinely missing questions, review the agent's result, open the resulting property and post, and continue manually or through the agent. Journeys 2, 3 and 4 of section 4.3 pass.

### Phase 4: measurement and scale

Add real performance aggregates, operational observability, representative search and upload load tests, AI evaluation, and fraud/duplicate controls. Introduce promotion products only after the base post and measurement flows work.

## 13. Decisions to resolve before implementation

- Whether sale and long-term rental posts can be live simultaneously for the same property.
- Which facts are required per type and post kind, including price-on-request, location precision, area, photos, and legal documentation.
- Which facts belong to the property and which may legitimately vary on a post.
- Whether edits to live posts remain visible while a new version is reviewed.
- What draft saving and owner approval should mean for agent-generated content.
- How property photos are reused or removed when several posts reference them.
- Which performance events, public URL rules, retention periods, and city boundaries are required for launch.
