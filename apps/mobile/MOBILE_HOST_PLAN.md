# Mobile host management plan

Written 03/12/2026 after reading the owner (host) web app, the backend modules behind it and the current mobile app. This is a map only. No host code exists in `apps/mobile` yet. The next chat starts the build from this file, so it holds the full context. Read it first, then `AGENTS.md`, `MUNGINI_AGENT_RULES.md`, `MUNGINI_MOBILE_RULES.md` and `MUNGINI_UI_DESIGN.md` at the repo root.

In this repo the words "host" and "owner" mean the same thing. The code, routes, i18n namespaces and database call the entity an owner (`owners`, `owner_members`, `/api/owner/...`). The older docs call it a host. This file says "owner" when it names code and "host" when it speaks about the product.

Update 03/12/2026: the application form was removed from mobile. Anyone signed in who taps Post an ad becomes an individual owner at once through `POST /api/guest/owner` (backend `owners/onboarding/instant.rs`, read-checked only, not compiled), then the session is refreshed and the editor opens. The staff approved application stays in the backend and the web apps for businesses. Until the owner rebuilds the backend and runs `bun run generate`, mobile calls this endpoint through `extendedApi`.

Progress, 03/12/2026: Phases 0 to 3 are built and pass `bunx tsc --noEmit --noUnusedLocals` in `apps/mobile`. Decisions taken by the build session: staff approved application kept (ported to mobile), "Post an ad" is a center tab button, first release covers posts, owner messages and contact settings, posts are created without a property, chat is used for buyer threads. Built: application flow, post editor (details with schema driven attributes, photos with gallery and camera, review with readiness and submit), live revisions for LIVE posts, my posts list with status filter, search, quota line and lifecycle actions, post detail, drafts, owner messages (Buying and Selling segment, side OWNER), host contact settings. Entry points: tab bar center button, Account rows (My posts, Drafts, Contact details, Owner application). Locale file `mobileHost` holds the new strings in en and fr. Not done: plan payments and plan list page (quota line only), owner notifications, assistant and statistics (Phase 4), compare dialog for revisions, team invitations management. Not checked: signed in flows on the simulator (sign in needs the user), 375px in English and French for the new screens, endpoint shapes against the running backend. Seeds already cover every listing status, revisions and owners, so no new seed was added.

## 1. Goal

Let anyone post things from the mobile app, Avito style: create a post (a listing) in any category, add photos, price it, submit it for review, then manage it (edit, pause, resume, renew, remove), answer buyers and watch the quota. Today the mobile app is guest only: browse, search, filter, favorites, seller pages, chat as a buyer, account.

Owner decision, verbatim intent: "allow everyone to post things if they want to". Section 8 explains why this needs a product decision, because today becoming an owner needs a staff-approved application.

## 2. Hard rules that matter for this work

Full list is in `AGENTS.md` and `MUNGINI_MOBILE_RULES.md`. The ones that bite most in a posting flow:

- No comments in code. No AI attribution in commits or PRs. Bun only. Max 300 lines per file.
- Components contain only JSX. All logic lives in `use*.ts` hooks next to the component or in the feature `hooks/` folder.
- Every string goes through i18n (`packages/i18n/locales/{en,fr}`). The owner namespaces already exist (section 6.4). Add keys in both languages.
- Dates dd/mm/yyyy, timestamps dd/mm/yyyy HH:mm in the city time zone. Numbers grouped with a non breaking space through `@mungini/utils` (`formatNumber`, `formatCdf`). Money is CDF only.
- Never make a user type an id, slug or code. Categories, regions, listing types, units, option sets come from the API into selectors. Phone fields use the international `PhoneField`.
- Lists paginate on the server and load more on scroll. Pull to refresh on remote lists.
- Never open, grep, count or edit `packages/api/generated.ts`. Regenerate with `bun run generate` in `packages/api` after the owner rebuilds the backend binary. Check the openapi JSON or the Rust source to confirm a field.
- Do not run `cargo`. Do not run JS builds. Verify with `bunx tsc --noEmit` in `apps/mobile` (also `--noUnusedLocals`) and in any package touched.
- Mobile never imports from `apps/web`, `apps/owner` or `apps/admin`. Port the logic by reading it, share through `packages/*` only when two apps use it.
- Forms are bilingual only where the entity is bilingual. Listing text uses `sourceLocale` plus one title and description, not an EN/FR toggle (section 5.3).
- Seed realistic demo data for each feature. Seed ids look like `seed-*`.
- Check phone width (375pt), English and French, light and dark before saying done, and name the screens checked.

