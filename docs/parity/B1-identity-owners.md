# B1 identity and owners parity

D1 separate identity and D2 Mungini-owned owners are followed. The module is wired into the API: public registration and login routes, authenticated session routes, owner team routes, onboarding routes and admin owner routes are registered, and the fail-closed API directory is replaced by `IdentityDirectory`.

Verification on 26/11/2026: `cargo check --workspace --all-targets` and `cargo test --workspace --lib` pass (309 domain, 18 api, 60 kernel tests). Migrations 00001 to 00030 and every seed file were applied to the local `mungini-db-dev` database after a dump in `backups/`. Live requests verified login, session, owner membership listing, team invitation and acceptance, member permission replacement, override set and clear, member removal, owner protection, registration OTP verification and account creation, onboarding draft, document upload, submission, document review and approval, and admin owner application, owner and guest read models.

| Legacy location or capability | Mungini location | Status |
|---|---|---|
| `auth-service/migrations/00016_stay_operators.sql` owner kind, status and member states; `00051_stay_operators_to_businesses.sql` identity change | `backend/migrations/00002_identity.sql` owners and owner_members | done: owners own the operational ACTIVE/SUSPENDED status and the review lifecycle lives in `owner_applications` |
| `auth-service/src/scoped_grants/authorize.rs` scoped grants | `identity/directory.rs`, `kernel/src/permissions` | done: active memberships, unexpired grants, suspended-owner exclusion; owner memberships expand to the delegable set |
| `auth-service/src/scoped_grants/member_overrides.rs` `apply_overrides` | `identity/overrides.rs`, `directory.rs`, `manage_overrides.rs`, `clear_override.rs`, migration `00004` | done: deny then allow resolution; owner-scoped writes require team management; clearing a DENY requires the underlying permission |
| Gateway session revocation and active users | `identity/sessions.rs`, `session_tokens.rs`, migration `00025` | done: signed access and refresh tokens, rotation with the legacy 30-second grace, logout-all advances the revocation cutoff |
| Auth permissions and memberships exposed to Stay | `identity/directory.rs`, `kernel/src/auth/extract.rs` | done: `Actor` uses the identity directory; unauthenticated calls fail with `AUTH_REQUIRED` |
| Users, OTP and sessions | `identity/account.rs`, `contacts.rs`, `registration_otp.rs`, `password_login.rs`, migrations `00024`, `00026`, `00028`, `00029` | done: email and WhatsApp OTP issuance, single-use proof, guest account provisioning, Argon2/bcrypt password login, lockout, profile update |
| `auth-service/src/scoped_grants/team_lists.rs` `list_my_operators` | `owners/membership.rs`, `identity/team.rs` | done: paginated active memberships and paginated member listing with effective permissions and overrides |
| `stay-service/src/operators/contact.rs` contact validation | `owners/contact.rs`, `migration 00003` | done: scoped city and active membership checks, audit and outbox |
| Owner-scoped guest contact read | `owners/contact.rs`, `identity/handlers_owner.rs` | open: active city and membership checks and owner-scoped property permission; Rust read-checked only, generated contract and verification pending |
| Owner onboarding, documents, agreements, team and transfers | `owners/onboarding/`, migrations `00029`; `identity/team.rs`, `identity/invitations.rs` | partial: applications, document upload and review, approve/reject, suspend/reinstate, team invitations and membership management done; agreements and ownership transfers remain open because no legacy flow exists to port |
| Owner and identity routes, permissions and notifications | `identity/routes.rs`, `owners/routes.rs`; `api/src/registry.rs`, `api/src/main.rs` | partial: routes and permissions implemented; invitation event queues bilingual email for existing or new invitees, runtime verification and inbox UI remain open |
| Legacy demo owner and identity states | `seeds/identity/01` to `09` | done: two cities, active, removed, suspended and expired examples, pending/accepted/expired/revoked invitations, draft/pending/approved/rejected applications, every document status, platform staff accounts and owner status history |
| Legacy tests and database tests | `identity/session_tests.rs`, unit tests per module | done: unit and SQLx tests run locally; owner application and invitation database paths were exercised through live requests |

## Open

- Invitation emails: subscriber and queued delivery implemented; owner compilation, provider delivery and job runtime verification remain. Events already published without a subscriber require a separate replay decision. Guest invitation inbox UI remains open.
- Agreements and ownership transfers: schema not created because the legacy code defines no flow. A Mungini specification is required before building them.
- Network-level login and OTP rate limiting: account lockout exists; Redis-based per-network limits remain open.
- Property-scoped grants and overrides stay closed in the directory until property ownership verification exists (B2 contract).
- Contact migration from TROQ auth is part of cutover C1.

- Registration and invitation cities: a verified email may have pending invitations in several cities. Registration must not be blocked or have its home city selected by an unsolicited invitation. Show a warning after OTP verification listing eligible invitation cities while preserving the user's choice; the response contract, generated client and guest UI remain open.

## Property grants, agreements and ownership transfers

| Legacy capability | Legacy location | Mungini location | Status |
|---|---|---|---|
| Property-scoped grants | `auth-service` `stay_property_assignments`, scoped grants | `identity/directory.rs`, `identity/property_grants.rs`, `GET /api/owner/owners/{ownerId}/property-grants`, `PUT /api/owner/owners/{ownerId}/members/{userId}/property-grants`, migration reuse of `identity_grants` | implemented: a property grant is accepted only when the property belongs to the same owner and the account home city, and the member is active. Owners and managers can replace a member's property grant set. Owner team UI is wired. |
| Agreement versions and acceptance | `stay_agreement_versions`, `stay_agreement_acceptances` | `migration 00033`, `identity/agreements.rs`, admin `/api/admin/agreements`, owner `/api/owner/owners/{ownerId}/agreement`, seeds | implemented: publish and retire versions, owner owner acceptance, admin and owner screens. Owner property publish and revision submit require current acceptance; other actions are not blocked. |
| Ownership transfer | `stay_ownership_transfers` | `migration 00033`, `identity/transfers.rs`, owner transfer routes, seeds | implemented: owner requests a transfer to an active member in the same home city, target accepts, sender cancels, expiry and one pending transfer per owner. Notifications for these events are not queued yet. |
| Property grant effective UI scope | legacy scoped grants | `packages/session` `can` | partial: backend enforcement is complete. Screens that pass a property id receive property-scoped access; screens that gate only on owner see owner grants and hide property-only actions. A property-aware session shape is still needed for full UI parity. |

## Open

- Agreement enforcement: property publish and revision submit are enforced. Decide whether reservation acceptance and payout also require acceptance.
- Transfer notifications: add catalog entries and bilingual copy for request, acceptance and cancellation.
- Property-scoped session shape: expose property grants per owner so `can` can gate actions on a specific property.

## Account security

| Legacy capability | Legacy location | Mungini location | Status |
|---|---|---|---|
| Change login contact with OTP | legacy profile editing | `identity/contact_change.rs`, `/api/guest/profile/contact/otp`, `/api/guest/profile/contact`, guest and owner editors | implemented: the new contact is validated and must be unique, the OTP proof is single use, email verification timestamp is updated, and the session reloads after the change. Type-checked; no live provider check. |
| Change password | legacy password login | `identity/contact_change.rs`, `/api/guest/profile/password`, guest and owner editors | implemented: current Argon2 or bcrypt password is verified off-thread and the new password is hashed with Argon2. Existing sessions are not revoked. |
