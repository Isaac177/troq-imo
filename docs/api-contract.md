# API contract

The API serves `GET /api/openapi.json` and the audience routes under `/api/public`, `/api/guest`, `/api/owner` and `/api/admin`. The current document has 238 paths across guests, reviews, notifications, pricing, billing, inventory, reservations, properties, admin, identity and owners.

`mungini-api openapi` prints the same document without configuration or a database. `bun run generate` in `packages/api` writes `openapi.json`, `generated.ts` and the typed `createApiClient` export; it refuses a binary older than backend source and never runs cargo.

Identity is wired: `GET /api/guest/session` resolves the caller from the signed access token through `IdentityDirectory`, and every authenticated route fails closed with `AUTH_REQUIRED` or `PERMISSION_MISSING`. Browser apps (web, owner, admin) authenticate with httpOnly cookies: they send `x-auth-app` with `web`, `owner` or `admin`, login, register and refresh set `mg_<app>_access` and `mg_<app>_refresh` and return empty token strings, and cookie authenticated writes and websocket upgrades must carry an `Origin` listed in `CORS_ALLOWED_ORIGINS`. Clients without `x-auth-app` (mobile) keep receiving and sending bearer tokens. Cookies are `HttpOnly; SameSite=Lax` and `Secure` unless `AUTH_COOKIE_SECURE=false`, with an optional `AUTH_COOKIE_DOMAIN`. Public authentication routes are `otp-channel`, `register/otp`, `register/verify`, `register`, `login` and `refresh`; cities, the permission catalog and owner onboarding reference data are public reads.

Every response carries a request ID. The error body is `{ success: false, error: { code, params? } }`; clients translate codes through their locale files. A tracing subscriber reads `RUST_LOG` and defaults to `info`.

CORS origins come from `CORS_ALLOWED_ORIGINS` and an invalid entry prevents startup. Compression and Redis rate limiting are not implemented.

## Pending regeneration

Endpoints added after the last successful generation are called through `extendedApi` in `packages/session/src/apiExtensions.ts`. They are typed locally at the call site and isolated in the matching service file. Once the owner rebuilds the API binary and `bun run generate` passes its freshness guard, replace each `extendedApi` call with the generated client operation and delete the bridge if it has no remaining callers. Pending endpoints: owner reservation summary, guest contact OTP/change, password change, owner and admin commission settlements, settlement create/approve/pay/fail, owner payout accounts, property grants, agreements, ownership transfers, admin agreement versions and the session permission owner id.
