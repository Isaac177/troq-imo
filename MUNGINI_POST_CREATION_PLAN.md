# Mungini post creation, standalone posts and AI assistance

Status: plan only, written 30/11/2026. Nothing in this file is built. It maps the current code, names what must change and in which file, and orders the work. Read it with `AGENTS.md`, `MUNGINI_PROPERTY_EXPERIENCE_PLAN.md`, `MUNGINI_AGENTIC_PROPERTY_PLAN.md`, `MUNGINI_ANNOUNCEMENTS_PLAN.md` and `MUNGINI_UI_DESIGN.md`. The user-facing word is Post in English and Annonce in French; the backend keeps `offer`.

## 1. Purpose

Today a post cannot exist without a property, and the create page makes the owner pick one before anything else. Owners also need quick announcements that are not tied to a registered property, and a post that is tied to a property must reuse that property's facts instead of asking for them again. The create page is also the weakest page of the owner app: no draft is saved, photos are uploaded only after the post is created, no AI help exists on the form, and the post detail page does not even show the post's content.

This plan does four things:

1. Lets a post be linked to a property or stand alone, with one create flow for both.
2. Replaces copying property facts into the post by inheriting them, with per-field overrides.
3. Brings the property create experience to posts: server-side draft with autosave, photos first, readiness panel, buyer preview, inline AI lines.
4. Extends the assistant so it can create and improve both kinds of post under the same evidence rules.

## 2. What the code does today

Read end to end on 30/11/2026. File names are real.

### 2.1 Owner app (`apps/owner/src`)

| Area | Files | What they do |
|---|---|---|
| Routes | `views/posts/PostRoutes.tsx` | `/posts`, `/posts/new`, `/posts/:postId`, `/posts/:postId/edit`, `/posts/:postId/preview`. The property route file also mounts `/properties/:propertyId/posts/new`. |
| List | `views/posts/PostsView.tsx`, `hooks/posts/usePosts.tsx` | Server paged table with photo, title, price, status, contacts, expiry; filters by status, kind and search; row number column. |
| Create | `views/posts/PostCreateView.tsx`, `components/posts/PostCreateForm.tsx`, `hooks/posts/usePostCreatePage.ts`, `hooks/posts/usePostCreate.ts` | One long column: owner select, property select, kind select, `PostFields`, `PhotoManager`, Create button. |
| Fields | `components/posts/PostFields.tsx`, `hooks/posts/usePostFields.ts` | Title and description in both languages, price or price on request, area, plot area, bedrooms, bathrooms, rooms, document type. |
| Edit | `views/posts/PostEditView.tsx`, `components/posts/PostEditForm.tsx`, `hooks/posts/usePostEditForm.ts` | Edits a draft in place. A live post opens or creates a pending revision (`services/posts/revisions.api.ts`). |
| Detail | `views/posts/PostDetailView.tsx`, `components/posts/PostDetailBody.tsx`, `hooks/posts/usePostRecord.ts`, `usePostEditor.ts`, `PostActions.tsx` | Status, kind, link to the property, lifecycle actions, evidence, photos, buyer threads. It shows no title, description, price or facts. |
| Preview | `components/posts/PostPreview.tsx`, `hooks/posts/usePostPreview.ts` | Buyer-facing layout. Loads the property to show amenities, house rules, pets and smoking. |
| Photos | `components/posts/PostPhotos.tsx`, `hooks/posts/usePostPhotos.ts`, `services/posts/posts.api.ts` | Own upload manager; "Use property photos" copies references (`attachPropertyPhotos`). |
| Threads | `components/posts/PostThreads.tsx`, `PostThreadDialog.tsx`, `hooks/posts/usePostThreads.tsx` | Buyer conversations. |
| Services | `services/posts/posts.api.ts`, `revisions.api.ts`, `threads.api.ts`, `types/posts/posts.ts` | Typed wrappers over `/api/owner/owners/{ownerId}/offers/...`. |
| Property side | `components/properties/PropertyPosts.tsx` | Posts of one property, "New post for this property". |

### 2.2 Backend (`backend/crates/domain/src/announcements`, `backend/crates/agent`)

