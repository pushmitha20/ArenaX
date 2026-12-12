# ArenaX final verification

## Final student documentation follow-up

README now contains exactly three student-reviewed Key decisions, satisfying the supplied at-least-three requirement. The technical SecureStore/AsyncStorage explanation remains in ARCHITECTURE_REFERENCE.md. The student explicitly confirmed the first-person correction account before insertion into AI_USAGE.md; ChatGPT's language polishing and the coding agent's implementation are disclosed. These documentation items are complete. The supplied official requirements do not explicitly require a manually typed correction or a separate viva; an APK is optional. The video (maximum three minutes) and final submission remain pending.

The student supplied the official PDF requirement summary, but the PDF file itself is not in the workspace; no independent PDF inspection is claimed. Earlier audit checks below are historical where their counts or draft statuses differ.

Final documentation-only checks passed: TypeScript (`npm run typecheck`), ESLint (`npm run lint`), repository formatting (`npm run format:check`) and Git whitespace checks. All 80 relative documentation/image references resolve across 12 tracked Markdown documents. README's three decisions and AI_USAGE's confirmed correction account match the supplied text after whitespace normalization; the storage architecture reference is retained and all 14 PNG paths remain present. No application source, dependencies, tests or screenshots changed. Earlier Jest/Doctor results below were not rerun for this text-only update.

## Final documentation preparation checks - 12 December 2026

Codex performed this repository/automated verification; it did not repeat the student's physical-device tests.

| Check                          | Actual result                                                                                                                                                                                                  |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                | Passed: TypeScript, ESLint (zero warnings), Jest 138 tests / 13 suites; Jest 82.7 seconds                                                                                                                      |
| `npm run format:check`         | Passed across the repository; final Markdown changes also checked before commit                                                                                                                                |
| `npx expo-doctor`              | First sandbox attempt failed with `Error: spawn EPERM`; rerun with approved subprocess/network access passed 20/20                                                                                             |
| PNG validation                 | All 14 expected PNGs, 720 x 1600; signatures, chunk CRCs, decompression and IEND validated                                                                                                                     |
| Documentation links            | All 79 relative links/images across 12 Markdown documents resolve                                                                                                                                              |
| README gallery                 | Twelve 240-pixel images with alt text and relative paths; mandatory screen categories and Light/Dark appearance present; new docs not yet pushed for remote render inspection                                  |
| Obsolete screenshot references | No browser JPEGs or obsolete browser filenames remain; historical browser testing is explicitly labelled                                                                                                       |
| Key decisions                  | Historical check before student wording was supplied: four drafts were preserved; the current three student-reviewed decisions are complete                                                                    |
| Git review                     | Documentation-only changes; no source, dependency, screenshot or test modifications; staged whitespace checks passed                                                                                           |
| Repository publication         | GitHub metadata confirms public; student publication credited. Remote main matched starting local commit `905a4e9` (74 commits); final local documentation commits await approved push and remote verification |
| Official brief                 | Not found in workspace; full rubric compliance cannot be certified                                                                                                                                             |

## Student-performed force-stop persistence test - 12 December 2026

The student signed into ArenaX on the physical Samsung Galaxy A12 (Android 12, Expo Go 58.0.5, project SDK 58), saved favourite teams and enabled dark mode. They opened **Android Settings > Apps > Expo Go > Force stop**, confirmed, reopened Expo Go and launched ArenaX again.

| Test                                    | Result | Attribution                   |
| --------------------------------------- | ------ | ----------------------------- |
| Authentication session after force stop | Passed | Student-performed native test |
| Favourite teams after force stop        | Passed | Student-performed native test |
| Dark mode after force stop              | Passed | Student-performed native test |

These results were supplied by the student and were not independently repeated by an AI agent. They demonstrate the observed restoration on this configuration, not every SecureStore security property, iOS behaviour, screen-reader/accessibility support or all device configurations. Still screenshots alone do not prove persistence or security.

## Identity correction evidence

The student discovered Home showing Pushmitha while authenticated as the DummyJSON Emily account and reports verifying the corrected identity and Emily/Michael isolation afterward. Source history confirms `2f19728` introduced a presentation override and `b3e2924` removed it from `userDisplay.ts`, Home and Profile, updating auth/navigation regressions. The coding agent edited the implementation. See [AI_USAGE.md](AI_USAGE.md) for the attributed, student-confirmed correction account; this is not evidence of a direct human code edit.

