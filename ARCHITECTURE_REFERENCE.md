# Key decisions: technical reference for student review

This source-based reference covers the four README decisions. The student has supplied personal wording for decisions 1-3; decision 4 remains a draft awaiting student wording. This reference is technical review material, not the student's personal explanation or a completion of the remaining own-words requirement.

## 1. Redux Toolkit and RTK Query

Implementation: [store](src/app/store/index.ts), [sports API](src/features/sports/api/sportsApi.ts), [favourites slice](src/features/favourites/store/favouritesSlice.ts), [listeners](src/features/favourites/store/favouritesListeners.ts).

The store combines auth, favourites and settings reducers with the sports API reducer and middleware. RTK Query owns normalized remote data, request state and cache entries by query argument; favourites remain separate application state. League results have a 300-second unused-cache lifetime, team/venue details 600 seconds, and mount/argument refetch uses a 120-second age threshold. These are cache policies, not guaranteed offline freshness.

This keeps shared favourite/appearance state synchronized while reusing server responses and request/error handling. Example: Home and Favourites can show Arsenal's selected state, while Details queries Arsenal independently by ID rather than depending on a Home list entry.

## 2. Feature-based architecture

Implementation: [auth adapter](src/features/auth/api/authApi.ts), [sports transforms](src/features/sports/api/sportsTransforms.ts), [Details screen](src/features/sports/screens/TeamDetailsScreen.tsx), [navigation types](src/app/navigation/types.ts), [shared theme](src/shared/theme/tokens.ts).

Auth, sports, favourites, search and settings own their related code. Application providers/navigation/store live under `src/app/`; reusable components, storage and theme live under `src/shared/`. Provider schemas and normalization remain separate from screens.

This limits the places affected by provider changes and supports reuse. Example: venue response fields are normalized in the sports API layer; Details renders the optional capacity from a separate venue query. Screens do not need to parse raw provider envelopes. `src/app/` is infrastructure, with React Navigation native stacks/bottom tabs rather than Expo Router routes.

## 3. Debounced local Smart Search (400 ms)

Implementation: [debounce hook](src/shared/hooks/useDebounce.ts), [Home](src/features/sports/screens/HomeScreen.tsx), [filter](src/features/search/utils/filterTeams.ts), [timing tests](__tests__/search.test.tsx).

Home stores immediate input and passes it to `useDebounce(query, 400)`. The effect replaces its timeout on value/delay changes and clears it during cleanup. A memoized filter uses the delayed value and current league teams. Normalization trims, collapses whitespace and lowercases name/country/league text for partial matching. League chips change the league query argument and preserve search text.

This keeps typing responsive and avoids per-character sports requests. Example: the supplied `guja` search within IPL shows Gujarat Titans, one of ten available teams. Search covers the loaded league dataset; it does not promise complete remote search. Fake-timer tests establish timing independently of still screenshots.

## 4. Separate SecureStore and AsyncStorage responsibilities

Implementation: [secure session adapter](src/shared/storage/secureSession.ts), [session service](src/features/auth/services/sessionService.ts), [favourites storage](src/features/favourites/storage/favouritesStorage.ts), [preferences](src/shared/storage/preferences.ts), [bootstrap](src/app/providers/AppProviders.tsx).

Native access/refresh tokens are validated and written together under `arenax.session.v2` through SecureStore, with no AsyncStorage fallback. Browser sessions are memory-only through the session-service platform adapter. Non-sensitive versioned team summaries use AsyncStorage keys `@arenax/favourites/v1/{userId}`; the theme uses `@arenax/theme/v1`. Favourites serialize reads/writes per owner; theme writes are serialized. Restoration gates prevent initial state from overwriting stored data.

This separates credentials from reusable non-sensitive state and supports account-scoped collections. Example: Emily's Arsenal summary is stored under her provider ID; switching to Michael restores his own collection. Dark is device-wide. The student confirms session/favourites/dark restoration after Android Settings force-stopped Expo Go on the documented Galaxy A12; this is observed behaviour on one configuration, not proof of all storage security properties or iOS behaviour.

## Required student work

Supply decision 4 in your own words after reviewing the linked source; decisions 1-3 have already been supplied by the student. Describe what you understand and an actual ArenaX example; do not claim independent design/coding work that was AI-assisted. The personal correction explanation and any direct human code edit required by the official brief remain separate pending items in AI_USAGE.md.
