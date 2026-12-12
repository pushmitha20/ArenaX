# ArenaX - Discover Your Game

A sports discovery app for **University of Moratuwa, IN3210 - Mobile Applications Development, Assignment 2**.

| Assignment item  | Selection                |
| ---------------- | ------------------------ |
| Student index    | **234214X**              |
| Domain           | Sports                   |
| Compulsory twist | **Smart Search**         |
| Selected bonus   | **Persistent dark mode** |

ArenaX connects to real public APIs, lets you browse teams from five sports, opens independent team profiles and saves a separate collection for each signed-in account. The student reports Android Expo Go testing on a Samsung Galaxy A12 on 12 December 2026; the student confirms session, favourite-team and dark-mode restoration after Android Settings > Apps > Expo Go > Force stop. Student review and the final video remain submission tasks. See [FINAL_SUBMISSION_AUDIT.md](FINAL_SUBMISSION_AUDIT.md) for the 12 December 2026 readiness audit.

## Features

- DummyJSON username login, React Hook Form/Zod validation, password visibility, demo fill, clear errors and simulated registration.
- Native encrypted access/refresh tokens, startup validation, refresh, retry recovery and confirmed logout. Conditional navigation protects Home, Favourites and Profile.
- Real TheSportsDB league discovery with FlatList, badges, image fallbacks, skeletons, empty states, retry and pull-to-refresh. Details loads using only a team ID and separately retrieves venue capacity where available.
- Account-scoped favourites with stored team summaries, synchronized hearts, offline summary display, corruption recovery and serialized AsyncStorage writes. Logout clears memory while retaining that account's collection.
- A genuinely debounced local Smart Search: names, country and league; case-insensitive partial matching; whitespace normalization; clear and no-match actions; functional league chips.
- Light, Dark and System appearance throughout shared components and navigation. Preference restoration gates the application UI; first-time users follow the device theme.

## Run the application

Use Node.js **24 LTS** and npm **11**. Verification used Node 24.16.0 and npm 11.13.0. An internet connection is needed for sign-in and new sports data. No paid API subscription or private API key is required.

```powershell
cd "C:\Users\vpush\Desktop\Mobile App"
npm ci
npm start
```

Scan the QR code with an **Expo SDK 58 compatible Expo Go** installation on a phone connected to the same network. Alternatively:

```powershell
npm run android   # Requires an available Android emulator or connected device
npm run ios       # iOS simulator requires macOS
npm run web       # Browser preview
```

Windows cannot run the iOS simulator. A physical iPhone can use a compatible Expo Go installation. No native dependency was added during Phases 2-5. Generated `ios/` and `android/` directories are intentionally absent.

## Public demonstration accounts

Verified by actual login requests on **10 December 2026**:

| Account                | Username   | Password       |
| ---------------------- | ---------- | -------------- |
| Primary demo           | `emilys`   | `emilyspass`   |
| Account-isolation demo | `michaelw` | `michaelwpass` |

On Login, choose **Use public demo credentials**, then **Sign In**. This fills the primary account. The second account can be entered manually to test collection isolation. These are intentionally public DummyJSON fixtures. Use demonstration information only.

Home and Profile display the authenticated DummyJSON user's identity, validated through `/auth/me`. Simulated registration does not establish a session or customize the signed-in profile. Favourites belong to the authenticated provider user ID.

**Registration is simulated.** POST `/users/add` returns a response but does not persist an account. The new username/password cannot subsequently sign in. ArenaX explains this before submission and on returning to Login. DummyJSON has no server token-revocation/logout endpoint; logout clears this app's local credentials.

**Browser sessions are memory-only.** Reloading or closing a browser page requires signing in again. Saved favourites and appearance remain in browser AsyncStorage. Native sessions use SecureStore and support validated restart restoration. Do not interpret browser session behaviour as evidence of native Keychain/Keystore testing.

## Technology stack

Expo SDK 58, React Native 0.88, React 19.3, strict TypeScript, React Navigation 7 native stacks and bottom tabs, Redux Toolkit 2, RTK Query, React Hook Form 7, Zod 4, Expo SecureStore, AsyncStorage and Feather icons through `@expo/vector-icons`. Jest uses `jest-expo` and React Native Testing Library. Exact versions are committed in `package-lock.json`; no Expo Router is used.

## APIs and their limits

TheSportsDB free V1 base URL is `https://www.thesportsdb.com/api/v1/json/123/`.

