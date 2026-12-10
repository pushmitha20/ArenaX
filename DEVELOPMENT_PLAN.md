# ArenaX implementation plan

## Assignment context

University of Moratuwa · IN3210 — Mobile Applications Development  
Assignment 2 — Build Your Own Discovery App · Index 234214X  
ArenaX — Discover Your Game · Sports · Smart Search · Persistent dark mode

This plan is based on the request supplied for this project. No separate university marking rubric was supplied; check the official rubric before final submission. Phases 1 and 2 are implemented. This delivery completes Phase 2 only; discovery and persistent favourites remain in later phases.

## Five implementation phases

| Phase                                    | Scope                                                                                                                                                                                                                              | Completion criteria                                                                                                                                                                                                                                                         |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Foundation - complete**             | Expo/TypeScript, feature architecture, typed navigation, Redux/RTK Query, reusable design system, account form foundations, persistence adapters, light/dark/system preference, tooling and documentation                          | Installable lockfile; Home/Favourites/Profile guest shell; ID-only details routes from both stacks; theme restores; clearly labelled unfinished services; type checking, lint and initial tests pass; bundling/startup checked where available; separate meaningful commits |
| **2. Authentication - complete**         | DummyJSON login, simulated registration, schema-validated responses, secure native sessions, refresh, logout and account profile                                                                                                   | Real API login and simulated registration clearly distinguished; secure token storage; no credential logging; validated-session navigation; actionable errors; auth integration tests                                                                                       |
| **3. Sports discovery and Smart Search** | Choose and document a real sports API, access limits and response schema; RTK Query endpoints; team list/details; league browsing; Smart Search with normalized queries, debouncing, sport/league filters and useful empty results | Real API-backed data; ID-based details fetch; caching, loading/skeleton/error/retry states; documented Smart Search behaviour; response validation; provider attribution and network/recovery tests                                                                         |
| **4. Favourites and resilience**         | Save/remove team IDs; AsyncStorage persistence and restoration; resolve saved teams via the API; invalid/deleted team handling; finish settings and empty/retry paths                                                              | Favourites survive restarts and navigate to details; deduplication and clear migration policy; expected account/guest ownership; sensible offline behaviour; storage failures recover; final dark-mode audit                                                                |
| **5. Quality and submission**            | Test Android/iOS where available; accessibility and dynamic text review; keyboard, safe-area and small-screen checks; release configuration; launcher branding; screenshots/demo; final README and AI usage disclosure             | Recorded device matrix, passing checks, working demo, rubric cross-check, no secrets/generated artefacts in Git, reproducible installation and documented limitations                                                                                                       |

## Requirement tracking

| Supplied requirement                                            | Foundation delivery / follow-up                                                                          |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| React Native + Expo + strict TypeScript                         | Phase 1; SDK-compatible native installation and committed npm lockfile                                   |
| Native Stack and Bottom Tab React Navigation                    | Phase 1; Auth and application root, Login/Register, Home/Favourites/Profile, both details routes         |
| Redux Toolkit + typed hooks                                     | Phases 1-2; store factory, typed auth/session state, appearance and favourites contracts                 |
| RTK Query                                                       | Phase 1 service and middleware; real endpoints and response mapping in Phase 3                           |
| React Hook Form + Zod                                           | Phases 1-2; username login and full registration validation, public environment schema                   |
| Expo SecureStore                                                | Phase 2 complete; atomic native token pairs, validation, refresh, logout and failure recovery            |
| AsyncStorage                                                    | Phase 1 appearance persistence; favourite restoration in Phase 4                                         |
| Smart Search twist                                              | Phase 1 type contract and disabled labelled UI; implementation and tests in Phase 3                      |
| Persistent dark mode bonus                                      | Implemented in Phase 1; light/dark/system; restore gate and retry handling; native validation in Phase 5 |
| Premium visual design                                           | Phase 1 palettes, type/spacing/radius/elevation tokens, Feather icons, hierarchy and reusable components |
| AppButton, AppTextInput, ScreenContainer, AppHeader, IconButton | Phases 1-2; typed theme-aware controls, password reveal and visible keyboard focus                       |
| LoadingState, ErrorState + retry, EmptyState, SkeletonCard      | Phase 1 reusable primitives; live data use in Phase 3                                                    |
| FilterChip, FavouriteButton, TeamCard                           | Phase 1 typed components; real discovery/favourite wiring in Phases 3–4                                  |
| Accessibility, disabled/loading, safe areas, 48 dp targets      | Phase 1 primitives; full screen reader/device audit in Phase 5                                           |
| Jest, ESLint, useful scripts, environment, Git ignore           | Phase 1                                                                                                  |
| README + AI_USAGE + five-phase plan                             | Phase 1 foundations, maintained across subsequent phases                                                 |
| Feature-based commits without history rewriting                 | Phase 1 and all future changes                                                                           |