## Native screenshot documentation update - 12 December 2026

Fourteen actual native Android captures supplied by the student are now in `docs/screenshots/`; see the [complete screenshot index](docs/screenshots/README.md). Capture information: physical Samsung Galaxy A12, Android 12, Expo Go 58.0.5, project Expo SDK 58, 12 December 2026. All files decode as 720 x 1600 PNGs and were visually reviewed. No personal passwords, private credentials or tokens were visible; only public DummyJSON fixture credentials appear. The screenshots were transferred from the student's phone and converted to PNG: "All 14 screenshots were converted to PNG format without altering the displayed application content." This describes displayed content, not preservation of original image bytes. No screenshots were regenerated or modified in this documentation task. The main README uses relative image paths and 240-pixel previews. The 12 obsolete browser JPEGs were removed after the native replacements were validated.

Screenshots establish visible UI states, not persistence across restarts. Android 12 and Expo Go 58.0.5 are student-confirmed; force-stop results are recorded separately. Native test results remain student-reported; iOS, accessibility and the other limitations below are unchanged. Historical browser observations below describe the earlier review, not the current screenshot inventory.

Screenshot follow-up checks: `npm run typecheck` and `npm run lint` passed (zero warnings). The first Jest run, concurrent with those checks, passed 137 tests and timed out in one navigation test at its default 5-second limit. A standalone `npm test` rerun passed **all 138 tests across 13 suites** in 39.805 seconds, without source or test changes. Relative links in both READMEs resolve, including all 12 gallery images and all 14 inventory links; no obsolete browser screenshot filenames remain in root Markdown. Changed documentation passes Prettier and `git diff --check`.

## Final audit update - 12 December 2026

Environment: Windows, Node.js 24.16.0, npm 11.13.0. Results below were obtained by Claude Code on this date and supersede the 10 December counts that follow where they differ.

| Check                                | Actual result                                                                                                                           |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                      | Passed: TypeScript, ESLint (zero warnings) and Jest, **13 suites / 138 tests**                                                          |
| `npm run doctor`                     | Initially 19/20 (Expo 58.1.2 vs expected ~58.1.3). After `npx expo install --fix`: **20/20**                                            |
| `npx expo install --check`           | After the fix: dependencies up to date                                                                                                  |
| `npm run export:android` / `:web`    | Both passed after the fix (output to ignored `artifacts/`)                                                                              |
| `npm audit`                          | 22 moderate findings remain in the dependency graph; none were fixed with `--force`                                                     |
| Secret scan of tracked files/history | No tokens, private keys or tracked `.env`; only `.env.example` is tracked. Public DummyJSON demo passwords are documented intentionally |
| Live APIs                            | Not re-run in this audit; the 10 December live results below stand                                                                      |
| Native/browser runtime               | Not performed by the auditor. Android Expo Go results are student-reported (Samsung Galaxy A12, 12 December 2026)                       |

Local `main` is 14 commits ahead of `origin/main` (unpushed at audit time). Resolution of final formatting and documentation changes is listed in `FINAL_SUBMISSION_AUDIT.md`.

---

Historical record, 10 December 2026:

Date: **10 December 2026** (Asia/Colombo). Environment: Windows, Node.js **24.16.0**, npm **11.13.0**, Expo **58.1.2**, React Native **0.88.2**, React **19.3.0**.

This report covers the final implementation through Phases 3-5, preserving the completed authentication foundation. Automated, live-API, desktop-browser and native-device evidence are distinguished below. No university marks are claimed.

## Final automated results

