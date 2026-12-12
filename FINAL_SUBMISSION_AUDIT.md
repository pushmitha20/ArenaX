# ArenaX final submission audit

Audit date: **12 December 2026**. Auditor: Claude Code (read-only on Git). Student index **234214X**, IN3210 Assignment 2, deadline 13 December 2026 11:59 PM.

Statuses: **READY**, **NEEDS CORRECTION**, **REQUIRES STUDENT ACTION**, **NOT VERIFIED**. No marks are awarded or guaranteed. The student has supplied the official PDF requirements summarized below. The PDF file itself is not present in the workspace, so no independent PDF inspection is claimed.

Historical screenshot follow-up: began at 62 local commits; supplied native evidence is now documented below. No application source was changed and no push was performed. Earlier audit results and plans are historical where labelled.

## Final student documentation status

This task started on clean `main` with 81 local commits. A live remote read found `origin/main` at `acc9a40` (80 commits); the earlier student-decisions commit `4fb1c29` was still local. No push was performed in this task. All final local commits require explicit approval before pushing.

The student supplied the official requirements and confirmed the correction account accurately reflects their testing experience. The three own-words decisions and correction disclosure are complete. The compulsory narrated video (maximum three minutes) and final submission are pending. Publication of final local documentation also awaits approved push and verification.

## Earlier readiness follow-up - 12 December 2026

