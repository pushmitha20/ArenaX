# Phase 2 verification

Verified on **10 December 2026**, Windows. Phase 1 historical results are retained below.

## Phase 2 automated checks

| Check                                                              | Result                                                                                         |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `npm run typecheck`                                                | Passed; strict source and test checking                                                        |
| `npm run lint`                                                     | Passed; zero errors or warnings                                                                |
| `npm test`                                                         | Passed; 6 suites, 55 tests                                                                     |
| `npm run format:check`                                             | Passed                                                                                         |
| `npm run export:web -- --output-dir artifacts/phase2-web-verified` | Passed with subprocess permission; 686 modules, web bundle and assets exported                 |
| `npm run export:android -- --output-dir artifacts/phase2-android`  | Passed with compiler subprocess permission; 1,028 modules, Hermes bytecode and assets exported |
| `git diff --check`                                                 | Passed                                                                                         |

## Live DummyJSON contract checks

Actual calls were made before defining response schemas. No live tokens/password responses were saved to disk or logged.

| Endpoint / case                                | Observed result                                                   |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| POST /auth/login, emilys / emilyspass          | 200; profile fields plus accessToken and refreshToken             |
| GET /auth/me with returned access token        | 200; full provider user; minimal safe profile mapped by allowlist |
| POST /auth/refresh with returned refresh token | 200; accessToken and refreshToken                                 |
| POST /auth/login with incorrect password       | 400; Invalid credentials                                          |
| GET /auth/me with invalid token                | 401; Invalid/Expired Token!                                       |
| POST /users/add with synthetic demo data       | 201; simulated user response with id 209 and echoed fields        |

The /auth/me response includes a password, bank and other unnecessary data. The app strips these at the API boundary. Registration is simulated and never persists an account; the UI explains this before submitting and after returning to Login. Public demonstration credentials: **emilys / emilyspass**.

The initial sandboxed Android export could not spawn Hermes (`EPERM`); the permitted retry succeeded. The sandboxed web export generated assets but stayed open after completion; its permitted retry exited successfully. Outputs use separate ignored artifact directories to avoid sharing an export destination.

## Phase 2 tests exercised

- Login required fields and short public-account credentials; trimming without changing passwords; valid/international names, invalid email/username, short password and confirmation mismatch.
- Real API adapter request construction, response allowlisting, simulated registration without confirmation, credential vs authorization errors, service failures, malformed responses and 15-second abort timeout. Network requests are mocked in Jest.
- Native encrypted atomic token pairs, device-only accessibility, unavailable secure storage, corrupt entries, sanitized native errors, current/legacy key deletion and failed-deletion reporting. No AsyncStorage token fallback.
- Login requires /me and successful secure storage; fresh-store restoration; expired access-token refresh and revalidation; invalid refresh cleanup; temporary network/server/response failures preserve credentials; retry recovery.
- Duplicate login and registration protection; disabled pending registration; credentials excluded from Redux state; logout clears account state; failed logout gates navigation and retries; in-flight refresh cannot resurrect logout; browser memory-only sessions disappear in a fresh service.
- Root startup gate, offline restoration retry, empty login, password reveal, incorrect login, registration validation and simulation notice, authenticated Home/Profile identity, logout confirmation/cancellation, removal of protected screens, and ID-only details from both discovery stacks.
- Phase 1 preference tests retained.

## Phase 2 browser review and remaining limits

Started Metro with `npx expo start --localhost --port 8081`. The browser-access host was unavailable, so native Chrome automation was used. The web bundle mounted Login, showed the public demo option, disabled sign-in controls with a loading indicator during submission, then completed real DummyJSON sign-in and displayed **WELCOME, Emily Johnson**. Profile displayed EJ initials, full name, username and email. Light/dark profile themes and the confirmation interaction were inspected visually; confirmed logout returned to Login with no authenticated tabs. Browser autofill can populate existing localhost credentials; use the public-demo fill before testing. No unrelated saved credentials were submitted.

Metro emitted a sandbox `spawn EPERM` while attempting to install React Native DevTools, but continued, bundled the web app and supported the complete live sign-in/profile/logout review. This optional tooling warning did not prevent the app from running. The temporary Metro server was stopped after review; run `npm start` to restart it.

**No Android/iOS device or emulator testing was performed.** Jest SecureStore mocks establish JavaScript contracts, not actual Keychain/Keystore security or restart behaviour. Native persistence, hardware back, keyboard avoidance, screen readers, dynamic text and narrow phone layouts still need device QA. Browser sessions intentionally do not persist across reloads. DummyJSON is a public mock service with simulated registration and no server token revocation.

## Phase 2 commits

- ff89851 - feat(auth): implement DummyJSON authentication
- 554e528 - feat(auth): add secure session persistence
- 192e8c9 - feat(profile): implement user profile and logout
- The subsequent test(auth): cover authentication validation commit includes tests, fixes and updated documentation. Use `git log --oneline` for its hash.

---

# Phase 1 verification

Verified on **10 December 2026**, Windows, Node.js **24.16.0**, npm **11.13.0**.

## Automated results