| Command/check                                                         | Actual result                                                                             |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm run typecheck`                                                   | Passed; strict source and tests                                                           |
| `npm run lint`                                                        | Passed; zero errors/warnings, no disabled rules                                           |
| `npm test`                                                            | Passed; **11 suites, 108 tests**, zero failures/snapshots                                 |
| `npm run check`                                                       | Passed; TypeScript, ESLint and Jest in sequence                                           |
| `npm run format:check`                                                | Passed                                                                                    |
| `npm run doctor`                                                      | **20/20 checks passed**                                                                   |
| `npx expo install --check`                                            | Dependencies are up to date for SDK 58                                                    |
| `npm run export:web -- --output-dir artifacts/submission-web`         | Passed; 703 modules, web bundle and assets exported                                       |
| `npm run export:android -- --output-dir artifacts/submission-android` | Passed; 1,044 modules, Android Hermes bytecode and assets exported                        |
| `git diff --check`                                                    | Passed                                                                                    |
| Local documentation links and screenshot file signatures              | Checked before final documentation commits                                                |
| `npm audit`                                                           | **22 moderate, 0 high, 0 critical** findings; audit exits nonzero because findings remain |

Type checking, lint and the complete test suite were rerun after the final canonical-summary cleanup. The formatter and link checks also cover the handover documents. Bundle exports were refreshed after the final source change; generated bundles stay under ignored `artifacts/`.

The installed SDK compatibility checks pass. The moderate audit findings remain in the existing dependency graph; a forced SDK/toolchain downgrade was not applied. Review compatible upstream updates before a release. This is a disclosed dependency limitation, not a claim of a clean vulnerability audit.

## What the automated tests exercise

- Login/registration validation, public-account compatibility, mismatch placement, API error normalization, 15-second auth timeout and response allowlisting.
- SecureStore availability, atomic native token pair, device-only accessibility, corrupted entries, sanitized native failures and current/legacy key deletion.
- Fresh-store session restoration, refresh/revalidation, invalid-session cleanup, temporary-failure preservation, duplicate login and logout/refresh races.
- Sports provider mapping, optional/null fields, invalid rows/envelopes, deduplication, actual image/venue fields and safe website URLs.
- Independent Details without a Home cache, query-cache reuse, missing teams, request retry and cached results after background failure.
- Skeleton/empty/error distinctions, pull-to-refresh, missing optional facts, long overview expansion, broken artwork fallback and separate heart/card actions.
- Favourite add/remove/toggle, duplicate prevention, canonical persisted summaries, user-specific keys, fresh-store restoration, delayed hydration, late prior-user results, corruption preservation/reset and save retry.
- Exact 399/400 ms debounce timing, timer cancellation on unmount, normalized partial matching and no-match results.
- Complete navigation flows through Login, Home, Details, Favourites, Profile and confirmed/cancelled logout, plus local-search request counts and cached league changes.
- Appearance serialization, default System selection, read/write failure recovery and restoration into a new store.

Tests use mocked network and native services and API-shaped fixtures only under `__tests__/fixtures/`. Passing them does not establish actual Keychain/Keystore behaviour, OS process termination or native rendering. A React test timing/animation-frame teardown issue was corrected without disabling assertions or lint rules.

## Real DummyJSON checks

| Case                                         | Observed response                                |
| -------------------------------------------- | ------------------------------------------------ |
| Login emilys / emilyspass                    | 200; accessToken, refreshToken and profile       |
| Authenticated `/auth/me`                     | 200; provider fields checked before allowlisting |
| `/auth/refresh` using returned refresh token | 200; new access/refresh token fields             |
| Incorrect login password                     | 400, Invalid credentials                         |
| Invalid token to `/auth/me`                  | 401, Invalid/Expired Token                       |
| Synthetic `/users/add`                       | 201; simulated response, no permanent account    |
| Login michaelw / michaelwpass                | 200; verified second public test account         |

No raw live tokens, echoed passwords or bank fields were saved to files/logs. Only intentionally public demonstration credentials are documented. Registration simulation is explicit before submission and in the Login return notice. Native credentials have no AsyncStorage fallback; browser tokens stay in memory and end on reload.

## Real TheSportsDB checks

Base: `https://www.thesportsdb.com/api/v1/json/123/`.

| Endpoint/case                                   | Observed response                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------- |
| `search_all_teams.php?l=English Premier League` | 200; 10 real soccer teams                                           |
| Same endpoint, NBA                              | 200; 10 basketball teams                                            |
| Same endpoint, NFL                              | 200; 10 American Football teams                                     |
| Same endpoint, NHL                              | 200; 10 Ice Hockey teams                                            |
| Same endpoint, Indian Premier League            | 200; 10 Cricket teams                                               |
| `searchteams.php?t=Arsenal`                     | 200; one Arsenal record                                             |
| `searchteams.php?t=Chelsea`                     | 200; one Chelsea record, despite stricter documented search wording |
| `lookupteam.php?id=133604`                      | 200; Arsenal                                                        |
| `lookupteam.php?id=133613`                      | 200; Manchester City, independently of a discovery list             |
| Unknown numeric team ID                         | 200; `teams: null`                                                  |
| `all_leagues.php`                               | 200; ten soccer league records, not a complete sports catalogue     |
| `lookupvenue.php?id=15528`                      | 200; Emirates Stadium, `intCapacity: 60338`                         |
| Repeated probing                                | HTTP 429, including HTML error bodies and absent CORS headers       |

