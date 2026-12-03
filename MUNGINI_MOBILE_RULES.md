# Mungini mobile rules

Status: first draft, 03/12/2026, to be finished with the owner on 04/12/2026. Agents building anything in `apps/mobile` or `packages/ui-native` follow this file together with `MUNGINI_AGENT_RULES.md` and `MUNGINI_UI_DESIGN.md`. Where this file is silent, the web rules apply. Items marked OPEN need an owner decision before work starts.

## 1. Scope and stack

- The app lives in `apps/mobile` (Expo, React Native). Shared native building blocks live in `packages/ui-native`. Shared logic stays in `packages/api`, `session`, `hooks`, `i18n`, `state`, `storage`, `types`, `utils`.
- Expo UI (`@expo/ui`) is the base component layer. It is never used raw in a screen: every Expo UI control is wrapped once in `packages/ui-native` and styled with Mungini tokens. Screens import the wrapper, not `@expo/ui`.
- Styling is Tailwind through NativeWind (decided 03/12/2026). OPEN: confirm the NativeWind version against Expo 57 and React Native 0.86 before installing.
- Package manager and runtime rules are the repo ones: Bun only, no npm, yarn or pnpm. Type check with `bunx tsc` in the app folder. No builds.

## 2. Same product as the web app

- The mobile app reflects the web design already shipped: same layout archetypes, same hierarchy, same copy, same tone colours, same empty and error states. When a web screen exists, read its source first and port it. Do not redesign.
- Same API, same endpoints, same generated client (`@mungini/api`) through `@mungini/session`. No mobile-only endpoint, no duplicated request logic, no fetch outside the shared client. A missing capability is added to the backend and the contract first, for web and mobile together.
- Same permissions, same status codes, same error codes and the same message mapping as the web apps.
- Same i18n: every string comes from `packages/i18n` (`en` and `fr`). No hardcoded UI text, including strings in files you only touch. The app follows the device language and the user setting like the web.
- Same formatting: numbers grouped with a space, money in CDF only, dates as dd/mm/yyyy. Use `formatNumber`, `formatCdf`, `Num` and the date helpers. A bare number or ISO date on screen is a bug.
- Same text-colour roles as `MUNGINI_UI_DESIGN.md` section 1.9, using the tone tokens and never raw colours.

## 3. Design tokens and Expo UI customization

- One source of colour: `packages/theme` (`tokens.css`, `tones.ts`). Mobile does not invent colours. A native token map is generated or derived from the theme once, in `packages/ui-native/src/theme`, with light and dark values, and Tailwind reads that map.
- The Tailwind config exposes the same semantic names as the web: background, foreground, card, muted, primary, accent, destructive, border, input, ring, the tone roles, the radii and the shadows. Screens use semantic classes only (`bg-card`, `text-muted-foreground`), never hex values or palette classes.
- Expo UI components take their colours from the native theme through the wrapper (`useNativeTheme`). The wrapper owns radius, height, font, pressed, disabled and focus states so every control matches the web primitive of the same name: Button, Input, Select, Switch, Checkbox, Segmented control, Chip, Sheet, Dialog, Menu.
- Wrappers keep the web prop names where the control exists on the web, so screens read the same on both platforms.
- Typeface is Plus Jakarta Sans from the bundled files, loaded before the first screen renders.
- Dark mode follows the system and the user setting. Every screen is checked in both.
- No decorative accent bars or coloured borders on cards, no eyebrow labels above titles, no unicode arrows as glyphs, no cards inside cards. These carry over from the web rules.

## 4. Screen structure