| Endpoint                              | Usage and verification                                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `search_all_teams.php?l={leagueName}` | Real discovery data; each verified league returned 10 teams                                          |
| `searchteams.php?t={teamName}`        | Adapter prepared and tested; Arsenal and Chelsea both returned one team during live verification     |
| `lookupteam.php?id={teamId}`          | Independent Details; Arsenal and Manchester City verified; unknown numeric ID returned `teams: null` |
| `all_leagues.php`                     | Typed league adapter; free response contained ten soccer leagues, not a complete catalogue           |
| `lookupvenue.php?id={venueId}`        | Supplementary free venue lookup; Emirates Stadium returned `intCapacity`                             |

Verified discovery chips: **English Premier League (Soccer), NBA (Basketball), NFL (American Football), NHL (Ice Hockey), Indian Premier League (Cricket)**. The curated configuration contains verified league names, not hardcoded team results.

The provider documents a 10-team free league limit and 30 requests per minute. HTTP 429 was observed during probing; the app normalizes JSON and HTML rate-limit errors and offers manual retry. It does not automatically retry or poll sports endpoints. Provider documentation describes name search as Arsenal-only even though Chelsea worked in our check. **Smart Search therefore filters the loaded league locally and does not rely on unrestricted remote search.** Free access, CORS and data completeness can change. Team facts may be outdated or internally inconsistent; ArenaX displays provider fields without inventing replacements.

Current image properties include `strBadge`, `strBanner` and `strFanart1` through `strFanart4`. Optional fields are hidden when absent. Stadium capacity is obtained from `venues[].intCapacity`, not an invented team property. Valid HTTP(S) team websites are normalized and checked again before opening.

