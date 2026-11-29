# F5 mobile guest parity

Status: foundation implemented on 27/11/2026. Type-checked only; nothing was run on a device or simulator. Legacy reference is `troqzone-app/apps/mobile` and `troqzone-app/packages/shared-i18n` Stay locales.

| Legacy feature | Legacy location | Mungini location | Status |
|---|---|---|---|
| Persisted session | mobile auth storage | `apps/mobile/storage/secureTokenStore.ts`, `services/session/sessionClient.ts` | implemented: SecureStore-backed store with synchronous in-memory reads and background writes; hydration runs once at boot |
| Login with email or phone and password | legacy login screen | `screens/login/LoginScreen.tsx`, `hooks/login/useLoginScreen.ts`, `/api/public/auth/login` | implemented against the contract; runtime not checked |
| City selection | legacy city switch | `hooks/cities/useCities.ts`, `/api/public/cities`, city chips | implemented; no typed city IDs |
| Guest trips list with city and status filters | legacy `StayTripsScreen` | `screens/trips/TripsScreen.tsx`, `hooks/trips/useTripsScreen.ts`, `/api/guest/reservations/mine` | implemented: status tabs with counts, server pagination, CDF totals and dd/mm/yyyy dates |
| Signed-out state and sign-out | legacy auth gate | `components/session/SessionGate.tsx`, `components/navigation/AppHeader.tsx` | implemented; local session clears even if the logout request fails |
| English and French | legacy Stay locales | `packages/i18n/locales/{en,fr}/mobile.ts` plus existing `auth`, `trips` and `common` namespaces | implemented |
| Device safe areas and theme | legacy mobile shell | `react-native-safe-area-context`, `theme/colors.ts`, `hooks/theme/useThemeColors.ts` | implemented; dark mode unverified |

Limits:

- No device, simulator, Metro bundle, Expo prebuild or live API call was run.
- `LayoutAnimation`, base64/`atob` and `Request`/`Headers` behaviour under the React Native new architecture are unverified.
- Booking, property detail, favorites, notifications, account editing and owner screens are not ported yet.
- `EXPO_PUBLIC_API_URL` must point at the API owner; the fallback is `http://localhost:8080`.

| Guest notification inbox | legacy mobile notifications | `screens/notifications`, `hooks/notifications`, `GET /api/guest/notifications`, unread count and mark read | implemented: all/unread filter, pagination, translated types and priorities, city-time timestamps and read state. Type-checked only. |
| Account profile | legacy mobile profile | `screens/account`, `hooks/account`, `PATCH /api/guest/profile`, `GET /api/public/languages` | implemented: name and preferred-language editing, account facts and sign out. Contact and password editing are not on mobile. |

| Saved stays | legacy mobile favorites | `screens/favorites`, `hooks/favorites/useSavedScreen.ts`, `/api/guest/wishlists` and item routes | implemented: wishlist selector, create, server pagination, pull to refresh and remove. Rows show property name, city and saved date; the item contract has no price or unit. Type-checked only. |