## 3. Current mobile app (what to build on)

Stack: Expo SDK 57, React Native 0.86, Bun monorepo, NativeWind, Reanimated, FlashList, expo-image, expo-image-picker, expo-image-manipulator, expo-audio, expo-clipboard, expo-haptics. Run in Expo Go on the iPhone 17 simulator, Metro on 8081. After a reload Expo Go sometimes shows "Cannot find native module ExpoAsset": tap Reload on the red screen and wait for the bundle.

Paths are under `apps/mobile` unless stated.

Navigation is a state based shell, not a router:

- `hooks/navigation/useAppShell.ts` holds the active tab (`home`, `recent`, `saved`, `messages`, `account`, plus `notifications`) and an overlay stack of `ShellRoute { kind; id }`. Kinds today: `post`, `seller`, `chat`, `category`, `following`, `security`, `invitations`, `privacy`. Add new overlay kinds here and render them in `components/navigation/AppShell.tsx`.
- `types/navigation/routes.ts` and `types/navigation/shellTabs.ts` define the kinds and tabs. `components/navigation/TabBar.tsx` and `TabBarItem.tsx` draw the bar.
- Overlay screens use `components/account/sections/SectionFrame.tsx` (slide in from the right, `BackTopBar`, safe area) or the same pattern as `screens/sellers/SellerScreen.tsx`. `components/navigation/BackTopBar.tsx` gives the compact title on scroll, `LargeTitle.tsx` the big title, `ScreenHeader.tsx` the tab header.
- Hardware back is handled per screen with `hooks/account/useSectionBack.ts`.

Data and session:

- `@mungini/session` gives `client` (typed `client.api.GET/POST/...`), `session` (user, permissions, owners), `status`, `city`, `can(permission, ownerId?, propertyId?)`, `reload`, `logout`. Errors map through `apiErrorCode`. `extendedApi(client)` exists for endpoints missing from the typed contract.
- `hooks/auth/useAuthGate.ts` gates actions behind sign in: `gate.require({ kind, action })`. Add a kind for posting if needed (`types/auth/auth.ts`).
- Services live in `services/<domain>/<domain>.api.ts`. Examples to copy the style from: `services/account/*.api.ts`, `services/chat/chat.api.ts`, `services/sellers/sellers.api.ts`, `services/post/post.api.ts`.
- Hooks fetch with the accumulating pagination pattern: see `hooks/account/useFollowingScreen.ts` and `hooks/messages/useConversationList.ts`.

Shared UI (`packages/ui-native`, import from `@mungini/ui-native`): `Screen`, `Text`, `Button` (variants primary, outline, ghost, destructive; optional `icon`), `IconButton`, `TextField` (supports `secure`), `PhoneField`, `Sheet`, `SheetOption`, `SegmentedControl`, `RefreshHost`, `RemoteImage`, `Skeleton`, `haptic`, icons re-exported in `src/icon/icons.ts` (add lucide icons there, and to `iconByName.ts` when used by name). It already contains a full set of native attribute fields in `src/attribute-field/` (45 files): `AttributeField`, `TextAttributeField`, `NumberAttributeField`, `MoneyAttributeField`, `ChoiceAttributeField`, `DependentChoiceAttributeField`, `MultiChoiceAttributeField`, `BooleanAttributeField`, `DateAttributeField`, `YearAttributeField`, `PhoneAttributeField`, `UrlAttributeField`, `PriceModelField`, `PickerField`, `FieldFrame` and the filter variants. The filter variants are used by the category filters sheet. The value fields are built for this exact feature and not yet used by any mobile screen. Read `attributeFieldTypes.ts` there before using them.