- Every screen is wrapped by one shared screen component from `packages/ui-native`. It provides the safe areas, the top mesh, the scroll container, pull to refresh and the keyboard behavior. Screens never assemble these by hand.
- Pull to refresh on every screen that shows remote data. The refresh control calls the same reload the screen already uses, shows the brand colour spinner, keeps the current content visible while refreshing, and reports failure with the standard toast. Screens with no remote data (pure forms, static pages) are the only exceptions and say so in the screen hook.
- A mesh sits behind the top part of the whole app: a soft multi-point gradient in the brand and accent tones, fading to the background before the first content block. It is rendered once by the shared screen component, never per screen, it respects the status bar and safe area, it works in light and dark, and it never reduces text contrast below the accessible minimum. The mesh is built with SVG (decided 03/12/2026): layered radial gradients in `react-native-svg`, drawn from the theme tokens.
- Lists paginate on the server and load more on scroll. Use the shared list component with the same `page` and `pageSize` contract as the web. Row counts and totals come from the API.
- Every screen has designed loading (skeletons shaped like the content), empty, error with retry, and offline states.
- Phone sizes follow the business app scale: body 12px, labels 11px, page titles 15px, card figures 15px, nothing above 18px. Tappable targets keep a 44pt hit area through padding even when the visual control is smaller. OPEN: confirm that the web phone scale is also the mobile scale for guest screens.
- Forms never ask the user to type an id, slug or code. Options come from the API in a selector. Phone fields use the international input with a country selector and geo-detected default.

## 5. Animation

- Use Reanimated for every transition and gesture, running on the UI thread. No `Animated` from core React Native in new code, no JS-driven timers for motion.
- Everything moves: screen transitions, sheets, dialogs, expand and collapse, tab and segment changes, list item insertion and removal, selection changes, layout shifts. Defaults: 200 to 300 ms, ease in out, springs only for gestures and sheets. Shared constants live in `packages/ui-native` so timing is consistent.
- Respect the reduce motion setting: transitions fall back to a short fade.
- Animations never block input and never drop frames on a mid-range Android device. Heavy lists use `FlashList` or the shared list and animate through layout animations, not per-row JS work.
- Haptics only on confirmed actions (submit, toggle, pull to refresh threshold), through one shared helper.

## 6. SVG and images

- SVG is supported everywhere through `react-native-svg` and the SVG transformer, so icons, illustrations and logos import as components and take colour from the theme (`currentColor` mapped to a token).
- The icon set matches the web icon library names where possible. No emoji or unicode glyphs as icons.
- Remote images go through the shared image component (caching, placeholder, blur hash or colour, fade in). Media URLs come from the API.

## 7. Styling rules

- Tailwind classes are the default and the first choice for every style.
- `createStyleSheet` is used only when Tailwind cannot express the style: animated or computed values that depend on runtime numbers (gesture offsets, measured sizes, safe area math), or native props that do not accept class names. Each such use stays in the component's own small style file, next to the component, and holds only the part Tailwind cannot do.
- OPEN: `createStyleSheet` suggests a specific library (for example Unistyles). Confirm which one, and whether it must coexist with the Tailwind library.
- No inline style objects for static values, no style duplicated between Tailwind and a stylesheet.

## 8. Code rules carried over

- No comments of any kind in code. No docstrings, no section separators.
- React components contain only JSX. State, effects, handlers, derived data, data fetching, validation and formatting live in a custom hook (`use*.ts`) next to the component or in the feature `hooks/` folder. A component with `useState`, `useEffect` or inline logic is unfinished.
- Maximum 300 lines per code file. Prefer a new focused module.
- No placeholder, stub or throwaway code.
- Folder layout follows the current app: `components/<feature>`, `hooks/<feature>`, `services`, `types`, `utils`. Shared primitives go to `packages/ui-native`, never copied between screens.
- Repos stay separate in spirit: mobile consumes shared packages and the API contract, and never imports from `apps/web`, `apps/admin` or `apps/owner`.
- Generated API code is regenerated with `bun run generate` in `packages/api` and never edited or read by hand.
- No AI attribution in commits or pull requests. Commit text is plain.

## 9. Verification

- Type check with `bunx tsc` in `apps/mobile` and in every package touched.
- Check each changed screen on the iOS simulator and an Android emulator, in English and French, in light and dark, at a small phone size (375pt wide) and a large one, and report which screens were checked.
- Check pull to refresh, the mesh, loading and empty states, offline behavior, and that motion stays smooth.
- Seed realistic demo data for every feature so a screen is never empty when opened.

## 10. Open questions for 04/12/2026

1. NativeWind version that supports Expo 57 and React Native 0.86.
2. Which library provides `createStyleSheet`, and how it coexists with Tailwind.
3. Whether the web phone text scale is reused as is on mobile.
4. Navigation library and the tab and stack structure for guest, owner and agent areas.
5. Which web screens are ported first, and the order.
6. Offline scope: read-only cache of lists, or full offline queue for writes.