This documentation follow-up began on clean `main` at 74 commits (`905a4e9`), with zero unpushed commits. A live `git ls-remote` check matched that remote main SHA. GitHub repository metadata reports `private: false` and `visibility: public` for [ArenaX](https://github.com/pushmitha20/ArenaX). The student published the repository; these checks do not identify an AI publisher. New local documentation commits require explicit push approval, and final remote synchronization must be checked after an approved push. Earlier audit counts/plans below are historical.

The student supplied the official assignment requirements; the PDF file is not in the workspace, so this review maps those supplied requirements without claiming independent PDF inspection or guaranteed marks. Implementation and tests support the authentication, validation, native token-storage adapter, protected native-stack/tab navigation, real sports API, ID-only independent Details, request/empty states, Redux state, favourites, 400 ms Smart Search, league chips, shared UI/theme, TypeScript and regression-test requirements. Native restoration evidence is student-performed on the documented Android device. iOS, screen readers, landscape, dynamic text and exhaustive keyboard/layout/contrast review remain unverified.

The three student-reviewed Key decisions and the confirmed student-identified correction account are complete. [ARCHITECTURE_REFERENCE.md](ARCHITECTURE_REFERENCE.md) retains the technical storage explanation separately. ChatGPT's language polishing of the correction account is disclosed; the student discovered/requested/verified the correction and the coding agent edited the implementation. Neither a fourth own-words decision nor a separate direct human code edit is required by the supplied requirements. The video and final assignment submission remain pending.

Current follow-up checks: `npm run check` passed (TypeScript, ESLint, 138 Jest tests / 13 suites); formatting passed. Expo Doctor initially hit sandbox `spawn EPERM`, then passed 20/20 with approved access. All 14 PNGs and 79 relative documentation/image references validated. See VERIFICATION.md for exact scope. Application source, dependencies and images are unchanged.

## Student-performed force-stop persistence test - 12 December 2026

The student signed into ArenaX on the physical Samsung Galaxy A12 (Android 12, Expo Go 58.0.5, project SDK 58), saved favourite teams and enabled dark mode. They opened **Android Settings > Apps > Expo Go > Force stop**, confirmed, reopened Expo Go and launched ArenaX again.

| Test                                    | Result | Attribution                   |
| --------------------------------------- | ------ | ----------------------------- |
| Authentication session after force stop | Passed | Student-performed native test |
| Favourite teams after force stop        | Passed | Student-performed native test |
| Dark mode after force stop              | Passed | Student-performed native test |

These results were supplied by the student and were not independently repeated by an AI agent. They demonstrate the observed restoration on this configuration, not every SecureStore security property, iOS behaviour, screen-reader/accessibility support or all device configurations. Still screenshots alone do not prove persistence or security.

## Evidence categories

| Category                        | What it covers                                                                                                                                                        |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automated, run by auditor       | `npm run check` (tsc, ESLint, Jest), `npm run format:check`, `npm run doctor`, `npx expo install --check`, `expo config`, Android and web exports, `git diff --check` |
| Mocked API                      | All Jest tests (mocked network, SecureStore, AsyncStorage)                                                                                                            |
| Live API                        | Not repeated today. Earlier live results (10 December) are in `VERIFICATION.md`                                                                                       |
| Student-reported native         | Samsung Galaxy A12, Expo Go, 12 December 2026, the flows listed in the brief                                                                                          |
| Confirmed student configuration | Android 12, Expo Go 58.0.5, project SDK 58, physical device; Settings force-stop results above                                                                        |

## Verification results (actual)

- `npm run check`: TypeScript passed, ESLint passed (0 warnings), Jest **13 suites / 138 tests passed**.
- `npm run doctor`: initially **19/20** (Expo 58.1.2 installed, `~58.1.3` expected). Corrected; now **20/20**. `npx expo install --check`: up to date.
- `expo config` resolves; Android and web exports succeeded after the fix.
- `git diff --check`: clean. `npm run format:check`: re-run at the end (see final section).
- `npm audit`: 22 moderate, 0 high/critical (unchanged, disclosed in README).

## Requirement audit

| Area                         | Requirement and files                                                                                                                                                                                                                  | Evidence                                                                                                       | Status                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Auth (15)                    | DummyJSON login/refresh/me in `features/auth/api/authApi.ts`; Zod/RHF in `validation/authSchemas.ts`; Login/Register screens; `services/sessionService.ts`; `authThunks.ts`                                                            | `authApi`, `authSchemas`, `authSession`, `secureSession`, `navigation` suites; live checks on 10 Dec           | READY                                                           |
| Auth: simulated registration | Register screen, `RegistrationSuccessBanner.tsx`, README explanation ("POST /users/add returns a response but does not persist an account")                                                                                            | `registrationSuccessBanner.test.tsx`, navigation test                                                          | READY                                                           |
| Auth: secure storage         | `shared/storage/secureSession.ts`: SecureStore only, `WHEN_UNLOCKED_THIS_DEVICE_ONLY`, no AsyncStorage fallback; browser is memory-only                                                                                                | Source review (AsyncStorage used only by favourites, preferences, and a Login/Profile reference); mocked tests | READY (Keystore security properties not independently verified) |
| Navigation (10)              | `app/navigation/RootNavigator.tsx`, `types.ts`: Auth stack vs Main tabs, `HomeStackParamList`/`FavouritesStackParamList` with `TeamDetails: { teamId: string }`, no Expo Router                                                        | `navigation.test.tsx`; student-reported native back                                                            | READY                                                           |
| API (15)                     | `sports/api/sportsApi.ts` (RTK Query, league lists, lookup by ID, venue), `sportsErrors.ts` (429 -> `rateLimit`), `sportsTransforms.ts` (null-safe), `SportsImage.tsx` fallback, States.tsx loading/error/empty/retry, pull-to-refresh | `sportsApi`, `sportsTransforms`, `sportsScreens` suites; live probe 10 Dec (429 observed)                      | READY                                                           |
| State (15)                   | RTK `app/store/`, typed `hooks.ts`, slices for auth, favourites, settings; `favouritesStorage.ts` key `@arenax/favourites/v1/{userId}`; hydration listeners/thunks                                                                     | `favourites`, `favouriteButton`, `preferences` suites; student-reported isolation Emily/Michael                | READY                                                           |
| Smart Search (10)            | `shared/hooks/useDebounce.ts` (400 ms, `clearTimeout` cleanup), `search/utils/filterTeams.ts` (trim, lowercase, partial; name+country+league), `HomeScreen.tsx` (debounced value, league `FilterChip`s, clear, no-match state)         | `search.test.tsx` (399/400 ms, unmount cleanup)                                                                | READY                                                           |
| UI/UX (10)                   | `shared/theme/tokens.ts` central tokens, Feather icons, `ScreenContainer` (SafeArea + KeyboardAvoidingView), `t.size.touch` min targets on chips/icon buttons/tabs                                                                     | Source review; student-reported native use                                                                     | READY; screen-reader/landscape/large-text NOT VERIFIED          |
| Code quality (15)            | Strict TS, feature folders, no `any`/`console`/TODO in `src` (grep), ESLint zero warnings, 138 tests (assignment minimum is 3)                                                                                                         | check run                                                                                                      | READY                                                           |
| Git/README/decisions (5)     | 74 commits at the start of this final documentation follow-up; README sections all present; three student-reviewed Key decisions; AI_USAGE.md; remote is `github.com/pushmitha20/ArenaX`                                               | `git log`; see unpushed note                                                                                   | Documentation complete; approved final push pending             |
| Demo video (5)               | `DEMO_GUIDE.md` covers Part 1 (login, browse, Details, favourite, restart, persistence, search) and Part 2 (navigation, auth, SecureStore, Redux/RTK Query, AsyncStorage, debounce, testing), at most 3 min                            | Guide reviewed. No video exists                                                                                | REQUIRES STUDENT ACTION                                         |
| Bonus dark mode              | `settings/hooks/useAppearance.ts`, `shared/storage/preferences.ts` (`@arenax/theme/v1`), `ThemeProvider.tsx`, Profile toggle (Light/Dark/System)                                                                                       | `preferences.test.ts`; student-reported restart persistence                                                    | READY                                                           |

Handling of missing API fields (optional facts hidden, no fabricated data), HTTP 429 (normalized, manual retry, no auto-polling) and failed login (no session set, error shown) are covered by the suites above.

## Security audit

- No `.env` tracked (only `.env.example`); no `.pem/.key/.jks/.keystore` in any commit; regex scan of tracked files and a search of history found no JWT-like tokens, AWS keys or API-key assignments. Values are not reproduced here.
- The only passwords in the repo are the public DummyJSON demo accounts (`emilys`, `michaelw`), documented as public fixtures. TheSportsDB key `123` is the public free key.
- Tokens: SecureStore only; `/auth/me` response passes through an allowlist so provider password/bank fields never reach Redux.
- Logout clears credentials and in-memory state; favourites are retained under the user's ID key.
- Git author: all commits use one identity (no third-party authorship). `dist/` and `artifacts/` are git-ignored.

## Corrections made in this audit

1. `expo` patch update 58.1.2 to 58.1.3 (`package.json`, `package-lock.json`): fixes the Expo Doctor failure that otherwise appears at submission. The lock diff also contains transitive updates pulled by Expo 58.1.3 (for example Babel 7.29.19 and a new `@expo/dom-webview`); Jest, TypeScript, ESLint, Doctor and both exports pass afterwards. **Not independently exercised on a device by the auditor.** The later student-performed login/favourite and force-stop results are recorded above; the exact installed dependency state was not independently checked on the phone.
2. Documentation reconciled to current facts: README, `ASSIGNMENT_CHECKLIST.md` (108/11 to 138/13, Doctor 20/20), `VERIFICATION.md` (new dated section), `MANUAL_TEST_GUIDE.md`, `DEMO_GUIDE.md`, `DEVELOPMENT_PLAN.md`, `VIVA_GUIDE.md`, `AI_USAGE.md`. Student-supplied device (Samsung Galaxy A12) and date (12 December 2026) recorded as student-reported; Android 12 and Expo Go 58.0.5 are now student-confirmed; force-stop results are documented separately.
3. Created this report; README linked to it before it existed.
4. Prettier formatting applied to documentation files that previously failed `format:check` (README, MANUAL_TEST_GUIDE, DEVELOPMENT_PLAN, and later ASSIGNMENT_CHECKLIST and VERIFICATION).

No application source under `src/` or `__tests__/` was changed. Working functionality was preserved.

## Documentation checks

README contains: overview, assignment table, stack, install and exact commands (`npm ci`, `npm start`, `npm run android|ios|web`), demo credentials, simulated registration, native secure persistence, browser memory-only limitation, TheSportsDB limits, architecture and folder tree, Redux/RTK Query, Smart Search, favourites persistence, dark mode, test commands, Key decisions, screenshots.

**Key decisions:** the required three student-reviewed explanations cover Redux Toolkit + RTK Query, feature architecture, and debounced Smart Search/filter chips. This item is complete. SecureStore/AsyncStorage remains technical architecture material rather than an extra pending personal explanation. The correction account in AI_USAGE.md is student-confirmed with language assistance disclosed. Demo narration is preparation material until the actual recording is supplied.

**Screenshots (updated 12 December 2026).** All 14 actual native PNGs are supplied from Samsung Galaxy A12, Android, Expo Go, captured 12 December 2026. They decode at 720 x 1600 and have been visually reviewed. The [screenshot index](docs/screenshots/README.md) records every filename; the README gallery covers Login, Registration, Home, team listing, Details/facts, Favourites/empty state, Smart Search/no results, and Light/Dark appearance. All image paths are relative. The 12 obsolete browser JPEGs were removed after native replacement validation.

Native screenshot delivery is complete. Still images alone do not verify restart persistence or secure storage. Android 12 and Expo Go 58.0.5 are student-confirmed; force-stop results are recorded separately; other runtime results remain student-reported.

## Remaining issues

| Item                                                                                                                                | Status                                         |
| ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Historical audit: `main` was 14 commits ahead of `origin/main` (then `bb578e1`); final local commits require explicit push approval | REQUIRES STUDENT ACTION                        |
| Final screenshot/documentation commits are prepared locally; pushing awaits explicit approval                                       | REQUIRES STUDENT ACTION                        |
| Public repository confirmed; review and approved publication of final local commits                                                 | Public verified; final synchronization pending |
| Android 12 / Expo Go 58.0.5 and Settings force-stop restoration                                                                     | PASSED (student-performed)                     |
| Native screenshots (14 PNGs; see screenshot index)                                                                                  | READY                                          |
| Three student-reviewed Key decisions                                                                                                | COMPLETE                                       |
| AI_USAGE: confirmed correction account and factual tool roles, including language assistance                                        | COMPLETE                                       |
| Record and submit video (at most 3 minutes) and confirm the official format                                                         | REQUIRES STUDENT ACTION                        |
| iOS, TalkBack/VoiceOver, landscape, large text, keyboard avoidance details                                                          | NOT VERIFIED                                   |
| Live API re-check on submission day (`node scripts/verify-sports-api.mjs`; may hit 429)                                             | Optional                                       |
| 22 moderate npm audit findings                                                                                                      | Disclosed, optional                            |

## Required submission deliverables

| Requirement supplied from the official PDF                                  | Status/evidence                                                                                                           |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Public GitHub repository containing all source                              | Public repository previously verified; final local documentation commits need approved push and final remote verification |
| README setup, required screenshots, architecture and state management       | Complete; relative links and screenshot paths checked                                                                     |
| At least three Key decisions in the student's own words                     | Complete; three student-reviewed explanations in README                                                                   |
| AI_USAGE with assistance and at least one correction/change example and why | Complete; student-confirmed identity issue, AI code edit and student retest; ChatGPT language polishing disclosed         |
| Narrated demonstration no more than three minutes                           | Pending                                                                                                                   |
| Final assignment submission                                                 | Pending                                                                                                                   |
| Release APK                                                                 | Optional; not built                                                                                                       |

Student index 234214X assigns Sports as the domain and Smart Search as the twist. The supplied requirements do not specify a separate viva or explicitly require the student to manually type the code correction. VIVA_GUIDE.md is optional study material. Genuine iOS/accessibility/layout testing limitations remain unchanged.

## Historical GitHub Copilot commit handover

Historical audit plan, retained for traceability; those changes precede this screenshot documentation task. Order mattered because the lockfile change should pass checks before docs cite it. Documentation files already had uncommitted edits from an earlier audit; those edits are correct and belong with the matching change below. Use `git add -p` where a file is shared.

| ID  | Files                                                                                                                      | Purpose and reason                                                                                                                                 | Depends on | Verified                                         | Commit message                                              |
| --- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------ | ----------------------------------------------------------- |
| 01  | `package.json` (1 line: `expo` `~58.1.3`), `package-lock.json`                                                             | Update Expo to the SDK 58 patch the doctor expects; fixes the 19/20 doctor failure                                                                 | none       | check, doctor 20/20, install check, both exports | `chore(deps): update expo to SDK 58.1.3`                    |
| 02  | `README.md`, `MANUAL_TEST_GUIDE.md`, `DEMO_GUIDE.md`, `VIVA_GUIDE.md`, `DEVELOPMENT_PLAN.md`, `docs/screenshots/README.md` | Correct test counts (138/13), doctor result, record student-reported device/date, screenshot instructions, remove outdated "pending mismatch" text | 01         | prettier clean; facts match check output         | `docs: record final verification and Android test details`  |
| 03  | `VERIFICATION.md`, `ASSIGNMENT_CHECKLIST.md`                                                                               | Add the 12 December verification section; update stale 108/11 and 20/20 rows and the back-navigation status                                        | 01         | same                                             | `docs: update verification record and assignment checklist` |
| 04  | `AI_USAGE.md`                                                                                                              | Disclose the Claude audit; mark ChatGPT/Copilot and human correction as awaiting the student                                                       | none       | reviewed                                         | `docs: update AI usage disclosure`                          |
| 05  | `FINAL_SUBMISSION_AUDIT.md`                                                                                                | Add the final readiness report that the README links to                                                                                            | 02, 03     | reviewed                                         | `docs: add final submission audit report`                   |

Overlap note: `AI_USAGE.md` contains the earlier 12 December audit paragraph plus this audit's two new sections. Stage the whole file in commit 04. In `README.md`, the Doctor sentence, device sentence, limitations bullets and "Remaining submission work" are all in commit 02; none belong elsewhere.

After the student is satisfied with the Key decisions and AI entries, those edits should be separate commits (for example `docs: rewrite key decisions` and `docs: record human review in AI usage`).

## Submission checklist

1. `npm ci`, then `npm run check` and `npm run doctor` on your machine; start `npm start` and do one login, favourite and search on the Galaxy A12.
2. Review the confirmed Android 12 / Expo Go 58.0.5 physical-device record in `MANUAL_TEST_GUIDE.md`.
3. Review the supplied 14 native screenshots and completed README gallery; retain the separate persistence testing record.
4. Review the completed three Key decisions and confirmed AI_USAGE correction account; no fourth personal decision or separate direct code edit is required by the supplied requirements.
5. Review the final local documentation commits; push only after explicit approval and verify final remote synchronization. Repository visibility is already confirmed public.
6. Record the video (Part 1 about 1 minute, Part 2 about 2 minutes, total at most 3) and confirm the official format.
7. Follow the assignment's final upload instructions and submit before 13 December 2026, 11:59 PM.