Shared logic already usable on mobile (`packages/hooks`, `packages/utils`, `packages/types`): `useCategoryTree`, `useCategorySchema`, `useSchemaForm`, `usePriceModelForm`, `useOptionSearch`, `useAsyncResource` (catalog), chat hooks (`useChatThread` takes a viewer side `'USER'` or `'OWNER'`), notification hooks, plus `@mungini/utils` catalog helpers (`createCatalogCopy`, `validateAttributes`, `visibleAttributes`, `groupAttributes`, `toAttributePayload`, `violationMessage`, `formatNumber`, `formatCdf`, `formatDay`, `formatDateTime`, `timeAgo`, `formatChatDay`). The web owner app builds its listing form entirely from these.

Existing mobile pieces the host work reuses or extends:

- Messages tab and `ChatScreen` (guest chat). Owner chat uses the same hooks with side `'OWNER'` and the `/api/owner/chat/...` endpoints, which take an `ownerId` query parameter.
- Photo picking and resizing: `hooks/messages/useChatImage.ts` (expo-image-picker, resize to 1600 px, JPEG base64). Port the idea for post photos.
- Account screen with sections (`screens/account/*`, `components/account/sections/*`), plus the four recently added sections (following, security, invitations, privacy). "Invitations" already accepts owner team invitations as a guest, which is how a user can join an existing owner.
- Post card and detail rendering with relative dates, copyable record number, hidden address and phone handling (`addressHidden`, `phoneHidden` on the post view). The hide address and phone feature was added end to end in a separate session; the owner form has `hideAddress` and `hidePhone` toggles (`apps/owner/src/components/posts/ListingPrivacyFields.tsx`).

Dev environment facts: Postgres container `mungini-db-dev`, user `mungini`, database `mungini_dev`. Ad hoc SQL on the local dev DB is allowed only when the owner asks. Dev password for all demo accounts is `MunginiDemo2026!` (shown in the web sign in form hint). Example account: `applicant.goma@example.com`. Find owner accounts by joining `owner_members` to `identity_users`. Simulator text entry is blocked for the agent, so sign in has to be done by the user.

## 4. How the host side works today (owner web app)

App: `apps/owner` (Vite, React 19, React Router 7), port 5273. It is registry driven: `src/modules/registry.ts` lists modules with `id`, `labelKey`, `section`, `route`, `icon`, `permission`. Modules relevant to posting:

| Module | Route | Permission | Purpose |
| --- | --- | --- | --- |
| posts | `/posts` | `offers.read` | list, create, detail, edit, preview |
| drafts | `/drafts` | `offers.read` | unfinished posts and property drafts |
| assistant | `/assistant` | `offers.read` | AI assistant: photos to draft |
| assistantCredits | `/buy-credits` | `plans.purchase` | buy assistant credits |
| plan | `/plan` | `plans.read` | plans, quota, payments |
| messages | `/messages` | `messages.write` | owner side chat |
| notifications | `/notifications` | none | feed |
| onboarding | `/onboarding` | none | become an owner (application) |
| properties | `/properties` | `properties.read` | real estate and stay assets (optional link for a post) |
| team | `/team` | `owners.team` | members and invitations |
| stats | `/stats` | `analytics.read` | post statistics |

Reservations, calendar, tasks, rates, reviews, settlements, cases, templates, dashboard and reports are stay modules gated by `requires: 'stays'`. They are out of scope for a first mobile host release.

### 4.1 Source files to read and port (all under `apps/owner/src`)