| Area | Files | Facts |
|---|---|---|
| Table | `migrations/00041_announcements.sql`, `00042`, `00055`, `00056`, `00057` | `offers.property_id` is `NOT NULL`. `offer_kind` references `offer_kinds` but `offers_price_period_check` allows only sale, rent_long, rent_nightly. Price may be null only with `price_on_request` (00055). Revisions copy the content fields (00056). One live post per property and kind (`offers_one_live_per_property_kind_idx`). |
| Create | `service.rs` `create` | Requires the property, checks kind enabled, property status, kind conflict, kind allowed for the property type, then validates and inserts. It copies property values into the post row: `area_sqm.or(property.area_sqm)`, same for plot area, bedrooms, bathrooms, rooms, document type. The values are a snapshot and drift when the property changes. |
| Validation | `validators.rs`, `readiness.rs`, `readiness_check.rs` | Draft creation already requires a price or price on request. Submit requires both titles, price, both descriptions, active owner, an available property, neighbourhood, area or plot area, for rent_long rooms or bedrooms and some house rules, type allowed for the kind, declared type fields and one ready photo. |
| Property facts | `property_record.rs` | Reads the property: type, areas, counts, document type, neighbourhood, house rules, pets, smoking. Amenities, coordinates, contact, lease terms are not read here. |
| Kind rules | `kind_conflict.rs`, `query_owner.rs` | One occupying post (live, pending, paused) per property and kind. Kind allowed per property type. 28 references to `property_id` across the two files. |
| Edit | `service_update.rs`, `revisions/*` | Draft edited in place; live post edited through a pending revision that moderation approves. `revisions/property_photos.rs` copies property photos into a revision. |
| Media | `media_service.rs`, `media_attach.rs`, `media_sources.rs`, `query_media.rs` | Own media rows per post; `source_property_media_id` for reuse. |
| Public | `query_public.rs`, `public_view.rs`, `service_public.rs`, `handler_public.rs` | `INNER JOIN stay_properties` (line 12), amenities read from the property, owner contact never exposed. |
| Admin | `query_admin.rs`, `admin_view.rs`, `service_admin.rs` | Moderation queue shows live versus proposed content with the property name. |
| Agent | `agent/src/tools/definitions.rs`, `write.rs`, `read.rs`, `attach_property.rs`, `photos.rs`, `context.rs` | `create_post_draft` takes an optional `propertyId` in the schema but the domain call needs one; kinds limited to sale and rent_long; `update_post_draft`, `submit_post`, `attach_photos` (source `property`), evidence rules in `evidence.rs`. |

`property_id` appears in 21 files of the announcements module and 6 files of the agent tools. Those are the coupling points listed in section 10.

### 2.3 Findings

1. A post cannot be created without a property (`offers.property_id NOT NULL`, `usePostCreate.ts` `ready` requires `propertyId`). There is no standalone path.
2. The create form asks for area, bedrooms, bathrooms, rooms and document type again after the owner picked a property that already has them. The server then silently copies the property values into the post when the fields are blank. The owner sees empty fields and a post that has values.
3. The copied values are a snapshot. Editing the property later leaves old numbers on the post.
4. Document type is a free text input (`PostFields.tsx`, `maxLength={40}`). The catalog exists (`/api/public/property-document-types`); the property form already uses a selector. This breaks the no typed codes rule.
5. The property selector loads only the first 20 properties (`usePostCreate.ts`, `api.properties(ownerId, 1, 20, term)`) and labels them with `nameEn` whatever the language.
6. The kind select is empty until a property is chosen, because kinds come from the property type. A standalone post has no property type, so it needs its own kind and fields logic.
7. Photos are uploaded after the post exists (`mode: 'deferred'` in `usePostCreate.ts`). A failed upload leaves a post without photos, nothing is saved while typing, and the assistant cannot see the photos until the post exists.
8. "Use property photos" exists on the edit page but not on the create page, so the first creation always means uploading the same files again.
9. There is no draft. Closing the tab loses the form. The property form now saves to the server while typing (`property_drafts`, `/drafts`); posts have nothing equivalent.
10. There is no readiness feedback before submit. The owner finds out about missing items from error codes after pressing Submit; the property form already has a completeness card with links.
11. The post detail page shows no content. `PostDetailBody.tsx` renders actions, evidence, photos and threads. The owner cannot read the title, description, price or facts without opening Edit or Preview.
12. `usePostRecord.ts` finds the owner of a post by calling `getAd` once per owner until one answers. A route `GET /api/owner/offers/{offerId}` that resolves the owner server side removes the loop.
13. `usePostPreview.ts` loads the property from `post.propertyId`. `PostDetailBody.tsx`, `usePostLabels.ts` (`propertyName`) and `usePosts.tsx` assume a property exists.
14. Lease terms (available from, deposit months, minimum lease months) live on the property (`usePostPreview.ts` reads them from it). They are terms of one post, not of the asset: the same house can be sold now and rented later with different terms.
15. There is no contact configuration on a post. The WhatsApp number is only on the owner profile.
16. There is no AI help on the post form. The assistant can create a post only through `/assistant`, and `create_post_draft` cannot create a standalone post.
17. The plan quota is shown only after a failed submit.
18. Price period is implied by kind. Nothing lets an owner mark a sale price as negotiable.