| Check                                                               | Result                                                                        |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Clean `npm ci --offline --no-audit` with the downloaded local cache | Passed; full clean installation succeeded before the final formatter addition |
| Final `npm ci --dry-run --offline --no-audit`                       | Passed; final package metadata and lockfile agree                             |
| `npm run typecheck`                                                 | Passed; strict TypeScript, including test files                               |
| `npm run lint`                                                      | Passed; zero errors or warnings                                               |
| `npm test`                                                          | Passed; **4 suites, 12 tests**                                                |
| `npm run check`                                                     | Passed; type checking, ESLint and Jest                                        |
| `npm run format:check`                                              | Passed                                                                        |
| `npx expo install --check` with registry access                     | Passed; dependencies are up to date for SDK 58                                |
| `npm run doctor` with subprocess/network access                     | **20/20 checks passed**                                                       |
| `npm run export:web`                                                | Passed; browser JavaScript and assets exported                                |
| `npm run export:android` with subprocess permission                 | Passed; **1,020 modules**, Android Hermes bytecode and assets exported        |
| `npm ls --depth=0`                                                  | Passed; no invalid or unmet top-level dependencies                            |
| `git diff --check`                                                  | Passed after normalizing trailing whitespace                                  |

The first sandboxed Android export failed to launch Hermes with `spawn EPERM`. The same export passed after allowing execution of the bundled compiler. This was an environment restriction, not a code or dependency conflict.

## Test coverage exercised

- Valid and invalid account form inputs, email trimming, short passwords and confirmation mismatch placement.
- No secure credential writes when native encrypted storage is unavailable; native session read/write/delete contract.
- Appearance defaults for absent/corrupt storage, last-write ordering after rapid changes, restoration into a fresh Redux store, write failure/retry and read failure/retry.
- Registration screen navigation and validation without creating an authenticated account.
- Explicit guest access, team details from both Home and Favourites using ID-only parameters, and returning to the auth stack after leaving preview.

Jest mocks native storage and safe-area APIs. These tests verify JavaScript contracts, not actual Keychain/Keystore, native layout or device behaviour.

## Startup and manual review

Expo started with `npx expo start --localhost --port 8081` and served the browser bundle. Chrome opened the local application and its window title reached **Login**, confirming the initial navigation screen mounted. Metro reported a successful web bundle and no application error in the captured startup output.

The browser automation host was unavailable. A native Chrome fallback opened the application, but accessibility/screenshot capture timed out twice (`get_window_state`). **A complete visual browser review was not possible.** The temporary development server was stopped after this check; run `npm start` to restart it.

**No Android emulator, physical Android device, iOS simulator or iPhone test was run.** Android bytecode export is not an APK build or device launch. Native persistence, screen-reader behaviour, keyboard interactions and dynamic-text layouts still need device review.

## Installed foundation technologies

The exact complete graph is recorded in `package-lock.json`. Representative installed versions:

| Technology                                           | Installed version         |
| ---------------------------------------------------- | ------------------------- |
| Expo / React Native / React                          | 58.1.2 / 0.88.2 / 19.3.0  |
| TypeScript                                           | 6.0.3                     |
| React Navigation native / native stack / bottom tabs | 7.5.3 / 7.21.2 / 7.22.1   |
| Redux Toolkit (including RTK Query) / React Redux    | 2.16.0 / 9.3.1            |
| React Hook Form / Zod / Zod form resolver            | 7.93.0 / 4.6.7 / 5.9.2    |
| Expo SecureStore / AsyncStorage                      | 58.0.4 / 2.2.0            |
| Feather via `@expo/vector-icons`                     | 15.1.1                    |
| Jest / jest-expo / React Native Testing Library      | 30.5.2 / 58.0.16 / 13.3.3 |
| ESLint / eslint-config-expo                          | 9.39.5 / 58.0.4           |
| Prettier / Expo Doctor                               | 3.10.2 / 1.21.9           |

## Dependency audit and follow-up

`npm audit` reports **22 moderate, 0 high, 0 critical** findings in the installed graph, involving transitive `glob`/`minimatch` dependencies through Expo fingerprinting and Jest tooling. A nonbreaking `npm audit fix` updated seven packages; the reported findings remain. npm's forced suggestions would downgrade Expo to SDK 52 or alter the SDK-selected Jest toolchain. No forced downgrade or unverified dependency override was applied. Review compatible upstream updates before a release.

The install also emits upstream deprecation notices, including the SDK-selected ESLint 9 line. Expo's compatibility check and Doctor both pass with the installed versions.

## Review before later phases

1. Run the application on an SDK 58 compatible Expo Go installation or development build, then validate theme restoration after a full restart.
2. Review the light/dark layouts, keyboard, dynamic type, safe areas and touch targets on a phone.
3. Select the real authentication and sports services during Phases 2–3; Phase 1 requires no API configuration or credentials.
4. Finish the student review log in `AI_USAGE.md` and check the official university marking rubric.

## Git history

The generated template commit (`154cd3a`) was retained. Foundation work was split into:

- `a9aa969` — `chore: initialize ArenaX Expo application`
- `15f1688` — `feat: establish application design system`
- `56fc12b` — `feat: configure typed navigation and Redux store`
- A subsequent `test: verify Phase 1 foundation and document results` commit contains the tests and this report. Use `git log --oneline` for its hash.