- Create: `views/posts/PostCreateView.tsx`, `hooks/posts/usePostCreatePage.ts`, `hooks/posts/useListingForm.ts`, `hooks/posts/useListingFormFields.ts`, `components/posts/PostCreateForm.tsx`, `ListingFormFields.tsx`, `ListingPrivacyFields.tsx`, `types/posts/listingForm.ts`, `utils/posts/listingPrice.ts`.
- Edit with live revisions: `hooks/posts/usePostEditForm.ts`, `usePostEditor.ts`, `components/posts/PostEditForm.tsx`, `RevisionBanner.tsx`, `RevisionCompareDialog.tsx`, `hooks/posts/useRevisionCompare.ts`, `services/posts/revisions.api.ts`, `types/posts/revisions.ts`.
- Photos: `hooks/posts/usePostPhotos.ts`, `hooks/posts/usePhotoLimits.ts`, `hooks/media/usePhotoManager.ts`, `useLocalPhotoQueue.ts`, `components/media/*`.
- Lists and detail: `views/posts/PostsView.tsx`, `hooks/posts/usePosts.tsx`, `usePostRecord.ts`, `usePostFacts.ts`, `usePostPreview.ts`, `components/posts/PostDetailBody.tsx`, `PostActions.tsx`, `PostFacts.tsx`.
- Quota and plans: `hooks/posts/usePostQuota.ts`, `hooks/plans/useOwnerPlan.tsx`, `services/plans/plans.api.ts`, `types/plans/plans.ts`, `views/plans/PlanView.tsx`.
- Drafts: `hooks/drafts/useDrafts.ts`, `postDraftProgress.ts`.
- Onboarding: `hooks/onboarding/useOnboarding.ts`, `views/onboarding/OnboardingView.tsx`, `services/owner/owner.api.ts`.
- Buyer enquiries on a post and owner chat: `hooks/posts/usePostThreads.tsx`, `components/posts/PostThreads.tsx`, `hooks/chat/useOwnerChat.ts`, `services/chat/*`.
- Assistant (later phase): `views/assistant/*`, `hooks/assistant/*`, `services/assistant/*`.

## 5. Backend map

Rust workspace in `backend/crates`: `kernel` (auth, permissions, errors, paging, audit, outbox), `domain` (modules), `api` (routes, OpenAPI), `jobs`, `agent`. Migrations are in `backend/migrations` (last one at time of writing: `00135_listing_contact_visibility.sql`). The Rust module that owns listings is still called `domain/src/announcements` (the SQL table is `listings`). The API contract is `GET /api/openapi.json`, viewer at `/api/docs`.

### 5.1 Owner and onboarding