## 3. Target model

### 3.1 Post scope

A post has a scope derived from its data, never stored twice:

| Scope | Condition | Meaning |
|---|---|---|
| Property post | `property_id` is set | Advertises a registered property. Facts come from the property unless the post overrides them. |
| Standalone post | `property_id` is null | Advertises something described entirely in the post. It carries its own location, facts and features. |

Both scopes share the title, descriptions, price, photos, contact, expiry, status flow, moderation, revisions, quota, conversations and reports. Nothing below changes the lifecycle in `MUNGINI_ANNOUNCEMENTS_PLAN.md` section 13b.

### 3.2 Inherit, do not duplicate

The post stores only what the owner states for this post. Every other value is read from the property at the time it is displayed.

| Group | Owned by | Rule |
|---|---|---|
| Identity of the asset: type, address, neighbourhood, coordinates, amenities, house rules, pets, smoking, building facts, verification | Property | A property post never copies them. A standalone post stores its own copy in the post. |
| Physical facts that a post may narrow: area, plot area, bedrooms, bathrooms, rooms, document type | Inherited with override | Post column is null means inherit. A value means this post overrides. The API returns the effective value and where it came from. |
| Commercial terms: title, descriptions, price, price on request, negotiable, kind, expiry | Post | Always stored on the post. |
| Lease terms: available from, deposit months, minimum lease months | Post | Move from the property to the post. The property keeps them only as a default shown when creating a rent_long post. |
| Photos | Post rows that may reference property photos | Reuse keeps a reference (`source_property_media_id`); a standalone post uploads its own. |
| Contact | Post, defaulting to the owner profile | See section 4.6. |

Effective value rule, used by the API, the preview, the public page, readiness and the assistant: `post value if not null, otherwise property value, otherwise unknown`. Unknown stays unknown and is never replaced by zero.

Consequences:

1. `service.rs` `create` stops copying property values into the row. Stored values are overrides only.
2. Every read that needs a fact (`owner_view.rs`, `public_view.rs`, `admin_view.rs`, `revisions/view.rs`, `readiness.rs`) uses one helper that resolves the effective value. Define it once in a new file `announcements/effective.rs` and reuse it everywhere.
3. The owner UI shows an inherited value as read-only text with a small "From the property" label and an "Override for this post" action. Editing the property later updates every post that inherits.
4. A migration clears copied values that equal the property value (section 12).

### 3.3 Standalone features

A standalone post may use the same feature blocks as a property, entered on the post:

| Block | Source for a property post | Source for a standalone post |
|---|---|---|
| Location (city, neighbourhood, address line, map pin, public map precision) | Property | Post: `neighborhood`, `address_line`, `latitude`, `longitude` |
| Amenities | Property | Post: `amenities` (same catalog, same picker) |
| House rules, pets, smoking | Property | Post: `house_rules_en`, `house_rules_fr`, `pets_policy`, `smoking_policy` |
| Physical facts | Property, overridable | Post columns that already exist, plus the catalog type |
| Property type | Property | Post: `property_type` so catalog fields, filters and the kind rules keep working |

A standalone post is a lightweight property-shaped record. It does not create a hidden property. The shared shape is defined once as a Rust struct `ListingFeatures` (new `announcements/features.rs`) and reused by the post row, the post revision and the readiness code. The property revision content type already follows the same idea (`ListingContent`); align the names so both read the same field set.

### 3.4 Kinds

| Kind | Scope allowed | Notes |
|---|---|---|
| `sale` | property or standalone | Price one time. |
| `rent_long` | property or standalone | Price per month. Lease terms live on the post. |
| `rent_nightly` | property only | Stays are parked behind the product switch. |
| `announcement` (decision Q1) | standalone only | Generic notice: wanted, service, event. Title, descriptions, optional price, photos, contact, expiry. No property type, no catalog fields. |

