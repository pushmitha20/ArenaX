# ArenaX implementation plan and delivery record

University of Moratuwa - IN3210 Mobile Applications Development - Assignment 2. Student index **234214X**. ArenaX: Discover Your Game. Sports domain, compulsory Smart Search twist and persistent dark mode bonus.

The implementation follows the user's successive phase requests. In the supplied Phase 3/4 requests, discovery and Details belong to Phase 3 and Smart Search belongs to Phase 4; this supersedes the earlier foundation plan's tentative phase split. The student supplied the official assignment requirements in the final documentation request; the PDF file itself is not in the workspace. `ASSIGNMENT_CHECKLIST.md` maps those requirements without assigning grades.

## Five phases

| Phase                                  | Actual work                                                                                                                                                                                   | Delivery status                                                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1. Foundation                          | Expo/strict TypeScript, feature architecture, React Navigation native stacks/tabs, Redux/RTK Query setup, theme tokens and shared components, tooling and documentation                       | Implemented; previous history retained                                                                                            |
| 2. Authentication                      | Real DummyJSON login/me/refresh, simulated registration with explicit explanation, RHF/Zod validation, secure native sessions, browser memory sessions, root protection, profile and logout   | Implemented; student confirms Settings force-stop session restoration; storage security not independently assessed                |
| 3. Sports discovery                    | Verified free TheSportsDB endpoints and five leagues, normalized models, RTK Query caching/errors, FlatList Home, independent Details and optional venue lookup                               | Implemented; live API/browser and automated verification recorded                                                                 |
| 4. Favourites, Smart Search, dark mode | Account-specific saved summaries, hydration/write guards, corruption/save recovery, synchronized screens, 400 ms local search, working league chips, System default and persistent appearance | Implemented; Android passes student-reported; Settings force-stop restoration passed in student testing; native captures supplied |
| 5. Quality and submission preparation  | Functional/source review, screen-state regressions, dependency checks, web/Hermes exports, actual browser screenshots, checklist and manual/demo/viva guides, optional APK profile            | Audit and student documentation completed; final video and submission pending                                                     |

## Architectural decisions retained

- `src/app/` is infrastructure, not Expo Router file routes. Use native stacks and bottom tabs. Details parameters contain only a string team ID.
- API schemas/mappers remain in the feature, separate from screens. RTK Query owns sports server data; Redux owns account status, favourite summaries and appearance.
- Only safe profile fields enter Redux. Native access/refresh tokens use one SecureStore entry; passwords are never persisted. Browser tokens remain in memory with no persistent token fallback.
- Appearance and favourites use AsyncStorage for non-sensitive data. Theme is device-wide; favourites use the authenticated user ID in their key.
- Hydrate favourites before enabling changes. Persist only meaningful mutations; serialize per-account operations and ignore stale completions. Logout clears memory, not the saved collection.
- Search waits for the typed 400 ms debounce hook, then filters the selected league's returned dataset. Do not make a remote request per search character or imply a complete free league roster.
- Shared tokens, Feather icons, accessible labels, 48 dp controls and safe/keyboard-aware containers are retained. Native folders remain generated and were not edited.

## Phase 2 record

All four real DummyJSON endpoints were inspected before defining schemas. Login requires `/auth/me` and successful secure persistence before authenticated navigation. Explicit access rejection attempts refresh and validates again; transient failures retain credentials. Session operations are serialized so a late refresh cannot resurrect logout. Profile handles missing optional fields, appearance and logout confirmation. Public demo credentials are fixtures, not private project secrets.

Registration is a simulation: `/users/add` returns a response but does not persist an account. Newly submitted credentials cannot sign in. DummyJSON has no server token-revocation endpoint. Native session behaviour is implemented and mock-tested; browser preview intentionally signs out on reload.

## Phase 3 record

Verified `search_all_teams.php`, `searchteams.php`, `lookupteam.php`, `all_leagues.php` and the supplemental `lookupvenue.php` with free key 123. Premier League, NBA, NFL, NHL and IPL returned real teams. Responses currently use `strBadge`, `strBanner`, fanart fields and `idVenue`; stadium capacity is `venues[].intCapacity`.

The API adapter validates envelopes and identity, hides missing optional facts, deduplicates IDs and normalizes errors, including HTML HTTP 429 responses. Home uses FlatList and current-argument results; Details fetches independently by ID. Real cards replace the old navigation previews. Team image failures use themed fallback icons; external websites are validated HTTP(S) only.

The free provider caps lists, rate-limits requests and can contain inconsistent facts. Its documentation restricts team-name search even though Chelsea worked during live checks. The app therefore uses local Smart Search and documents the limits instead of requiring a paid plan or substituting mock production data.

## Phase 4 record

Favourites now store allowlisted team summaries with a version and per-user key. State supports add/remove/toggle and selectors; duplicates do not create new entries. Listeners restore on owner changes and save meaningful changes. Mutation guards, hydration IDs, revision tracking and per-user queues prevent initial-empty writes and stale account updates. Read failures preserve the stored value; explicit reset requires confirmation. Write failures retain visible changes and offer retry. Saved summary cards render without a sports request.

Smart Search updates its field immediately but derives matches only from the memoized 400 ms delayed query and loaded league data. It supports partial names/country/league, case and whitespace normalization, clear/no-match states, timer cleanup and horizontal functional chips. Query text survives league changes and `currentData` prevents old rows under a new label.

Appearance already persisted through a serialized service; the final implementation sets first-use/default recovery to System and preserves Light/Dark/System selection. Navigation is gated until preference restoration. Browser dark preference and saved collection were observed after reload and sign-in.

## Phase 5 verification and remaining work

- Current audit code checks, 12 December 2026: strict TypeScript and ESLint passed; **138 tests in 13 suites** passed; formatting passed.
- The audit found Expo `58.1.2` installed where `~58.1.3` is expected; `npx expo install --fix` corrected it and Expo Doctor now passes **20/20**. Web and Android Hermes exports succeeded. No APK build or auditor device launch is claimed.
- Fourteen actual native captures are under `docs/screenshots/`; obsolete desktop JPEGs were removed. Historical browser testing remains recorded. Browser review covered real login, discovery, Details, favourite selection/collection, search/no-match/clear, league switch, dark mode and restoration.
- The student reports Android Expo Go passes for the principal flows, persistence and account isolation. The student confirms Android Settings > Apps > Expo Go > Force stop, reopening ArenaX and passing session/favourites/dark-mode restoration; the auditor did not repeat native tests. Device (Samsung Galaxy A12) and date (12 December 2026) were supplied; Android 12 and Expo Go 58.0.5 are confirmed; 14 native screenshots are supplied. iOS and detailed accessibility/layout checks are unverified. See `MANUAL_TEST_GUIDE.md`.
- `DEMO_GUIDE.md` provides a maximum three-minute plan; `VIVA_GUIDE.md` provides 30 implementation-based questions. These are preparation materials, not evidence of a recorded video or student understanding.
- `AI_USAGE.md` records confirmed tool roles and the student-discovered identity issue corrected by the coding agent; the three student-reviewed decisions and confirmed correction account are complete; ChatGPT language polishing is disclosed and coding-agent implementation remains attributed. Student supplied the official requirements: at least three own-words decisions, no separate viva or explicitly required manually typed correction, and an optional release APK. Video and final submission remain pending; genuine unverified native checks remain documented.
- `eas.json` prepares an optional preview APK profile. No cloud build, build-service source upload or release was performed. The student published the repository; current final documentation commits remain local pending explicit push approval.

See `VERIFICATION.md` for exact commands and environment limitations and `git log --oneline` for the preserved feature-based history.
