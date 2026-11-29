# B3 plans and quota

Status: backend implemented 29/11/2026, leftovers closed except those marked open, read-checked only. No cargo run, no migration applied, no seed loaded, no client regenerated. Q2 default (tiered packs) and Q3 default (admin approved manual top-up) followed.

| Item | Mungini location | Status |
|---|---|---|
| Plans table with free plan row | `migrations/00043_plans_quota.sql` | closed |
| Owner subscriptions, one active per owner | `00043`, `owner_plan_subscriptions_active_idx` | closed |
| Manual payments, one pending per owner | `00043`, `plan_payments_one_pending_idx` | closed |
| Quota check on submit and renew | `announcements/service_lifecycle.rs`, `plans/quota.rs` | closed |
| Quota counts PENDING, LIVE and PAUSED offers per owner | `plans/query.rs` | closed |
| Owner row lock to serialise concurrent activations | `plans/query.rs` `lock_owner` | closed |
| Owner routes: plan, plans, plan-payments, cancel | `plans/routes.rs`, `handler_owner.rs` | closed |
| Admin routes: plans CRUD, payments list and decide | `plans/routes.rs`, `handler_admin.rs` | closed |
| Permissions plans.read, plans.purchase (owner), plans.manage, plans.approve (platform) | `kernel/permissions/names.rs`, `identity/presets.rs` | closed |
| Approval replaces the active subscription and sets the end date from the plan period | `plans/service_payment.rs` | closed |
| Subscription expiry job back to the free plan | `plans/jobs.rs`, `jobs/src/tasks` | closed |
| Notifications: payment requested, approved, rejected, subscription expired | `notifications/plan_events.rs`, `plan_copy.rs`, `catalog.rs`, `links.rs` | closed |
| Seeds: plans, payments in every status, one active subscription | `seeds/plans/01-plans.sql`, `seeds/identity/08-team.sql` | closed |
| Plans are global, not per city | `plans` has no city column; payments and subscriptions carry the city | decision, closed |
| Downgrade does not unpublish offers above the new limit; it only blocks new submissions and renewals | `plans/quota.rs` | decision, closed |
| Plan expiry reminder, 7 days before the end, once per subscription | `00044_plan_subscription_reminder.sql`, `plans/jobs.rs`, `notifications/plan_events.rs`, `plan_copy.rs` | closed |
| Payment provider integration | none; manual approval only (Q3) | deferred, owner decision |
| Client regeneration | blocked: the API binary is older than the source until the owner rebuilds; run `bun run generate` in `packages/api` afterwards | open |
| Owner and admin screens | F1 and F2 | open |
| Database tests: quota boundary, counted statuses, paid and ended plans, one pending payment, one active subscription, free plan uniqueness, expiry and reminder jobs | `plans/db_tests.rs` | written, not run |
| Concurrent submit race test | not written; the owner row lock is the guard | open |
| Dev database reset and seed reload | owner step | open |
| OpenAPI schema names prefixed (`SubscriptionPlanView`, `PlanQuotaView`, `PlanPaymentView`, ...) because `PlanView` and `CreatePlanInput` already belong to pricing rate plans; the first client generation merged them and broke the rates code | `plans/types.rs` | closed, client must be regenerated |
| Demo plan data | 7 plans (free, starter, pro, pro yearly, agency, business, one archived), 15 payments in every status across both cities, 4 pending, 6 subscriptions (active, expiring in 3 days with the reminder due, expired owner now over quota on the free plan) | `seeds/plans/01-plans.sql` | closed |