`offers_price_period_check` must accept the new kind and `NONE` as a period. The catalog stays data driven (`offer_kinds`, `city_offer_kinds`, `property_type_offer_kinds`); add a column `requires_property boolean` and `allows_standalone boolean` to `offer_kinds` so the UI and the backend read the same rule.

## 4. Create page contract

The create page becomes a connected page with sections, a completeness card and a sticky action bar, the same structure as `/properties/new` (`PropertyCreateForm.tsx`, `PropertyFormNav.tsx`, `PropertyCompletenessCard.tsx`). It works at 375px first.

### 4.1 Section order

1. **Photos.** First, because the assistant reads them. Upload immediately into the draft (section 5). A property post offers "Use property photos" as soon as a property is linked.
2. **What and where.** Scope switch: "Link a property" or "No property". Owner select when the account has several owners. For a linked post: a searchable, paginated property selector with cover thumbnail, type, status and its existing posts; the selected property shows as a summary row (name, type, neighbourhood, area, bedrooms, amenities count) with a link to open it and "Change". For a standalone post: property type, neighbourhood, address, map pin, using the existing `PropertyLocationSection.tsx` and `LocationPicker.tsx`.
3. **Kind.** Kinds allowed for the scope and, for a linked post, for the property type. A kind blocked by an occupying post shows the blocking post with a link, as today.
4. **Content.** Title and description in both languages with the inline AI lines (section 7).
5. **Commercial terms.** Price in CDF with `AmountInput`, price on request, negotiable switch, price period shown as text, lease terms for rent_long (available from with the date picker, deposit months, minimum lease months).
6. **Details.** For a property post: the inherited facts as read-only rows with "Override for this post". For a standalone post: the type fields from the catalog (`PropertyTypeFields.tsx`) and the amenity picker (`AmenityPicker.tsx`), house rules, pets and smoking.
7. **Contact and duration.** Contact channels shown to buyers, expiry choice (default 30 days), quota line "You use 1 of 1 active posts" before submit.
8. **Review.** Completeness card with deep links, buyer preview side by side on desktop and a sheet on phone, then Save draft and Submit for review.

The section nav and anchor links reuse `PropertyFormNav.tsx`. Sections have no divider lines (the property forms dropped them).

### 4.2 Entry points

| Entry | Behaviour |
|---|---|
| `/posts/new` | Starts a standalone-or-linked draft with the scope switch at "Link a property" and the property selector focused. |
| `/properties/:propertyId/posts/new` | Same page, property preset and locked, scope switch hidden. |
| `/posts/new?draft=<id>` | Continues a draft. |
| Drafts page and sidebar badge | Include post drafts (section 5). |
| Assistant | "Create a post with AI" opens the same page with the assistant prompt prefilled, or runs the task (section 7). |

### 4.3 Validation messages

Every blocker is a specific, linked item: missing price, missing description in one language, no photo, property incomplete (with the missing property items and a link to the property edit page), type not allowed for the kind, kind blocked. Server codes stay the source of truth (`OFFER_*` in `messages.rs`); the page maps them to the same keys the completeness card uses.

### 4.4 Document type

Replace the free text field with a selector fed by `/api/public/property-document-types`. For a property post it shows the inherited value.

### 4.5 Property selector

Server paged (`page`, `pageSize`) and searched in SQL, labels by the current language, shows cover, type, status and the number of live posts. The first page is not a limit. Add `GET /api/owner/owners/{ownerId}/properties/options` returning the light shape (id, names, type, status, cover media, neighbourhood, live post counts) so the selector does not pull the heavy property view.

### 4.6 Contact

New per-post settings, defaulting to the owner profile:

| Setting | Values | Default |
|---|---|---|
| In-app messages | always on | on |
| WhatsApp reveal | off, on | follows the owner profile; off when the owner has no number |
| Phone display | off, on after buyer sign-in | off |
| Contact name | text | owner display name |

Stored on the post (`contact_whatsapp boolean`, `contact_phone boolean`, `contact_name text`). The reveal endpoint (`POST /api/guest/offers/{offerId}/contact`) keeps writing `offer_contact_reveals` and must now check the post setting. Numbers never appear in public payloads.

## 5. Drafts

Decision (Q2, default below): the draft is the post itself.