Successful responses exposed actual fields including `strBadge`, `strBanner`, fanart, `idVenue` and venue `intCapacity`; the code does not invent values for missing optional fields. Provider data can be outdated or inconsistent, including facts such as founding year. Free league lists are capped and the documented quota is 30 requests/minute. Live access can vary. The UI exposes errors/retry, uses caching and does not issue a sports request for every search character. `scripts/verify-sports-api.mjs` is an optional live probe and stops at 429; Jest never calls the live service.

## Desktop-browser review and screenshots

Metro served the actual web application. The browser-access host was unavailable, so the computer-use skill's native Chrome controls were used. An isolated Chrome window kept unrelated tabs out of saved captures. Screenshot bytes were preserved as the JPEG format returned by the capture API, with matching `.jpg` filenames.

Observed directly:

- Real public-demo sign-in and personalized Emily header/profile.
- Premier League cards, badge loading and a heart changing state without opening Details.
- Independent Arsenal Details, real artwork and the separately loaded stadium capacity.
- A saved summary/count in Favourites, with the same selected state as Home/Details.
- Immediate search text followed by delayed reduction from ten teams to one for `ars`, a distinct no-match state, clear/reset and a real NBA dataset replacing the soccer dataset.
- Light and dark Profile/navigation/shared UI. Dark Login remained after a full browser reload.
- After reload and sign-in, the saved Arsenal collection was observed again in dark Favourites. Re-sign-in involved a manual interaction during the review; it is not represented as an automated login step.
- Earlier Phase 2 browser review verified logout confirmation and return to Login; final automated navigation tests cover the preserved flow.

Historical record: twelve desktop captures were saved during that review. They have since been replaced by the 14 native PNGs in `docs/screenshots/README.md`; the browser observations above remain historical evidence.

## Environment restrictions and native evidence

Sandboxed Expo commands initially encountered compiler/DevTools `spawn EPERM` and restricted registry requests. Doctor/compatibility checks and web/Android exports succeeded with approved subprocess/network access. Metro continued to run despite the optional React Native DevTools-install warning and served the complete app.

**Historical auditor limitation (10 December): no Android emulator, physical Android phone, iOS simulator or iPhone test was run by the auditor.** The later student-reported Galaxy A12 checks and supplied native screenshots are recorded above. Neither `adb` nor emulator tooling was available on PATH. An Android Hermes export is not an APK build or device install. Historical gaps at that time (the three restoration checks now have the student-performed results above; other checks remain unverified unless separately reported):

- Real SecureStore/Keychain/Keystore persistence and native force-quit session restoration.
- Native favourites/theme restoration across OS process termination.
- Hardware Back protection, native keyboard avoidance, safe areas and narrow/dynamic-text layouts.
- TalkBack/VoiceOver and native contrast/touch-target review.

`MANUAL_TEST_GUIDE.md` gives exact expected results and the student-reported device record. The current README links the supplied native PNGs. An optional preview APK profile exists in `eas.json`, but no cloud build, signing, upload or release was run. No video has been recorded. The current student-reviewed decisions and confirmed correction account are complete. Video and final assignment submission remain pending; the supplied requirements are mapped in FINAL_SUBMISSION_AUDIT.md.

## Git delivery

Existing commits were preserved. Phase 3 added API (`19995eb`), Home (`88f0a43`), independent Details (`99906f0`) and sports tests (`e20046f`). Phase 4 added favourite state (`e1b4804`), account persistence (`346cd18`), debounce (`88b942d`), search/chips (`558c461`), System-aware persistent theme (`951c0d2`) and integration tests (`45d8640`). Final functional fixes (`d016883`), complete screen regressions (`af8f43d`) and canonical-summary cleanup (`d809002`) follow them. Final documentation and demo/viva guide commits complete the handover; use `git log --oneline` for their hashes.

No squash, backdating, repository publication or release upload was performed. Earlier foundation test counts were 12 (Phase 1) and 55 (Phase 2); the current result is 108 tests.
