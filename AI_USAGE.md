# AI usage disclosure - ArenaX

Project: ArenaX · University of Moratuwa · IN3210 · Assignment 2 · Index 234214X.

## Phase 1 assistance

OpenAI Codex assisted with inspecting the empty workspace, creating the Expo application, dependency selection, feature structure, shared design system, typed navigation, Redux/RTK Query setup, form validation, persistence helpers, tests and project documentation.

The student supplied the application identity, Sports domain, Smart Search twist, persistent dark mode bonus, required technologies, visual palettes and Phase 1 scope. The Expo TypeScript starter generated the initial project and launcher assets. No existing student implementation was supplied.

## Review and verification

Automated checks, JavaScript bundle results and environment limitations are recorded in `VERIFICATION.md`. Native modules are mocked in Jest; this is not evidence of real device testing. The student should review, understand and be able to explain each implementation before submission, then record their own changes and device tests below.

## Sources consulted

- Expo SDK 58 documentation and the stable TypeScript template: https://docs.expo.dev/versions/v58.0.0/
- Expo-compatible installation and library setup: https://docs.expo.dev/workflow/using-libraries/
- Jest setup: https://docs.expo.dev/develop/unit-testing/
- React Navigation setup and auth flows: https://reactnavigation.org/docs/getting-started/ and https://reactnavigation.org/docs/auth-flow/
- Redux Toolkit query customization: https://redux.js.org/toolkit/rtk-query/usage/customizing-queries
- React Native Pressable and TextInput API documentation: https://reactnative.dev/docs/pressable and https://reactnative.dev/docs/textinput

## Student review log

| Date        | Files / feature reviewed | Student changes and explanation          | Checks / device evidence   |
| ----------- | ------------------------ | ---------------------------------------- | -------------------------- |
| To complete | Phase 1 foundation       | Record your own review and modifications | Record your own validation |

Update this disclosure for later phases and follow the university’s current academic integrity and AI-use requirements. This file records assistance; it does not assert university approval or replace the student’s declaration.

## Phase 2 assistance - 10 December 2026

OpenAI Codex inspected the Phase 1 implementation and plan, read Expo SDK 58 SecureStore guidance and DummyJSON documentation, and called the real login, /auth/me, refresh and /users/add endpoints. Token values and returned passwords were excluded from inspection output. The authenticated-user response includes unnecessary sensitive fields; an explicit schema allowlist now discards these before Redux/UI use.

Codex implemented the authentication API adapter, login/registration forms, native encrypted token-pair storage, browser memory-only sessions, typed non-sensitive Redux state and closure-based async logic, startup/session gates, refresh/retry behaviour, conditional navigation, profile and logout confirmation. It added tests for validation, API mapping/errors, storage, restoration, expiry, concurrency, logout recovery and navigation, and maintained the project documentation and requested feature commits.

The registration UI explains DummyJSON's simulated account creation before submission and after returning to Login. Public credentials emilys / emilyspass were verified against DummyJSON. They are intentionally public fixtures; no private passwords or live tokens were added to the repository. Passwords/tokens are excluded from Redux actions, async-thunk metadata, query caches and persistence. No dependency additions were needed.

Verification used TypeScript, ESLint, Jest with mocked native services, live API calls and a Chrome UI review of real sign-in, Home identity, Profile, appearance and confirmed logout. See VERIFICATION.md for exact results and limits. Codex did not perform physical Android/iOS tests or claim that mocks verify real Keychain/Keystore behaviour. Student review and official assignment acceptance of simulated registration remain the student's responsibility.

Additional references:

- DummyJSON authentication: https://dummyjson.com/docs/auth
- DummyJSON simulated user creation: https://dummyjson.com/docs/users
- Expo SDK 58 SecureStore: https://docs.expo.dev/versions/v58.0.0/sdk/securestore/
- React Native AppState and keyboard handling: https://reactnative.dev/docs/appstate and https://reactnative.dev/docs/0.88/keyboardavoidingview