## Architectural boundaries

- Keep API response types/mappers in their feature; do not couple screen components to provider-specific response shapes.
- Auth credentials use SecureStore on supported native platforms; never fall back to AsyncStorage for tokens. Browser preview uses memory-only credentials, with no cookie opt-in or persistent browser storage. Reloading requires sign-in again.
- The Phase 1 guest access mode has been removed. Authenticated navigation requires a successful /auth/me check. Only allowlisted profile fields enter Redux; credentials stay in service closures and SecureStore.
- Details routes accept `{ teamId: string }`. Fetch and cache team data by ID in Phase 3.
- Appearance is loaded before navigation to avoid rendering the wrong theme after restoration; writes are serialized to preserve the last selection.
- The favourites reducer is a state contract only in Phase 1. Do not claim persistence or allow unsupported saving until Phase 4.
- Avoid creating empty directories, speculative API URLs, fabricated team records or unnecessary infrastructure.

## Decisions still needed in future phases

1. Confirm the official assignment accepts DummyJSON simulated registration; permanent account creation requires a different backend and is outside Phase 2.
2. Sports API, required fields, licensing/attribution, rate limits and credential handling.
3. Final Smart Search acceptance criteria from the official rubric.
4. Available Android/iOS devices for submission evidence.

## Phase 2 implementation - 10 December 2026

- Inspected live login, authenticated user, refresh and simulated user-add responses before defining Zod response schemas. Implemented a dedicated API adapter with 15-second request timeouts and sanitized validation, credential, network and server errors.
- Added React Hook Form/Zod username login, password reveal, public demo fill, six-field registration, disabled/loading submissions and duplicate guards. Registration returns to Login with an explicit simulation explanation and demo instructions.
- Verified public demonstration credentials: **emilys / emilyspass**. These are public DummyJSON fixtures, not private project credentials. No real tokens are committed or logged.
- Native sessions store access/refresh tokens together in an atomic SecureStore entry with device-only unlocked accessibility. Startup validates /auth/me; explicit expiry attempts /auth/refresh and validates again. Invalid refresh sessions are removed. Network/server/response failures preserve credentials and show retry; initial navigation stays gated.
- Revalidate on foreground and every 60 seconds while active. Previously validated users retain their UI during temporary service failures and receive a retry notice. Serialized session operations and state guards prevent late refreshes from restoring a logged-out account.
- Logout removes current and legacy credential keys, clears account-specific in-memory favourites and query cache, and unmounts protected navigation. Failed secure deletion blocks navigation until retry succeeds.
- Profile shows initials, full name, username, email, account source and session protection; handles missing optional fields; preserves functioning light/dark/system preferences and adds logout confirmation.
- API, validation, encrypted-storage mocks, state/service lifecycle, concurrency and navigation tests are recorded in VERIFICATION.md. No new dependencies or native directories were added.

### DummyJSON limitation

POST /users/add is a simulation: it returns a user-like response but does not persist the account. That username/password cannot subsequently authenticate. Use an existing public DummyJSON user for sign-in. Logout clears the local session; DummyJSON provides no server token-revocation endpoint. Do not use this public mock backend for production accounts or sensitive registration data.

### Next-phase boundaries

Sports APIs and Smart Search remain Phase 3; favourite persistence/ownership remain Phase 4. Future protected API integrations should extend the session service rather than place credentials in RTK Query arguments or Redux actions. Real Android/iOS SecureStore, restart, back-button, keyboard, small-screen and screen-reader checks remain part of device QA.