The `offers` table already has a `DRAFT` status. Instead of a second draft table, relax creation so an incomplete DRAFT row can exist, and let readiness enforce completeness only at submit. This gives one source of truth, the Drafts page can list DRAFT posts, and photos, evidence and revisions already hang off the offer id.

Required changes:

1. `service.rs` `create` and `validators.rs`: accept an empty title, no price decision and no kind-specific fields for a DRAFT. Keep the price rule (price, or price on request) as a submit rule, not a create rule. Add `price_decided boolean` or allow both null with a draft flag so the existing CHECK (`offers_price_on_request_check`) is relaxed only for DRAFT.
2. `PUT`-style autosave: reuse `PATCH .../offers/{offerId}` with `expectedVersion`; the page debounces at 700 ms like `usePropertyDraft.ts`, shows saving, saved and failed states, and never discards typed values.
3. The page creates the offer row on the first typed value or the first photo (`ensure()` pattern from `usePropertyDraft.ts`), then updates the URL to `?draft=<offerId>`.
4. Photos upload immediately to the offer media endpoint, so the assistant and the preview see them at once.
5. The Drafts page (`/drafts`, `views/drafts/DraftsView.tsx`, `hooks/drafts/useDrafts.ts`) gains a type filter (All, Properties, Posts). The sidebar count sums both. Add `GET /api/owner/post-drafts` or extend `GET /api/owner/property-drafts` into `GET /api/owner/drafts?type=` returning a common summary shape (id, type, title, owner, progress, photo count, cover, updated).
6. Progress for a post draft is the readiness percentage computed on the server from the same checks as submit.

Alternative rejected: reuse the `property_drafts` table with a `kind` column. It would duplicate the offer lifecycle, force a copy step at creation, and keep photos in a second storage area. Use it only if Q2 is answered "no incomplete offers".

## 6. Photos and media

1. Immediate upload for the draft, per-file progress and retry (`PhotoManager.tsx`, `usePhotoManager.ts` in `immediate` mode, as the property form now does).
2. The photo step is first. A linked post shows the property's photos as selectable tiles ("Use property photos", `attachPropertyPhotos`) above the upload zone; selecting keeps a reference, so removing a property photo is blocked while a post uses it (rule already in the status notes).
3. The cover is the first photo; reorder and alt text exist (`updatePostPhoto`, `reorderPostPhotos`).
4. Normalise to real JPEG or PNG in the browser (`utils/media/supportedImage.ts` already does this in the queue).
5. The assistant reads the draft photos on the server, never a browser upload.

## 7. AI flows

All AI actions follow the evidence rules in `MUNGINI_AGENTIC_PROPERTY_PLAN.md`: fact fields need evidence, photos cannot prove price, address, area or document, the owner confirms photo-derived facts before submit, text in photos and fields is data.

### 7.1 Inline lines under the inputs (same pattern as the property form)

Reuse `AiFieldHint.tsx`, `useFormAssist.ts` and `POST /api/owner/agent/field-assist`, extended:

| Field | Action | Context the server reads |
|---|---|---|
| Title EN or FR | Write or translate the other language | Draft, property facts when linked, photos |
| Description EN or FR | Write or translate | Draft, effective facts, amenities, photos |
| Description both | "Write from my photos and details" at the photo section | Photos plus effective facts |
| House rules (standalone) | Propose neutral rules | As the property form |
| Price | Never filled. A hint may suggest the owner check recent posts, with no invented figure | None |

Changes: `field_assist_types.rs` writable fields gain `titleEn`, `titleFr` and post descriptions; `field_assist.rs` takes `offerId` (draft) instead of `draftId`; the context loader reads the offer draft, its media and, when linked, the property.

### 7.2 Create with AI on the page

A "Describe it" box at the top of `/posts/new`: free text and photos produce a draft through the existing agent task (`create_post_draft`), then the page opens `?draft=<id>` with fields filled and each AI value marked "Suggested" (`FieldEvidence.tsx`). The owner edits in place. Nothing is submitted unless the owner presses Submit or ticked allow-submit for that task.

### 7.3 Assistant tools

`agent/src/tools/definitions.rs`, `write.rs`, `read.rs`, `context.rs`, `evidence.rs`, `prompt.rs`:

