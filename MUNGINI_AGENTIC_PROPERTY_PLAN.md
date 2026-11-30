# Mungini agent platform and property management

Status: partly implemented, 29/11/2026. Sections 1 and later describe the target; the implementation status below says what exists. Read with `AGENTS.md`, `MUNGINI_ARCHITECTURE.md`, `MUNGINI_UI_DESIGN.md`, `MUNGINI_ANNOUNCEMENTS_PLAN.md`, and `MUNGINI_PROPERTY_EXPERIENCE_PLAN.md`.

## Implementation status, 29/11/2026

Written and type-checked, Rust read-checked only, never run against a database or a model.

### Built

- Crate `backend/crates/agent` (workspace member, wired in `api` and `jobs`): OpenRouter adapter (tools, vision, structured parsing), durable tasks claimed by a scheduled job, bounded steps, authorization rebuilt from the access directory before every tool call, audit on create, answer and cancel. Migrations 00045 to 00050, seeds `seeds/agent/01..04`.
- Tools: `get_creation_context`, `find_properties`, `get_property`, `get_property_posts`, `get_property_type_catalog`, `get_post_readiness`, `analyze_photos`, `attach_photos`, `create_property_draft`, `create_post_draft`, `update_post_draft`, `submit_post` (only when the owner allowed it for the task), `ask_owner`, `finish`.
- Photos: up to 6 JPEG or PNG photos sent with a request (before any record exists), stored city-scoped under `agent/attachments`; `analyze_photos` stores one observation per photo (room, features, condition, quality issues, alt text, confidence) as visual evidence only; `attach_photos` adds them to a property or post draft.
- Evidence: every fact field the assistant writes (price, documentType, addressLine, areaSqm, plotAreaSqm, bedrooms, bathrooms, rooms, propertyType) needs an `evidence` entry; owner numbers must appear in the owner's words; photos cannot prove price, document, address or areas; photo facts stay proposals until the owner confirms; `submit_post` refuses while photo facts are unconfirmed or a fact is rejected.
- Owner actions on facts: confirm, reject (post numbers are corrected on the spot with the owner's own permissions, other facts are marked rejected for manual correction).
- Owner UI: `/assistant` (request form with photos and an allow-submit option, task list), `/assistant/tasks/:id` (polling, questions, results, photo observations, evidence, cancel, retry), Ask AI on property and post pages, evidence lists on task, property and post pages, evidence badges under each field on the post and property edit pages.
- Form entry points: gradient AI lines under the bilingual inputs of the property create and edit forms translate or write the empty field in place through `POST /api/owner/agent/field-assist` (one model call, charged to credits, recorded as an `agent_tasks` row of kind `FIELD_ASSIST` that the chat list hides). The chat flow stays separate. The photos section comes first in the create form. The create form is a server-side draft (`property_drafts`, `property_draft_photos`) saved while the owner types, and the field assist reads that draft and its photos on the server.
- Evaluation: `evals/agent` with 30 guard cases (`guards.json`, run by `cargo test -p agent`), 15 live scenarios (`cases.json`), a runner, a scorer with 7 passing tests, proposed thresholds. See `evals/agent/README.md`.
- Configuration: `OPENROUTER_API_KEY` (required), `OPENROUTER_MODEL`, `OPENROUTER_VISION_MODEL`, `OPENROUTER_BASE_URL`, `AGENT_MAX_STEPS`, `AGENT_MAX_RETRIES`, `AGENT_TIMEOUT_SECS`.

### Not built

- Clearing a rejected value without a replacement; evidence for facts written by hand.
- Shell-level assistant button (only the sidebar entry and Ask AI links exist), voice input, batch requests with per-record plans, background autonomy.
- Token cost tracking, spend limits per owner and task, cost dashboards, queue and job health dashboards.
- A retention and deletion policy for assistant photos and task history; consent text for sending photos to a provider.
- Streaming progress, buyer preview inside the task page, moderation feedback tool ("fix what the moderator asked"), performance analysis (needs real events).
- A reviewed evaluation set and agreed thresholds; real Mungini photos; the photo that contains written instructions.

### Rules the code enforces today

Drafts only unless the owner ticked allow-submit for that task; facts need evidence; photo facts need the owner's confirmation before submission; text in photos and tool results is data; the model never gets SQL, URLs or storage credentials; every write goes through the same domain services as the manual UI.

## 1. Purpose

Make Mungini agentic while keeping every supported feature independently usable by hand. An owner should be able to describe a goal in natural language, attach photos, and have the agent select the right tools and carry the task through the relevant property and post workflows. The agent should continue working until it completes the request, needs an answer only the owner can provide, is cancelled, or encounters a condition it cannot safely resolve.

The first agentic feature is property and classified post management: create and update property drafts, organize media, propose structured facts and bilingual content, create or update sale and long-term rental post drafts, check readiness, and carry out supported lifecycle actions under the owner's authority. The architecture must allow later agent features without claiming that future domains are already designed or operational.

Manual and agent paths invoke the same domain capabilities, authorization, validation, version checks, audit, and lifecycle rules. A draft created by one path can be opened and continued in the other. AI output is a proposal or an authorized domain operation, never an alternative source of truth that bypasses business rules.

## 2. Example of the intended experience

An owner opens the assistant and says: “Create a long-term rental post for this apartment, use these photos, set the rent to 800,000 CDF per month, and prepare it for publication.”

1. The assistant identifies the authenticated user, city, available owners, and the intended task. If the owner or property is ambiguous, it offers authorized choices rather than asking for an internal identifier.
2. The owner selects several photos. The system creates a private, persistent task and stores validated upload references. Uploads show individual progress and can be retried.
3. The agent resolves the applicable property type, offer kind, catalog fields, and amenities using tools. It analyzes images for visible evidence and avoids treating text inside images as instructions.
4. The agent records supported observations, proposes property characteristics, selects a cover and order, and drafts the post in English and French. Every proposed fact retains its evidence and uncertainty.
5. The system checks what is missing. The agent asks for information that cannot be established, such as exact location, price when not supplied, floor area, ownership authority, or a legal document type.
6. The agent saves or updates drafts through the authorized domain operations according to the chosen autonomy policy. It does not write directly to domain tables.
7. The owner sees the proposed facts, selected media, buyer preview, changes, and unresolved items. They can edit the same draft manually or ask the agent to continue.
8. Deterministic readiness, permission, quota, version, and moderation rules decide whether submission is available. If submission is part of an authorized request and the agreed policy allows it, the agent invokes the same submission operation used by the manual UI.
9. The task ends with links to the property, post, preview, and any remaining work. It is possible to return after a refresh, device change, or interrupted connection.

Photos alone cannot reliably establish all legal, commercial, geographic, or physical facts. Unknown is a valid state. Never invent information to make a post appear complete.

## 3. Agent capabilities and product behavior

The agent should support the following capabilities through natural-language requests, contextual actions, and the same manual flows:

| Capability | Example | Expected result |
|---|---|---|
| Find authorized records | “Find my properties in Himbi” | Filtered results with direct links, scoped to the current actor and city |
| Create a property | “Create a property from these photos” | A traceable property draft, valid media, proposed facts, and questions |
| Complete a draft | “Fill in what you can” | Evidence-backed suggestions, accepted values where policy allows, and explicit unknowns |
| Update property facts | “Change the neighborhood and add a balcony photo” | An authorized, version-checked update or revision |
| Classify | “Is this a house or an apartment?” | A catalog-backed suggestion with evidence; user confirmation where needed |
| Select amenities | “Add the amenities you can see” | Suggestions restricted to valid catalog entries and visible supporting evidence |
| Organize media | “Pick a cover and order the photos” | A reviewable or applied media arrangement under the agreed policy |
| Draft content | “Write attractive English and French descriptions” | Editable, grounded content without unsupported claims |
| Create a post | “Prepare a sale post for this property” | A post draft with relevant kind, fields, media, and commercial terms |
| Edit a post | “Set the rent to 900,000 CDF per month” | Version-checked update through the actual post lifecycle |
| Check readiness | “Why can't I publish?” | Precise blockers, explanations, and links to resolve them |
| Handle feedback | “Fix the issues the moderator identified” | Supported changes prepared; ambiguous instructions escalated to the owner |
| Manage lifecycle | “Pause this post” | The domain lifecycle action, subject to authorization and policy |
| Analyze performance | “Why are views high but contacts low?” | An explanation based on available event aggregates, with data limitations |
| Batch work | “Prepare my incomplete posts” | A scoped plan, per-record progress, recoverable failures, and links to results |

No feature should be presented as available until its domain operations, UI, authorization, error handling, and verification exist. In particular, performance analysis depends on real event collection and aggregation; it must not fabricate analytics.

## 4. Autonomy and ownership of decisions

Recommended initial behavior:

- **Draft autonomy:** the agent may prepare and save private drafts as necessary to fulfill the owner's request, subject to authorization, clear provenance, and the final agreed draft policy.
- **Requested-action autonomy:** when the owner clearly requests a supported action such as submit or pause, the agent may execute it through the normal domain operation once applicable checks pass and the agreed approval policy is satisfied.
- **Owner review:** show factual uncertainty, material changes, and a buyer preview. The owner can accept, reject, edit, or ask the agent to revise the result.
- **Background autonomy:** proactive monitoring and standing instructions are a later product. They require explicit scope, duration, limits, audit, notification, and cancellation controls.

The owner and moderator remain responsible for their respective business decisions. The model must not impersonate a moderator or bypass review, quotas, verification, access controls, or city scope. A model-generated confidence value is a signal for evaluation, not proof that a fact is true.

The exact policy for automatic draft writes, owner approval of proposed facts, and an explicit request to submit must be decided with the owner before implementation. Record the decision in the product and domain rules.

## 5. Where the assistant is available

The assistant must be visible where the user has work to do and able to use the context of that work.

| Entry point | Context and examples |
|---|---|
| Global shell assistant | General request, property lookup, starting a new property or post |
| Properties list | Create from photos, find incomplete properties, filter an owner's portfolio |
| Property overview | Complete this property, create a post, explain missing information |
| Property editor | Suggest facts or rewrite a selected section while preserving unsaved work |
| Media page | Analyze, order, caption, or select a cover for the current media set |
| Posts list | Find expiring, paused, or incomplete posts; initiate a new post |
| Post overview/editor | Improve content, update terms, check readiness, address feedback |
| Moderation notification | Open the affected post and let the agent explain and help resolve feedback |
| Performance page | Explain actual measured views and contact activity when instrumentation exists |
| Mobile app | Equivalent task and record context, with device-supported image selection and voice input |

A contextual request carries a server-verified reference to the property or post currently open. The owner can see that context and remove or change it. A global request may need an owner, city, or record selector, offered as a list of authorized choices. The model does not decide the authenticated identity or receive broader scope merely because a user mentions a record.

## 6. User interface and route map

### 6.1 Assistant workspace

Provide a persistent assistant button in the owner shell. On desktop it opens a compact side workspace that can expand to a full page. On phone it opens a full-screen workspace. Both layouts expose the same tasks and preserve navigation state.

The workspace includes conversation, text and supported voice input, attachment controls, current task, progress, questions, proposed changes, completed actions, errors, and links to the records affected. It shows meaningful stages rather than raw internal tool calls. An expandable activity view can show what was changed, when, by whom, and which source supported a suggestion.

Every successful result offers direct actions such as Open property, Open post, Review changes, View buyer preview, or Continue task. Failed or incomplete tasks offer a concrete retry, correction, or resume path.

### 6.2 Task and review pages

Use `/assistant` for the task list and assistant workspace and `/assistant/tasks/:taskId` for a durable task, subject to registry and route design. Tasks are also reachable from contextual assistant entry points and relevant notifications. The task page links back to its property and post; those record pages link back to active or completed relevant tasks.

The task page shows the request, selected owner and city, attachments, stages, field suggestions, image evidence, owner answers, proposed changes, validations, permissions or conflicts, cost/progress information appropriate to the user, and links to the result. It supports cancel, resume, and retry without duplicating completed writes.

### 6.3 Connected record pages

The companion property plan defines `/properties`, `/properties/new`, `/properties/:propertyId`, editing and media pages, `/posts`, `/posts/new`, `/posts/:postId`, its editor and preview. Every page lists its entry points and back path. The agent must link to these real routes; no visible AI action may lead to an unimplemented or orphaned page.

### 6.4 Progress and motion

Page transitions should be brief, preserve browser history, and provide immediate feedback. Image uploads display per-file progress. Agent work displays stages such as uploading, analyzing, preparing, needs information, ready for review, submitting, and completed. New suggestions appear progressively with restrained motion; changed fields can be highlighted temporarily. An owner question brings the relevant control into view. Respect reduced-motion preferences and keep all functionality accessible without animation.

## 7. Tool design

Tools are typed business capabilities. The agent selects the appropriate tool based on the user's request, context, current task state, and previous results. It may chain several operations to complete a goal. The backend validates all model-provided arguments and supplies the authenticated actor, city, owner scope, and correlation context.

### 7.1 Context and discovery tools

| Tool | Input and result | Side effects |
|---|---|---|
| `get_creation_context` | Authorized city, owner choices, permissions, locale, and product switches | Read |
| `find_properties` | Server-paginated, scoped search with display labels and stable references | Read |
| `get_property` | Authorized property, version, supported facts, status, and relevant links | Read |
| `get_property_posts` | Authorized posts for the property and their states | Read |
| `get_post` | Authorized post, version, current content, status, and feedback | Read |
| `get_property_type_catalog` | Active types, applicable fields, required fields, and compatible post kinds | Read |
| `get_amenity_catalog` | Active localized amenities and allowed choices | Read |
| `get_post_readiness` | Field-level blockers, lifecycle state, and quota information | Read |
| `get_property_activity` / `get_post_activity` | Authorized, paginated history and moderation details | Read |

### 7.2 Media and understanding tools

| Tool | Input and result | Side effects |
|---|---|---|
| `inspect_uploaded_media` | Verified asset IDs, media status, dimensions, variants, and ownership | Read |
| `analyze_images` | Per-image visual observations, limitations, image references, and evidence | Persist task observations |
| `suggest_media_order` | Proposed cover and order with rationale | Proposal |
| `suggest_alt_text` | Grounded localized alt text tied to images | Proposal |
| `attach_media_to_property` | Attach authorized verified media assets | Domain write |
| `attach_media_to_post` | Reference authorized assets from a post | Domain write |
| `set_cover_photo` / `reorder_media` | Version-checked arrangement of authorized media | Domain write |

The model should not fetch arbitrary URLs, download arbitrary files, or receive unrestricted object-storage credentials. Use uploaded assets managed by the application and a narrowly scoped media service. Design the asset reuse model and deletion semantics before exposing attachment tools.

### 7.3 Reasoning, proposals, and questions

| Tool | Input and result | Side effects |
|---|---|---|
| `suggest_property_facts` | Candidate type and facts with image/user evidence and uncertainty | Proposal |
| `suggest_taxonomy` | Valid type, amenity, and approved tag candidates from the catalog | Proposal |
| `suggest_post_content` | Bilingual title, description, and search-oriented wording from supported facts | Proposal |
| `identify_missing_information` | Questions prioritized by impact on the requested outcome | Proposal |
| `validate_property_and_post` | Deterministic schema and domain checks, including applicable type and offer rules | Read/validate |
| `record_owner_answer` | The owner's response and its provenance | Task write |
| `prepare_change_set` | Field-level before/after changes, source, record version, and approval needs | Task write |

A tool that analyzes or proposes does not by itself establish a verified fact. Confirm uncertain attributes appropriately, and clearly preserve whether a value is supplied by the owner, generated, confirmed, or independently verified.

### 7.4 Domain write and lifecycle tools

| Tool | Purpose | Required domain checks |
|---|---|---|
| `create_property_draft` | Create a property for an authorized owner | City, owner membership, write permission, validation, idempotency, audit |
| `update_property_draft` / `propose_property_revision` | Modify supported fields without losing unrelated facts | Scope, version, validation, moderation contract, audit |
| `create_post_draft` | Create an offer on the correct property | Owner/property scope, allowed kind and type, validation, idempotency |
| `update_post_draft` / `propose_post_revision` | Change content or commercial terms | Scope, lifecycle, version, validation, audit |
| `submit_post` | Send a ready post for moderation | Explicit request/policy, scope, readiness, quota, version, audit |
| `pause_post`, `resume_post`, `renew_post`, `remove_post` | Carry out supported lifecycle actions | Explicit intent/policy, scope, valid transition, version, audit |
| `get_post_performance` | Return real aggregated performance | Scoped authorization, actual event availability |

Tool names are proposals and should reflect the final domain contract. They must not encode UI-only workarounds. Do not expose generic SQL, arbitrary network or filesystem execution, unrestricted credentials, admin moderation decisions, or a tool that bypasses domain services.

### 7.5 Manual and agent parity

Tools are designed around business actions, not around what a model needs for one prompt. Each manual action has a matching tool, and both call the same domain operation, so there is one set of rules to maintain and test.

| Capability | Manual UI | Agent tool |
|---|---|---|
| Create property | Create property page | `create_property_draft` |
| Change facts | Property editor | `update_property_draft` or `propose_property_revision` |
| Upload photos | Media page | `attach_media_to_property` |
| Select cover | Media page | `set_cover_photo` |
| Reorder media | Media page | `reorder_media` |
| Choose type | Type selector | `get_property_type_catalog`, `suggest_taxonomy`, `update_property_draft` |
| Choose amenities | Amenity selector | `get_amenity_catalog`, `suggest_taxonomy`, `update_property_draft` |
| Create post | Create post page | `create_post_draft` |
| Edit post | Post editor | `update_post_draft` or `propose_post_revision` |
| Review blockers | Readiness panel | `get_post_readiness` |
| Submit | Submit action | `submit_post` |
| Pause, resume, renew, remove | Post actions | `pause_post`, `resume_post`, `renew_post`, `remove_post` |
| Review activity | Activity page | `get_property_activity`, `get_post_activity` |
| Analyze results | Performance page | `get_post_performance` |

## 8. Technical architecture

Add a focused Rust workspace crate, tentatively `agent`, inside the existing Mungini architecture. A new crate does not require a new service or database. The crate coordinates provider calls, typed tools, task state, evidence, and policy; property, media, announcement, and plan domains retain ownership of their writes.

Suggested responsibilities:

- **Provider adapter:** OpenRouter request/response handling, capability checks, model and provider selection, streaming if used, timeouts, and structured-output validation.
- **Task orchestrator:** execute a bounded plan, resume after interruption, pause for owner answers, handle tool results, and complete or fail clearly.
- **Tool registry and dispatcher:** explicit typed contracts, allowlists, argument validation, per-tool authorization, and domain service invocation.
- **Policy layer:** permitted actions, task scope, approval requirements, budgets, and escalation rules.
- **Task persistence:** runs, messages, steps, tool calls, attachments, proposed changes, evidence, questions, owner responses, and result links.
- **API surface:** create task, upload or attach media, get task, stream or poll progress, answer questions, review, cancel, resume, and retry.
- **Background execution:** durable job claiming, bounded retries, recovery, and progress delivery integrated with the existing jobs/outbox infrastructure where appropriate.
- **Evaluation and operations:** model/prompt/schema versions, quality evaluation, latency, errors, token and image usage, and cost.

Each city uses its existing database context. Define task ownership and whether any shared catalog is replicated before adding schema. Use forward-only migrations. The task and its media must be accessible only to authorized actors. Do not make the provider the permanent store for application state.

## 9. OpenRouter integration

The owner will supply an OpenRouter API key through the backend secret-management path. It must not be embedded in browser or mobile code, committed to the repository, or entered in an AI prompt. The user interface should never request the platform key from ordinary owners.

Use an adapter so the application can evaluate and change supported models and providers without changing domain tools. The adapter must check actual support for image input, tool calling, structured output, context limits, and provider data policies. Validate output against application-owned schemas; model or provider support may differ. Configure timeouts, retries, fallback rules, and spending limits explicitly.

Image inputs are transmitted to the selected provider. Decide provider retention, training, geographic/data-processing, and consent requirements before production use. Record which model and provider handled a run. Avoid logging raw photos, sensitive owner information, or full prompts when an operational summary is enough.

Select models only after evaluation on representative Mungini property images and bilingual requests. Measure unsupported claims, field accuracy, category accuracy, owner corrections, completion, latency, and cost. A cheaper or faster model is useful only when it meets the agreed quality threshold.

## 10. Task lifecycle and storage

A task should have a durable identity and a clear state machine:

`queued → uploading → analyzing → working → needs_information → working → ready_for_review → submitting → completed`

Failure, cancellation, and expiration are explicit states. Actual transitions should be defined in the domain and checked server-side; the sequence above is illustrative and may skip stages when appropriate. Every state needs a corresponding UI, retry or resume behavior, and audit trail.

Persist at minimum:

- Task ID, city, owner, initiating actor, permissions context, and timestamps.
- User request and approved attachments under a defined retention policy.
- Task status, current step, retry count, cancellation state, and error category.
- Model/provider and prompt/schema versions, usage, latency, and estimated or actual cost.
- Tool call identifier, validated arguments, outcome, idempotency key, and affected record version.
- Proposals with field path, proposed value, source, image or user evidence, and review state.
- Owner questions and answers, change-set decisions, and resulting property/post IDs and routes.

Do not trust permissions captured at task creation indefinitely. Recheck authorization and record version before every side effect and after resuming a paused task.

## 11. Reliability, safety, and cost controls

- Execute each mutation through its owning domain service, not raw model-generated SQL.
- Use idempotency for task creation, tool calls, and retryable media and record writes. Repeated delivery must not create duplicate properties, posts, or photos.
- Check expected versions and report conflicts with a way to reload, compare, and continue.
- Limit model calls, token and image usage, tool iterations, task duration, upload sizes, concurrent jobs, and spend per user/owner/task.
- Treat prompts, image text, uploaded documents, tool results, and external content as untrusted. Content cannot grant permissions or alter system instructions.
- Keep price, location, legal status, ownership, measurements, and similar facts unknown unless supplied or appropriately confirmed. Explain why a question is needed.
- Support cancellation, recoverable errors, partial completion, and cleanup without deleting unrelated records.
- Preserve an auditable record of who requested and authorized actions and what the agent changed. Avoid exposing secrets or unnecessary sensitive content in logs.
- Provide meaningful error states for provider failure, invalid output, upload failure, stale data, quota limits, permission changes, and unavailable catalog entries.
- Define ownership, retention, deletion, and user access for proposals, images, task history, and generated content.

## 12. Search, SEO, and commercial tools

The first agent should be able to create useful, grounded content and select existing taxonomy. It should not promise ranking improvements or invent search metrics. Add keyword research, SEO review, ranking suggestions, performance advice, or advertising tools only when their underlying data sources and product contracts exist.

A search optimization tool may inspect confirmed property and post facts and propose accurate titles, descriptions, alt text, localized URLs, and relevant catalog terms. Public pages must implement canonical and localized URLs, indexable content, and valid structured data independently of the agent. Avoid keyword stuffing and unsupported claims.

Performance tools require defined, aggregated events for impressions, detail views, saves, messages, and contact reveals. Paid promotion is a separate product with explicit placement, budget, billing, and reporting rules. The agent may eventually assist with promotion only after those rules and controls exist.

## 13. Implementation phases

### Phase 0: correct domain and UI blockers

Fix the property type creation gap, revision field loss, classified versus stay readiness, and server-side validation of required fields. Define property/post field ownership, lifecycle, authorization, and photo reuse. Provide connected property and post pages described in the companion plan. Add meaningful regression coverage for the integrity failures before automation writes to those paths.

### Phase 1: agent foundation

Add the workspace crate, provider adapter, task records, typed tool registry, server-derived context, bounded execution, audit, observability, and basic assistant/task UI. Start with read-only tools and deterministic catalog/readiness operations. A task can be created, viewed, cancelled, resumed, and linked from the shell.

### Phase 2: image-to-draft

Add multi-image ingestion, image analysis, evidence-backed suggestions, bilingual content, missing-information questions, and a reviewable change set. Add authorized idempotent property/post draft writes. A user can switch to manual editing and return to the task.

### Phase 3: end-to-end property and post actions

Add media reuse, property and post changes, readiness, moderation feedback, and explicitly authorized lifecycle tools. Connect every agent result to the relevant full-page workspace and buyer preview. Add batch operations only with scoped plans, per-record outcomes, and recovery.

### Phase 4: quality, performance, and expansion

Evaluate models on representative bilingual data, tune cost and latency, run security and concurrency tests, and measure owner outcomes. Add real analytics and additional business-domain tools only when their manual APIs, domain rules, UI, and operational controls are ready.

## 14. Verification and acceptance

The first feature is ready only when all of the following can be demonstrated:

1. A user can create and edit a property and post manually, without invoking AI.
2. A user can start an agent task globally, from a property, and from a post, with the correct context.
3. Multiple photos upload with per-file progress and retry; interruptions do not duplicate or silently lose assets.
4. The agent uses the actual active type and amenity catalogs and cites the evidence behind visual suggestions.
5. Missing price, location, legal information, and other unsupported facts remain unknown until supplied or confirmed.
6. The agent creates or modifies only records authorized for the actor, owner, property, and city; permissions are checked again before every write.
7. Task retries, concurrent edits, stale versions, and repeated requests do not create duplicate or corrupted records.
8. The user can review and edit the draft manually, resume the task, open the property and post pages, and inspect a buyer preview.
9. Submission uses the same readiness, quota, moderation, and lifecycle checks as a manual submission.
10. The task shows clear progress, questions, completion, failure, cancellation, and links to all results; refresh and interruption recovery work.
11. Every visible route and action has an entry point, working destination, back path, and appropriate permission and error states, using the navigation contract and the five journeys in `MUNGINI_PROPERTY_EXPERIENCE_PLAN.md` sections 4.2 and 4.3.
12. The experience is checked on phone and desktop in English and French, in light and dark themes, including keyboard and accessible labels.
13. Evaluation covers hallucinated facts, wrong categories, multilingual accuracy, malicious image text, wrong-city/owner access, provider failure, cancellation, retries, budget limits, and real task completion.
14. Operational dashboards expose task health, error rates, latency, usage, and cost without leaking secrets or unnecessary private content.

## 15. Decisions required

- Whether simultaneous sale and long-term rental posts on one property are allowed.
- Which property facts and post terms are mandatory per type and kind, including whether price-on-request exists.
- Whether an agent can save proposed facts into a draft automatically, and which facts need owner confirmation before submission.
- What a clear instruction to submit authorizes, and which actions require an explicit final review.
- Whether live post edits create a revision while the existing post remains visible.
- How shared media references, deletion, photo rights, and public/private visibility work.
- Which OpenRouter providers, retention rules, model budgets, and evaluation thresholds are acceptable.
- When voice input, batch operations, background monitoring, performance analysis, and promotion tools become available.
