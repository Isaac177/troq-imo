# S9 job applications and resume visibility

Slice S9 adds the optional `applications` vertical module (decision D-C7). Nothing here is ported from Stay. Everything was written and read-checked only: cargo was not run and no SQL was applied.

Status key: done means written and read-checked, open means waiting on the lead or another slice.

## Schema

| Item | Location | Status |
|---|---|---|
| `job_applications` with unique (listing_id, applicant_user_id), private CV columns, chat link, reminder marker, indexes for inbox, applicant, reminder and CV retention | `00115_job_applications.sql` | done |
| `job_application_events` status history with actor side | `00115_job_applications.sql` | done |
| `resume_sharing` candidate consent for contact and CV, default closed | `00116_resume_visibility.sql` | done |
| `resume_views` one row per employer, resume and day | `00116_resume_visibility.sql` | done |
| Record number | not added: scope `APPLICATION` already means owner applications (letter J) and a new scope needs a kernel numbering change | decided |

## Endpoints

| Path | Permission | Status |
|---|---|---|
| POST `/api/guest/listings/{listingId}/applications` | signed in, verified contact | done |
| GET `/api/guest/applications`, GET `/api/guest/applications/{id}`, POST `/api/guest/applications/{id}/withdraw` | signed in, own rows only | done |
| GET `/api/owner/owners/{ownerId}/applications` (listingId, status, q, page, pageSize, totals by status) | `applications.read` | done |
| GET `/api/owner/owners/{ownerId}/applications/{id}` (marks VIEWED when the actor also has write) | `applications.read` | done |
| POST `.../applications/{id}/status` | `applications.write` | done |
| POST `.../applications/{id}/message` | `applications.write` and `messages.write` | done |
| GET `.../applications/{id}/cv` short lived private link, 300 seconds | `applications.read` | done |
| GET and PUT `/api/owner/owners/{ownerId}/resumes/{listingId}/sharing` | `offers.read`, `offers.write` | done |
| GET `/api/owner/owners/{ownerId}/resumes/{listingId}/views` | `offers.read` | done |
| GET `/api/admin/applications` | `applications.read` platform | done |

## Rules

| Rule | Error code | Status |
|---|---|---|
| Listing is a LIVE VACANCY | `APPLICATION_LISTING_NOT_FOUND`, `APPLICATION_LISTING_NOT_LIVE` | done |
| Category chain mounts `APPLICATIONS` in `vertical_modules` (deepest non null value wins) | `APPLICATION_MODULE_NOT_MOUNTED` | done |
| `apply_method` is `IN_APP` | `APPLICATION_METHOD_NOT_IN_APP` | done |
| `application_deadline` not passed in the city time zone | `APPLICATION_DEADLINE_PASSED` | done |
| One application per user per vacancy, a withdrawn one is not resubmitted | `APPLICATION_ALREADY_SUBMITTED` | done |
| Applicant is not a member of the vacancy owner | `APPLICATION_OWN_LISTING` | done |
| Applicant has a verified email or phone | `APPLICATION_CONTACT_UNVERIFIED` | done |
| 20 applications per user per 24 hours | `APPLICATION_RATE_LIMITED` | done |
| Resume is a LIVE RESUME of an owner the applicant belongs to, same city | `APPLICATION_RESUME_INVALID` | done |
| CV is a PDF, DOC or DOCX detected by content, at most 3 MB, base64 in JSON like chat images, stored in the private bucket | `APPLICATION_CV_*` | done |
| Status transitions validated, terminal states closed, candidate may only withdraw open applications | `APPLICATION_TRANSITION_INVALID` | done |

Transitions for the employer: SUBMITTED to VIEWED, SHORTLISTED, REJECTED. VIEWED to SHORTLISTED, INTERVIEW, REJECTED. SHORTLISTED to INTERVIEW, HIRED, REJECTED. INTERVIEW to SHORTLISTED, HIRED, REJECTED.

## Resume visibility

`applications::can_view_resume(pool, viewer_owner_id, resume_listing_id)` returns `{ contact, cv }`. Both are false unless the viewing owner is BUSINESS with status ACTIVE. Then contact is true when the candidate enabled `share_contact` or the viewer received an application carrying that resume, and cv likewise with `share_cv`. The resume owner always sees both. Attribute definitions are unchanged. `verified` is read as an ACTIVE business owner because owners are activated through platform review; a stricter flag from S8 seller trust can replace the check in `resume::decide`.

## Notifications and jobs

| Item | Status |
|---|---|
| Events `application.submitted`, `application.reminder`, `application.status_changed` | done |
| Templates `application.submitted.owner`, `application.reminder.owner`, `application.status.candidate` in English and French | done, `notifications/application_copy.rs` |
| New message notification | reuses `chat.message.*` because the thread is a chat conversation |
| Employer reminder for applications SUBMITTED for 3 days | done, `jobs/src/tasks/applications.rs` |
| CV anonymisation after 12 months, env `APPLICATION_CV_RETAIN_MONTHS` | done |

The conversation is the existing POST chat thread of the vacancy for the candidate. It is opened right after the application is saved and its id stored in `chat_conversation_id`.

## Public detail

`GET /api/public/listings/{id}` reads an optional session (`kernel::auth::OptionalActor`). For a RESUME it returns `resumeAccess { contact, cv }`, hides `contactMask` unless contact is true and records one resume view for an active business owner of the viewer. The `cv_file` attribute stays sensitive and is never listed.

## Open

| Item | Owner |
|---|---|
| Make `chat::access`, `chat::service`, `chat::types` `pub(crate)` | lead |
| Wire `pub mod applications;` and the three route groups and the openapi merge | lead |
| Locale file `applications` in `packages/i18n` for the error codes and status labels | client slices |
| Compile and test run | owner |