- `domain/src/owners` (routes in `routes.rs`, onboarding in `onboarding/`).
- Becoming an owner: a user creates an application `POST /api/owner/applications` (display name, kind `INDIVIDUAL` or `BUSINESS`), uploads documents `POST /api/owner/applications/{id}/documents` (base64, kinds from `GET /api/public/owner-reference`), submits `POST .../submit`, may withdraw. Statuses: `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `WITHDRAWN`. A user can have one open application (`PENDING_REVIEW` or `APPROVED`).
- Staff decision (admin app, `POST /api/admin/owner-applications/{id}/decision`): approval inserts the `owners` row (status `ACTIVE`), an `owner_members` row with `is_primary = true`, sets `identity_users.role = 'owner'`, and emits the `owner.created` event. A post can only be created and submitted while the owner is `ACTIVE`.
- Membership list for the signed in user: `GET /api/owner/owners`. The session also carries `owners` and `permissions` (grants with `scopeType` `OWNER` or `PROPERTY`). The web uses `session.owners[0]` as the default owner for new posts and lets the user pick when there are several.
- Team: members and invitations under `/api/owner/owners/{ownerId}/members|invitations`. A guest accepts an invitation with `POST /api/guest/invitations/{id}/accept` (already in the mobile Invitations screen).

### 5.2 Listings (posts)

Module `domain/src/announcements`, routes in `routes.rs` (`owner_routes`). All owner routes are scoped by `ownerId` in the path and enforced on the server. Key endpoints (confirm exact shapes in the openapi JSON, never in `generated.ts`):

- `GET/POST /api/owner/owners/{ownerId}/listings` (list with `page`, `pageSize`, `status`, `listingType`, `q`, `propertyId`; create).
- `GET/PATCH /api/owner/owners/{ownerId}/listings/{listingId}`; `GET /api/owner/listings/{listingId}` (by id only).
- Lifecycle actions, all `POST` with `{ expectedVersion }`: `.../submit`, `.../pause`, `.../resume`, `.../renew`, `.../remove`.
- `GET .../listings/{listingId}/readiness` (what is missing before submit).
- `GET /api/owner/post-drafts` (the owner's draft posts, paged).
- Photos: `GET/POST .../media`, `PATCH/DELETE .../media/{mediaId}`, `POST .../media/reorder`, `POST .../media/from-property`.
- Live revisions: `GET/POST .../revisions`, `GET/PATCH .../revisions/{revisionId}`, `POST .../revisions/{id}/cancel`, and revision media endpoints mirroring the listing ones.
- Buyer threads on a post: `GET /api/owner/.../threads` (see `handler_owner_threads.rs`).
- Reference data used by the form (public): `GET /api/public/categories?city&lang` (tree), `GET /api/public/categories/{id}/schema?city&lang` (attribute schema, option sets, rules), `GET /api/public/regions?city&lang`, `GET /api/public/languages`.

Create body (`CreateOfferInput`, from `apps/owner/src/hooks/posts/useListingForm.ts`): `categoryId`, `listingType`, `sourceLocale`, `title`, `description`, `regionId?`, `hideAddress`, `hidePhone`, `price { model, cdf, maxCdf, period, unit }`, `attributes`, optional `propertyId`. Update adds `expectedVersion` (optimistic locking, a stale version returns a conflict).

Status lifecycle (owner side labels are in `ownerPosts.statuses`): `DRAFT` (editable) to submit, then `PENDING` review, then `LIVE`, `CHANGES_REQUESTED` (editable, resubmit), `REJECTED`, `PAUSED` (editable, resume), `EXPIRED` (renew), `REMOVED`. Actions allowed per status: DRAFT and CHANGES_REQUESTED submit or remove; PENDING remove; LIVE pause or remove; PAUSED resume or remove; EXPIRED renew or remove; REJECTED remove.

Editing a LIVE post does not change it directly. The web creates or reuses a pending revision (`POST .../revisions` with `expectedOfferVersion`), the owner edits the revision and its photos, and a reviewer approves. The live post stays visible until approval (decision 30/11/2026). Mobile must follow the same flow.

Rules enforced by the server (do not duplicate in the client beyond UX hints):

- Category must be a leaf. Listing type, price model, period and unit come from the category rules (`catalog/rules`). Price on request is allowed on any kind.
- Attribute values are validated against the category schema (`catalog/validation`). Required level differs for draft and publish. The shared `validateAttributes` util mirrors it with `mode: 'draft' | 'publish'`.
- Photos: count between `photosMin` and `photosMax` of the category (default max 12), each input at most 5 MiB, JPEG, PNG or WebP, the MIME type must match the real bytes, uploaded as base64 JSON (`fileName`, `mimeType`, `contentBase64`, `altEn`, `altFr`). Max input decode guard 256 MB. The server makes derivatives. An over limit upload returns `MEDIA_LIMIT_REACHED`.
- One kind at a time per property (a live sale post blocks a rental post on the same property and reverse) when a post is linked to a property.
- Moderation: levels per category (default `STANDARD`), checks, duplicate detection, seller trust list, report reasons (`domain/src/moderation`). Decisions carry reason codes (`ownerPosts.reasons`) and optional guidance text shown on the post.
- Quota per owner plan and per category limits (`domain/src/plans`, endpoints `GET /api/owner/owners/{ownerId}/plan`, `/plans`, `/plan-payments`, `/plan/category-usage`). The web shows "used of limit" under the editor. Whether a brand new owner gets a free plan and how many posts it allows is not verified (section 8, question 5).
- Hide address and phone (`hideAddress`, `hidePhone`): enforced by the public API, a hidden post returns no location and no contact mask and the reveal endpoint refuses.
- Contact reveal for buyers: `POST /api/guest/sellers/{ownerId}/contact` returns the seller WhatsApp number (guest side). The seller contact phone and email come from the owner record (`guest_contact_phone`, `guest_contact_email`, see `domain/src/owners/contact.rs`). The mobile owner profile needs a screen to edit them (not verified whether an owner settings endpoint is exposed to members, check `settings` module in the owner app: `views/settings`).

### 5.3 Language of listing content

Listing text lives in `listing_translations` (and revision translations). The owner writes one title and one description in a chosen `sourceLocale`. Other languages come from the admin translation queue. The mobile form needs a source locale selector fed by `GET /api/public/languages`, defaulted to the app language. Do not add an EN/FR toggle inside the form.

### 5.4 Assistant (phase 3)

Crate `backend/crates/agent`. Endpoints under `/api/owner/agent/...` (`tasks`, `usage`, `field-assist`, `evidence`, `credit-packs`, `credit-purchases`, `credit-ledger`) and `/api/owner/property-drafts`. The assistant takes up to 6 photos and writes a draft post that the owner confirms. It is charged in credits, which are bought through payment requests. Plan doc: `MUNGINI_AGENTIC_PROPERTY_PLAN.md`. Out of scope for the first release; design the post form so an "Ask AI" entry can be added later.

### 5.5 Notifications and chat for owners

- Owner notifications use the same feed hooks as guests (`packages/hooks/src/notifications`). The mobile app already has a notifications screen for guests.
- Owner chat: `/api/owner/chat/conversations`, `.../{id}/messages`, `.../read`, `/unread`, `block`, `unblock`, `report`, all with `ownerId` in the query. A guest starts a conversation about a post with `POST /api/guest/chat/conversations` (`kind: 'POST'`, `subjectId`), which is already wired in mobile.

## 6. Gaps: what mobile lacks

### 6.1 Missing screens and flows

1. Owner mode entry: nothing in the shell tells whether the user is an owner, offers "Post an ad", or lists "My posts".
2. Becoming an owner (application flow with documents) or a lighter alternative (section 8).
3. Post create form: category picker (tree), listing type, region, title, description, price model form, schema driven attributes (45 native field components exist), hide address and hide phone toggles, source locale.
4. Photo manager: pick several, reorder, cover, alt text, remove, per category limits, upload progress, retry, 5 MiB and format handling.
5. Readiness and submit flow with a clear list of what is missing.
6. My posts list (status filter, search, type filter, pagination, row actions) and post detail (status, moderation reason and guidance, facts, photos, actions, buyer threads).
7. Live revision editing with banner, compare and cancel.
8. Drafts (list, continue, discard).
9. Quota line and plans page (and plan payment request if payments are in scope).
10. Owner side messages: a conversation list per owner, same `ChatScreen` with side `'OWNER'`.
11. Owner settings: display name, contact phone and email, language, team (later).

### 6.2 Missing shared building blocks

- A host layer in the session: selected owner id (persist in `@mungini/storage` or `expo-secure-store`), `can(...)` checks on mobile for `offers.read`, `offers.write` (check exact names in `kernel/src/permissions/names.rs`) and others.
- Services: `services/host/*.api.ts` for owners, listings, revisions, media, plans, drafts, owner chat. Port from `apps/owner/src/services/*` with the same error mapping through `apiErrorCode`.
- Types: `types/host/*` from the generated component schemas (`OfferOwnerView`, `CreateOfferInput`, `UpdateOfferInput`, `OfferMediaView`, `OfferReadiness`, `PlanQuotaView`, revision schemas). Use `components['schemas'][...]` from `@mungini/api` the way `apps/mobile/types/account/sections.ts` does, never read `generated.ts`.
- A native photo queue (pick, compress, upload one by one with retry) replacing the web `usePhotoManager` and `useLocalPhotoQueue`.
- A native category tree picker (breadcrumb sheet, only leaves selectable) and a region picker with parent labels.

### 6.3 Shell changes

- Add a center "Post" action in `TabBar` (Avito pattern) that opens the create flow, gated by sign in and by owner state. Keep the five tabs working. Check how the tab bar looks with a raised center button before deciding.
- Add overlay kinds in `ShellRoute`: `post-create`, `post-edit`, `my-post`, `my-posts`, `drafts`, `plan`, `owner-chat` (names to be decided). The overlay stack already supports pushing several screens.
- A "My posts" entry on the account screen and a segment or filter for owner conversations in Messages.

### 6.4 i18n namespaces to reuse (already in `packages/i18n/locales/{en,fr}`)

`owner`, `ownerPosts` (statuses, reasons, errors, price labels), `ownerPostEditor`, `ownerDrafts`, `listingForm`, `priceModels` (listing types and price models), `attributes`, `catalogErrors`, `guestAuth`, `chat`, plus the mobile `mobile` namespace for mobile only wording. Read the web components to see which keys each screen uses. Add mobile only keys to `mobile.ts` in both languages. Use the `useNamespaceCopy` helper (`hooks/account/useNamespaceCopy.ts`) to read a namespace by name.

## 7. Proposed build plan

Phases are ordered so each ends with something usable. Each slice follows the repo process: read the sibling, backend gap first if any (migration, handler, permission constant, route, regenerate), then services, types, hook, component, screen, i18n, seed, verify.

Phase 0, decisions and foundations
- Get the answers in section 8.
- Confirm the permission names for owner members and what a newly approved primary owner holds (read `kernel/src/permissions`, `domain/src/owners/membership.rs`).
- Add the host layer to the session usage on mobile (selected owner, `isOwner`, `can`) and a `useOwnerContext` hook.
- Add a "Post an ad" entry point with the sign in gate and the not-an-owner state (leads to onboarding or the chosen quick path).

Phase 1, post a listing
- 1a Services and types for listings, readiness, media, quota (`services/host`, `types/host`).
- 1b Create flow screen: category picker, type, region, title, description, price, attributes, privacy toggles, source locale. Reuse `useCategoryTree`, `useCategorySchema`, `useSchemaForm`, `usePriceModelForm` and the native attribute fields. Split into steps if one screen is too long (category first, then details, then photos, then review), keeping each file under 300 lines.
- 1c Photo manager (pick, resize with expo-image-manipulator, upload base64, reorder, cover, alt, remove, limits).
- 1d Review and submit with the readiness checklist. After submit show the PENDING state.

Phase 2, manage posts
- 2a My posts list with status chips, search, pagination, quota line. Row actions: edit, pause, resume, renew, remove with confirm sheet.
- 2b Post detail: status, moderation reason and guidance, photos, facts, buyer threads, link to the public view.
- 2c Edit flow with live revisions (create or reuse revision, edit, photos on the revision, cancel, compare). Edit of DRAFT, CHANGES_REQUESTED and PAUSED goes through the listing endpoints directly.
- 2d Drafts screen.

Phase 3, running the business
- 3a Owner messages: conversation list per owner, `ChatScreen` with side `'OWNER'`, unread badge.
- 3b Plan and quota page, plan payment request if the owner confirms mobile payments are in scope (payments doc: `docs/payments-and-billing.md`).
- 3c Owner profile: display name, guest contact phone and email, team invitations.
- 3d Notifications for owner events.

Phase 4, assistant and statistics
- Assistant (photos to draft, field assist, credits) and post statistics, after the manual flow is solid. Keep manual and assistant parity as `MUNGINI_AGENTIC_PROPERTY_PLAN.md` section 7.5 asks.

Suggested split for parallel sessions once Phase 0 is done: services and types (1a) first, then the create flow (1b) and the photo manager (1c) can run in parallel in separate worktrees, then 1d. Phase 2 slices touch different screens and can run in parallel after 1a.

## 8. Decisions needed from the owner before coding

1. Who can post: keep the staff approved owner application (documents, review), or add a light path for individuals so "everyone can post". Options: (a) keep the application and just port it to mobile, (b) auto approve individual owners with phone or email verified and no documents, limited by a small free quota, (c) allow posting as a verified user with moderation on every post, with owner records created silently. The backend today only supports (a). (b) and (c) need backend work in `domain/src/owners/onboarding` and the moderation settings, plus a seed and admin visibility.
2. Is the "Post an ad" button a center tab action, a floating button on home, or both.
3. Photo rules on mobile: allow camera capture as well as the gallery, minimum photo count (comes from category rules), and whether to compress client side to 1600 px JPEG (recommended, the server accepts 5 MiB per photo).
4. Scope of the first mobile release: posts only (Phases 0 to 2), or also owner messages and plans (Phase 3). Stay modules (reservations, calendar, rates, reviews, settlements) stay out.
5. Free plan and quota for a new owner: confirm what the seeded default plan allows, and whether plan payments (mobile money) are in the first release.
6. Properties: real estate posts may link to a property (`propertyId`) and reuse property photos. For the first release, confirm that mobile posts are created without a property (all categories), and that property management stays on the web.
7. Buyer threads on a post versus guest chat: the owner API has post threads (`handler_owner_threads.rs`) and the chat module. Confirm that mobile uses chat only and which of the two is current.

## 9. Unverified and risks

- Rust is read-checked only by earlier sessions. Nothing here was run against the backend by this mapping session. Test every endpoint against the dev backend before relying on a shape.
- Exact permission names for owner members (`offers.read`, `offers.write`, `plans.read`, `plans.purchase`, `messages.write`, `owners.team`, `analytics.read` appear in the owner registry). Confirm the write names in `kernel/src/permissions/names.rs`.
- Whether a user can be both a guest and an owner member in one session (identity doc says the token has one role; the approval query sets the role to `owner` only when it was `guest`). Check what the mobile guest screens do for an owner account (the guest endpoints may reject the `owner` role).
- Whether an owner may belong to more than one city. Posts are city scoped; `session.city` and the city switcher on mobile must follow the post owner's city (`CITY_VIEW_ONLY` is returned for writes when the session city differs).
- The native attribute fields were built but never exercised in a mobile form. Expect bugs in dependent choices, multi choice amenities and the money field.
- Base64 JSON uploads of up to 5 MiB per photo can be slow and memory heavy on low end Android. Upload one photo at a time, show progress, and retry.
- Keyboard handling: the shared `Screen` applies `padding` keyboard avoidance on both platforms. Long forms inside a `ScrollView` need `keyboardShouldPersistTaps="handled"`.
- Expo Go limits: the host features use only modules already in Expo Go (image picker, manipulator, audio, clipboard). A custom dev build is needed only if a native module outside Expo Go is added.

## 10. Checklist for the first session of the build

1. Read this file, the four root rule files and the web sources in section 4.1.
2. Ask the owner the questions in section 8 that block Phase 0 (at minimum 1, 2 and 4).
3. Confirm the endpoint shapes in the openapi JSON (`/api/openapi.json` on the running backend), not in `generated.ts`.
4. Run `bun run generate` in `packages/api` only if the owner rebuilt the backend.
5. Build in slices, type check after each (`bunx tsc --noEmit` in `apps/mobile`), then check on the simulator with an owner account.
6. Record what changed and what is open in `MUNGINI_ROADMAP.md` when a slice ends.