Sources: [TheSportsDB documentation](https://www.thesportsdb.com/documentation), [DummyJSON authentication](https://dummyjson.com/docs/auth), [simulated users](https://dummyjson.com/docs/users).

You can recheck public endpoint contracts with `node scripts/verify-sports-api.mjs`. This makes live requests, stops at a rate limit and is separate from Jest. Wait at least a minute before repeating it. Fixtures exist only under `__tests__/fixtures/`.

## Architecture and navigation

```text
App.tsx
src/
  app/
    navigation/       Typed conditional root, Auth stack, Home/Favourites stacks, tabs
    providers/        Redux, safe areas, font and preference bootstrap
    store/            Store factory, typed hooks, API and listener middleware
  features/
    auth/             API allowlist, forms, session service and non-sensitive auth state
    sports/           RTK Query, provider normalization, models, images, cards and screens
    favourites/       Summary model, reducers, per-account storage, async orchestration and UI
    search/           Local filtering and search normalization
    settings/         Appearance state/hook and Profile
  shared/
    components/       Accessible, theme-aware UI primitives
    hooks/            Typed useDebounce
    storage/          Secure session and serialized appearance adapters
    theme/            Central palettes, typography, spacing and sizing
__tests__/            API, session, persistence, search, navigation and UI regressions
scripts/              Optional live API contract probe
docs/screenshots/     Actual native Android captures
```

Startup restores appearance and validates the native session before exposing navigation. Signed-out users see Login/Register; authenticated users see Home, Favourites and Profile. Each discovery stack opens Details with **`{ teamId: string }` only**. Login cannot be reached with Back after sign-in, and logout unmounts protected routes. Details has a safe fallback to discovery if no previous route exists.

### Redux Toolkit and RTK Query

Redux owns non-sensitive user/status, favourites and appearance. `sportsApi.ts` caches normalized team lists by league and independent Details by ID. Lists remain cached for five minutes after their last subscriber, Details/venues for ten minutes, and the league catalogue for one hour. Mount/argument changes may refetch data older than two minutes. Explicit retry and pull-to-refresh bypass freshness; cached content stays visible during background refresh failure. Switching leagues uses `currentData` so old teams cannot appear under the new label.

API code and provider schemas are separate from presentation. Authentication uses closure-based async logic rather than caching credentials in query arguments or async-thunk metadata. The full `/auth/me` response contains unnecessary private-looking test fields; an explicit allowlist discards passwords, bank data and other unneeded fields before Redux/UI use.

### SecureStore versus AsyncStorage

| Storage                  | Data                          | Behaviour                                                                        |
| ------------------------ | ----------------------------- | -------------------------------------------------------------------------------- |
| Expo SecureStore, native | Access and refresh token pair | One encrypted entry, device-only unlocked accessibility; no unencrypted fallback |
| Memory, browser          | Access and refresh token pair | Ends on reload/close; no token cookies or persistent browser token storage       |
| AsyncStorage             | Favourites and appearance     | Non-sensitive summaries and preference only; never credentials                   |

Favourites use `@arenax/favourites/v1/{userId}` and a versioned, schema-validated summary document. The listener restores a new owner's collection on successful authentication. Buttons stay disabled until hydration finishes. Only meaningful add/remove/toggle actions trigger writes, so an initial empty Redux array cannot overwrite storage. Per-account queues serialize writes and reads; request and hydration IDs reject late completions. Corrupt data is retained until an explicit confirmed reset. Failed writes preserve visible changes and offer retry. Logout clears memory and query caches without deleting saved teams.

### Smart Search and persistent dark mode

`useDebounce<T>` replaces its timer on every value change and clears it on unmount. The field updates immediately; `HomeScreen` memoizes `filterTeams` using the **400 ms debounced value** and current league data. Normalization trims, collapses whitespace and lowercases both query and searchable information. Clear also follows the predictable 400 ms delay. League changes preserve the text and apply the same query to the new dataset. No remote request occurs for individual search characters.

Appearance is stored at `@arenax/theme/v1`. `useAppearance` updates Redux immediately and saves through a serialized queue. Profile supports Light, Dark and System; first launch defaults to System. `AppProviders` loads the preference before navigation is displayed. Shared tokens drive screens, inputs, cards, empty states, skeletons, status bar and navigation colours. The selected preference is device-wide; favourites are account-specific.

## Verification and device review

```powershell
npm run typecheck
npm run lint
npm test
npm run check
npm run format:check
npm run doctor
npx expo install --check
npm run export:web -- --output-dir artifacts/submission-web
npm run export:android -- --output-dir artifacts/submission-android
```

The 12 December 2026 audit independently passed `npm run check`: **13 suites and 138 tests**, TypeScript and ESLint. Formatting and current web/Android Hermes exports also passed. The audit found Expo `58.1.2` installed where SDK 58 expects `~58.1.3`; it was updated with `npx expo install --fix`, after which Expo Doctor passes **20/20** and `npx expo install --check` is clean. Export is a bundle check, not an APK install. Tests mock network/native services and cover failure paths, storage races, account isolation, debounce timing, image fallback and protected navigation.

See [VERIFICATION.md](VERIFICATION.md) for evidence, [ASSIGNMENT_CHECKLIST.md](ASSIGNMENT_CHECKLIST.md) for the supplied marking criteria, and [MANUAL_TEST_GUIDE.md](MANUAL_TEST_GUIDE.md) for the device record. The student reports Android Expo Go passes for login/registration, Smart Search, league filters, Details refresh/back, session/favourites/dark-mode persistence and Emily/Michael account isolation. These were not independently repeated by the auditor. The device (Samsung Galaxy A12) and test date (12 December 2026) were supplied by the student; Android 12 and Expo Go 58.0.5 are student-confirmed; the Settings force-stop/reopen procedure and three passing restoration checks are recorded in the manual guide. The 14 native Android screenshots are supplied and reviewed; iOS and keyboard/accessibility checks remain unverified.

## Screenshots

Actual native application captures from **Samsung Galaxy A12 / Android 12 / Expo Go 58.0.5 / 12 December 2026**. The five required screen categories and dark-mode bonus are shown below. Screenshots show UI states; they do not alone prove persistence across restarts. [All 14 captures and capture details](docs/screenshots/README.md).

### Authentication

| Login                                                                            | Registration                                                                               |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| <img src="docs/screenshots/login-native.png" alt="Login on Android" width="240"> | <img src="docs/screenshots/register-native.png" alt="Registration on Android" width="240"> |

### Sports Discovery

| Home                                                                           | Team listing                                                                                 |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/home-native.png" alt="Home on Android" width="240"> | <img src="docs/screenshots/home-teams-native.png" alt="Team listing on Android" width="240"> |

| Team Details                                                                                   | Team facts                                                                                 |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| <img src="docs/screenshots/team-details-native.png" alt="Team Details on Android" width="240"> | <img src="docs/screenshots/team-facts-native.png" alt="Team facts on Android" width="240"> |

### Favourites

| Saved favourites                                                                                 | Empty favourites state                                                                                       |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| <img src="docs/screenshots/favourites-native.png" alt="Saved favourites on Android" width="240"> | <img src="docs/screenshots/favourites-empty-native.png" alt="Empty favourites state on Android" width="240"> |

### Smart Search

| Filtered search results                                                                                   | No-results state                                                                                   |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/smart-search-native.png" alt="Filtered search results on Android" width="240"> | <img src="docs/screenshots/search-empty-native.png" alt="No-results state on Android" width="240"> |

### Appearance

| Light mode                                                                                 | Dark mode                                                                                |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/light-mode-native.png" alt="Light mode on Android" width="240"> | <img src="docs/screenshots/dark-mode-native.png" alt="Dark mode on Android" width="240"> |

## Key decisions

Decisions 1-3 below were supplied by the student. They describe an AI-assisted implementation; the assistance record remains in [AI_USAGE.md](AI_USAGE.md). **Decision 4 is still an AI-drafted reference awaiting the student's own explanation.**

### 1. Redux Toolkit and RTK Query

I used Redux Toolkit to manage shared application data in one central place rather than passing data through multiple components. This reduced repetitive code and made the application easier to maintain.

I used RTK Query to simplify API requests, caching, and loading and error state management. Its caching mechanism helps reduce unnecessary network requests and improves the user experience.

For example, when a user adds Arsenal to their favourites, the central Redux store updates immediately. The Home, Team Details and Favourites screens reflect the same updated state without requiring a manual refresh.

### 2. Feature-based architecture

I organized the application by features so that related screens, components and business logic are grouped together. This makes it easier to locate files without searching through unrelated parts of the project.

For example, if there is a login issue, I can focus on the authentication feature. Separating features also reduces the risk of changes affecting unrelated functionality and makes the project easier to maintain. This structure would also help other developers understand the codebase and work on individual features.

### 3. Smart Search with debouncing and filter chips

I used a 400 ms debounce delay so that the application waits until the user pauses typing before filtering the results. This prevents unnecessary filtering operations for every keystroke and provides a smoother search experience.

I chose local filtering because the sports data is already loaded on the device, allowing users to search without making additional API requests for every letter they type.

League filter chips make browsing easier by allowing users to select leagues such as the Premier League, NBA or IPL with a single tap. This reduces unnecessary typing and helps users find relevant teams quickly, especially on mobile devices.

### 4. Two storage responsibilities - draft awaiting student wording

SecureStore protects native authentication tokens. AsyncStorage is appropriate for non-sensitive favourite summaries and theme preference, but not passwords or tokens. Separate keys and explicit restoration prevent one user's collection from leaking into another's state.

[Technical reference for reviewing these four decisions](ARCHITECTURE_REFERENCE.md) includes source paths and concrete examples. It does not replace the remaining student-written explanation.

## Optional Android APK configuration

`eas.json` contains a preview profile with `android.buildType: apk`. No APK cloud build, build-service source upload or app release was run. After reviewing the source and approving a cloud source upload, configure your own Expo account/project and Android package identifier, then run:

```powershell
npx eas-cli@latest build --platform android --profile preview
```

This is optional and requires Expo account/project setup and signing choices. Do not create or edit generated native directories by hand. [Expo APK guidance](https://docs.expo.dev/build-reference/apk/).

## Known limitations

- DummyJSON registration is simulated and browser authentication is memory-only, as explained above.
- TheSportsDB's free data is capped, rate-limited and sometimes incomplete; search covers only the selected available dataset.
- Android Expo Go QA (Samsung Galaxy A12, 12 December 2026) is student-reported; Android 12 and Expo Go 58.0.5 are confirmed; Settings force-stop restoration of session, favourites and dark mode passed in student-performed testing; 14 native captures are supplied. iOS and full accessibility/device-layout coverage are unverified. The APK profile is prepared, but no APK was built or uploaded.
- The registry-backed audit on 12 December 2026 reports **22 moderate, 0 high and 0 critical** findings. Expo compatibility passes after the patch update. No forced SDK/toolchain downgrade was applied; review compatible upstream fixes before a release. See the verification report.

## Remaining submission work

Complete the remaining checks in the manual guide, review the official assignment brief, record the video using [DEMO_GUIDE.md](DEMO_GUIDE.md), and prepare with [VIVA_GUIDE.md](VIVA_GUIDE.md). The guide targets at most three minutes; confirm the official duration, filename and submission format. Supply your own wording for decision 4 (SecureStore and AsyncStorage) and complete the truthful human-review entry in [AI_USAGE.md](AI_USAGE.md), including your own account of the student-discovered identity issue documented there; the coding agent performed that edit. No video, official score or student explanation has been fabricated.
