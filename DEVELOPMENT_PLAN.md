# ArenaX implementation plan

## Assignment context

University of Moratuwa · IN3210 — Mobile Applications Development  
Assignment 2 — Build Your Own Discovery App · Index 234214X  
ArenaX — Discover Your Game · Sports · Smart Search · Persistent dark mode

This plan is based on the request supplied for this project. No separate university marking rubric was supplied; check the official rubric before final submission. Only Phase 1 is in scope for this delivery.

## Five implementation phases

| Phase                                    | Scope                                                                                                                                                                                                                              | Completion criteria                                                                                                                                                                                                                                                         |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Foundation — current delivery**     | Expo/TypeScript, feature architecture, typed navigation, Redux/RTK Query, reusable design system, account form foundations, persistence adapters, light/dark/system preference, tooling and documentation                          | Installable lockfile; Home/Favourites/Profile guest shell; ID-only details routes from both stacks; theme restores; clearly labelled unfinished services; type checking, lint and initial tests pass; bundling/startup checked where available; separate meaningful commits |
| **2. Authentication**                    | Select the assignment-compatible authentication provider; implement registration/login API adapter and schema-validated responses; secure native session, refresh, expiry, logout and account profile                              | Real account lifecycle; secure token storage; no credential logging; root navigator reflects validated session; actionable validation/network errors; no guest impersonation; auth integration tests                                                                        |
| **3. Sports discovery and Smart Search** | Choose and document a real sports API, access limits and response schema; RTK Query endpoints; team list/details; league browsing; Smart Search with normalized queries, debouncing, sport/league filters and useful empty results | Real API-backed data; ID-based details fetch; caching, loading/skeleton/error/retry states; documented Smart Search behaviour; response validation; provider attribution and network/recovery tests                                                                         |
| **4. Favourites and resilience**         | Save/remove team IDs; AsyncStorage persistence and restoration; resolve saved teams via the API; invalid/deleted team handling; finish settings and empty/retry paths                                                              | Favourites survive restarts and navigate to details; deduplication and clear migration policy; expected account/guest ownership; sensible offline behaviour; storage failures recover; final dark-mode audit                                                                |
| **5. Quality and submission**            | Test Android/iOS where available; accessibility and dynamic text review; keyboard, safe-area and small-screen checks; release configuration; launcher branding; screenshots/demo; final README and AI usage disclosure             | Recorded device matrix, passing checks, working demo, rubric cross-check, no secrets/generated artefacts in Git, reproducible installation and documented limitations                                                                                                       |

## Requirement tracking

| Supplied requirement                                            | Foundation delivery / follow-up                                                                          |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| React Native + Expo + strict TypeScript                         | Phase 1; SDK-compatible native installation and committed npm lockfile                                   |
| Native Stack and Bottom Tab React Navigation                    | Phase 1; Auth and application root, Login/Register, Home/Favourites/Profile, both details routes         |
| Redux Toolkit + typed hooks                                     | Phase 1; store factory, guest state, appearance and favourites contracts                                 |
| RTK Query                                                       | Phase 1 service and middleware; real endpoints and response mapping in Phase 3                           |
| React Hook Form + Zod                                           | Phase 1 form validation and public environment schema; real auth in Phase 2                              |
| Expo SecureStore                                                | Phase 1 native session adapter; validated session lifecycle in Phase 2                                   |
| AsyncStorage                                                    | Phase 1 appearance persistence; favourite restoration in Phase 4                                         |
| Smart Search twist                                              | Phase 1 type contract and disabled labelled UI; implementation and tests in Phase 3                      |
| Persistent dark mode bonus                                      | Implemented in Phase 1; light/dark/system; restore gate and retry handling; native validation in Phase 5 |
| Premium visual design                                           | Phase 1 palettes, type/spacing/radius/elevation tokens, Feather icons, hierarchy and reusable components |
| AppButton, AppTextInput, ScreenContainer, AppHeader, IconButton | Phase 1; typed, theme-aware, accessible controls                                                         |
| LoadingState, ErrorState + retry, EmptyState, SkeletonCard      | Phase 1 reusable primitives; live data use in Phase 3                                                    |
| FilterChip, FavouriteButton, TeamCard                           | Phase 1 typed components; real discovery/favourite wiring in Phases 3–4                                  |
| Accessibility, disabled/loading, safe areas, 48 dp targets      | Phase 1 primitives; full screen reader/device audit in Phase 5                                           |
| Jest, ESLint, useful scripts, environment, Git ignore           | Phase 1                                                                                                  |
| README + AI_USAGE + five-phase plan                             | Phase 1 foundations, maintained across subsequent phases                                                 |
| Feature-based commits without history rewriting                 | Phase 1 and all future changes                                                                           |

## Architectural boundaries

- Keep API response types/mappers in their feature; do not couple screen components to provider-specific response shapes.
- Auth credentials use SecureStore on supported native platforms; never fall back to AsyncStorage for tokens. Web authentication needs a separately chosen secure strategy.
- The Phase 1 `guest` access mode is explicit and temporary. Do not interpret it as authentication or store submitted passwords.
- Details routes accept `{ teamId: string }`. Fetch and cache team data by ID in Phase 3.
- Appearance is loaded before navigation to avoid rendering the wrong theme after restoration; writes are serialized to preserve the last selection.
- The favourites reducer is a state contract only in Phase 1. Do not claim persistence or allow unsupported saving until Phase 4.
- Avoid creating empty directories, speculative API URLs, fabricated team records or unnecessary infrastructure.

## Decisions still needed in future phases

1. Authentication provider and assignment account requirements.
2. Sports API, required fields, licensing/attribution, rate limits and credential handling.
3. Final Smart Search acceptance criteria from the official rubric.
4. Available Android/iOS devices for submission evidence.