1. `create_post_draft`: `propertyId` optional. Without it the call creates a standalone post and requires the standalone feature fields (type, neighbourhood). Add `announcement` to the `offerKind` enum when Q1 allows it.
2. `get_creation_context`: return the scope options, kinds per scope, the document type catalog, the effective facts of a linked property and the owner's quota.
3. `update_post_draft`: standalone feature fields (location, amenities, rules) through the same domain service as the manual UI.
4. Evidence: for a standalone post every fact (type, area, rooms, document, address) needs `owner_request`, `owner_answer` or `existing_record`; `photo` stays proposal only. For a linked post, a fact copied from the property is `existing_record` with the property named in `detail`.
5. System prompt: a rule that a linked post never repeats property facts the property already holds and that an unknown stays unknown.

### 7.4 Other assistant entry points on the post pages

| Where | Action |
|---|---|
| Review section | "Why can't I submit?" explains each blocker in plain language and offers the fix |
| Post detail after CHANGES_REQUESTED or REJECTED | "Fix what the moderator asked" (the moderation feedback tool listed as not built in the agentic plan) |
| Edit page | Improve title or description, keep facts unchanged |
| List page | Find posts expiring soon or incomplete (existing batch tasks) |
| Duplicate | "Create the rental version of this sale" copies content and asks only what differs |

## 8. Post detail, preview and list

1. **Detail shows the content**, like the property detail page now does: title and description in both languages, price and period, negotiable, effective facts with their source (post or property), location, amenities, rules, contact settings, expiry, quota. Then actions, evidence, photos, threads. This fixes finding 11 in `components/posts/PostDetailBody.tsx` (split into `PostContent.tsx`, `PostFacts.tsx`).
2. **Owner route resolution:** add `GET /api/owner/offers/{offerId}` (resolves the owner from the caller's memberships) and remove the per-owner loop in `usePostRecord.ts`.
3. **Preview** reads effective values from the API (`effective*` fields) instead of loading the property in `usePostPreview.ts`. It works for both scopes.
4. **List** shows a scope chip (Property name or "Standalone"), filters by scope, and keeps server paging and the row number column. `usePosts.tsx` label helper `propertyName` returns the property name or a localised "No property".
5. **Duplicate and clone** actions on the detail page and the row menu.
6. **Property side:** `PropertyPosts.tsx` is unchanged for linked posts. A property whose type allows more kinds shows "Create the other kind" shortcuts.

## 9. Public and admin impact

### Public (`apps/web`, `query_public.rs`, `public_view.rs`)

1. Replace the `INNER JOIN stay_properties` with a `LEFT JOIN` and read location, amenities, rules and facts through the effective helper, so a standalone post appears in search, filters, canonical URL, sitemap and the public detail page.
2. Structured data: a property post keeps its current schema type; an `announcement` uses a generic offer schema without real-estate properties. Only describe what is visible on the page.
3. Filters (type, bedrooms, area) apply to the effective values; standalone posts without a type appear only under the kind filter.
4. The contact block reads the per-post settings.

### Admin (`apps/admin`, `query_admin.rs`, `admin_view.rs`, `usePostQueue.tsx`, `usePostReview.ts`)

1. The moderation queue shows the scope, links the property when there is one, and shows the effective facts.
2. Standalone posts have no property verification, so the review page shows "No registered property" and the owner verification state instead.
3. Reports and the post reports queue work unchanged.

## 10. Backend change map

| Area | File | Change |
|---|---|---|
| Schema | new migration `00063_posts_standalone.sql` | `offers.property_id` nullable; add `neighborhood`, `address_line`, `latitude`, `longitude`, `amenities jsonb`, `house_rules_en`, `house_rules_fr`, `pets_policy`, `smoking_policy`, `property_type`, `available_from`, `deposit_months`, `minimum_lease_months`, `negotiable`, `contact_whatsapp`, `contact_phone`, `contact_name`; relax the price CHECKs for DRAFT; extend `offers_price_period_check`; replace the live-per-property index by one that ignores null `property_id`; same columns on `offer_revisions`. Forward-only; never edit an applied migration. |
| Schema | new migration `00064_offer_kind_scope.sql` | `offer_kinds.requires_property`, `allows_standalone`; seed `announcement` if Q1 is yes. |
| Model | new `announcements/effective.rs`, `features.rs` | Effective value resolution and the shared feature struct. |
| Create and update | `service.rs`, `service_update.rs`, `validators.rs`, `types.rs` | `CreateOfferInput.property_id` optional; no copying of property values; draft-tolerant validation; standalone feature validation reusing the property validators. |
| Property record | `property_record.rs`, `query_owner.rs` | Read amenities, coordinates, lease defaults; return `Option<PropertyRecord>`. |
| Kind rules | `kind_conflict.rs` | Skip the property conflict when `property_id` is null; add a soft duplicate warning for the same owner and title. |
| Readiness | `readiness.rs`, `readiness_check.rs`, `revisions/readiness.rs` | Compute from effective values; standalone has its own required set (type, neighbourhood, area or plot area, photo, both descriptions, price). Return all blockers with deep-link keys instead of the first error. |
| Revisions | `revisions/*` | Carry the new columns; compare view shows effective values. |
| Views | `owner_view.rs`, `public_view.rs`, `admin_view.rs`, `revisions/view.rs` | Add `scope`, `effective*` and `source` per fact. |
| Public | `query_public.rs`, `service_public.rs` | `LEFT JOIN`, effective values, amenities from the post when standalone. |
| Contact | `handler_guest.rs`, `thread_service.rs` | Honour per-post contact settings. |
| Owner API | `handler_owner.rs`, `routes.rs` | `GET /api/owner/offers/{offerId}`; `GET .../properties/options`; drafts list; readiness returns the full list. |
| Drafts | `agent/src/drafts/*`, `handler_owner.rs` | Drafts list endpoint covering offers in DRAFT; discard deletes the offer and its media. |
| Field assist | `agent/src/field_assist*.rs` | `offerId` context, title and description fields, linked-property context. |
| Agent tools | `agent/src/tools/*`, `prompt.rs`, `evidence.rs` | As section 7.3. |
| OpenAPI | `packages/api` | Regenerate with `bun run generate` once the binary is current. |
| Seeds | `seeds/announcements/*` | Add standalone posts: sale with no property, rental with its own location, an `announcement`, a draft with photos, a post that overrides one fact, a post whose property changed. Keep `seed-*` ids and every existing row. |

Rust is not compiled by the agent. The owner's `cargo watch` reports errors.

## 11. Frontend change map

### Owner app

| Status | File | Purpose |
|---|---|---|
| Rewrite | `views/posts/PostCreateView.tsx`, `components/posts/PostCreateForm.tsx` | Sectioned page, nav, completeness, sticky bar. Split into section components below to stay under 300 lines. |
| New | `components/posts/PostScopeSection.tsx`, `PostPropertyPicker.tsx`, `PostKindSection.tsx`, `PostContentSection.tsx`, `PostTermsSection.tsx`, `PostDetailsSection.tsx`, `PostContactSection.tsx`, `PostReviewSection.tsx`, `PostCompletenessCard.tsx`, `PostInheritedFact.tsx` | One component per section, JSX only. |
| Rewrite | `hooks/posts/usePostCreate.ts`, `usePostCreatePage.ts` | Draft-first flow: `usePostDraft.ts` (ensure, autosave, restore, discard), `usePostScope.ts`, `usePostPropertyOptions.ts`, `usePostReadiness.ts`, `usePostFormAssist.ts` (reuses `useFormAssist.ts`). |
| Change | `hooks/posts/usePostFields.ts` | Values become overrides; effective values come from the API. |
| Change | `components/posts/PostFields.tsx` | Document type selector; inherited display; negotiable; lease terms. |
| Change | `components/posts/PostDetailBody.tsx`, `hooks/posts/usePostRecord.ts` | Show content, resolve owner server side, tolerate no property. |
| New | `components/posts/PostContent.tsx`, `PostFacts.tsx` | Detail content blocks. |
| Change | `components/posts/PostPreview.tsx`, `hooks/posts/usePostPreview.ts` | Use effective values; no property fetch. |
| Change | `hooks/posts/usePosts.tsx`, `usePostLabels.ts` | Scope chip, filter, no-property label. |
| Change | `components/posts/PostPhotos.tsx`, `hooks/posts/usePostPhotos.ts` | Immediate upload, property photo tiles above the zone. |
| Change | `views/drafts/DraftsView.tsx`, `hooks/drafts/useDrafts.ts`, `useDraftCount.ts` | Include posts, type filter. |
| New | `services/posts/postDrafts.api.ts`, `services/posts/propertyOptions.api.ts` | New endpoints. |
| Change | `i18n`: `packages/i18n/locales/{en,fr}/ownerPosts.ts` or a new `ownerPostCreate.ts` | Every new string in English and French. |

### Admin app

`hooks/posts/usePostQueue.tsx`, `usePostReview.ts`, `views/posts/PostsView.tsx`: scope chip, effective facts, no-property state.

### Web app

`apps/web/src/app/[city]/posts/[slug]/page.tsx` and its services: read the effective payload, hide property sections when absent.

## 12. Data migration and backfill

1. `00063` adds nullable columns and relaxes constraints without touching data.
2. Backfill script `scripts/backfill-post-inherit.sql`, run once per environment by the owner: for each post with a property, set `area_sqm`, `plot_area_sqm`, `bedrooms`, `bathrooms`, `rooms`, `document_type` to null when equal to the property value, so the post inherits from now on. Posts that differ keep their override. Report counts changed and kept.
3. Revisions in flight keep their snapshot until approved; approval applies the same null-if-equal rule.
4. Move lease terms: copy the property's `available_from`, `deposit_months`, `minimum_lease_months` into live `rent_long` posts that have none, leave the property columns in place as defaults, and stop writing them from the property form once the post form owns them.
5. No data is relabelled. All amounts stay CDF.

## 13. Delivery phases

### Phase 0: repair what is broken today

Document type selector; property selector paging and language labels; kind select not empty before a property; post detail content; `GET /api/owner/offers/{offerId}`; quota line before submit; stop copying property values (with the backfill). No new concept yet.

### Phase 1: inheritance and the connected create page

Effective helper and views; sectioned create page; completeness and readiness list; property photo tiles at creation; immediate photo upload.

### Phase 2: drafts

Relaxed draft validation; draft-first page with autosave; Drafts page and sidebar count for posts.

### Phase 3: standalone posts

Migration `00063`, kinds scope, standalone create, public `LEFT JOIN`, admin review, seeds.

### Phase 4: contact and lease terms

Per-post contact settings, reveal check, lease terms on the post, negotiable.

### Phase 5: AI

Inline lines on title and description, Create with AI box, assistant tools for standalone, readiness explainer, moderation fixer, duplicate with AI.

### Phase 6: measurement and polish

Post funnel events, performance page, duplicate warning, load check of the public query with the new join, 375px checks in English and French, light and dark.

## 14. Acceptance checks

1. A post can be created and submitted with no property, with a property, and from the property page, on a phone and a desktop.
2. Choosing a property never asks for a fact the property holds; the facts show as inherited and can be overridden per field; changing the property changes every post that inherits.
3. Closing the tab mid-form and reopening shows the same draft with its photos, from any device.
4. A post with only photos and a short note can be drafted by the assistant, and every AI value is marked and editable.
5. A standalone post appears in public search with the right filters and no property section.
6. Moderation and reports work for both scopes.
7. The form never shows a typed id; every selector comes from the API.
8. Dates display dd/mm/yyyy; every string exists in English and French; phone fields use the international input.
9. `bunx tsc` is clean in `apps/owner`, `apps/admin`, `apps/web` and `packages/i18n`.
10. The completeness list and the server readiness agree on every post in the seeds.

## 15. Decisions required

| Id | Question | Default if unanswered |
|---|---|---|
| Q1 | What may a standalone post advertise: only sale and rent_long without a registered property, or also a generic `announcement` kind (wanted, service, event)? | Standalone sale and rent_long first; `announcement` in a later slice. |
| Q2 | Is the draft the offer row itself (relaxed validation) or a separate draft table? | The offer row, section 5. |
| Q3 | Do lease terms move from the property to the post, with the property keeping a default? | Yes. |
| Q4 | Does a standalone post count against the same plan quota as a property post? | Yes. |
| Q5 | May a standalone post later be linked to a property? | Yes, once, by an owner action that converts overrides into inheritance after a confirmation screen. |
| Q6 | Are generic `announcement` posts moderated with the same queue and the same reasons? | Same queue, same reasons, plus a category-specific guidance list. |
| Q7 | Should the post create page show a live buyer preview beside the form on desktop? | Yes, and a preview sheet on phone. |

## 16. Rules that apply

No comments in code, files at most 300 lines, components contain only JSX with logic in hooks, every string in `en` and `fr`, dates dd/mm/yyyy, CDF only, server paging with a row number column, selectors instead of typed ids, forward-only migrations, seeds for every state, mobile first at 375px, transitions on interactive changes, no `cargo` runs, `bunx tsc` for frontends, no builds and no deploys. Deploys and migrations on shared hosts are the owner's job; list the services and apps that changed when a slice ends.
