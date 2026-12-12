# ArenaX optional viva and implementation study notes

The student-supplied official requirements do not specify a separate viva. This guide is optional study material, not an additional compulsory deliverable.

These are implementation-based study notes, not a claim of student review. Open the referenced files, run the app and explain each answer in your own words. Use `DEMO_GUIDE.md` for the short walkthrough.

1. **What is React Native in this project?** It renders the ArenaX component tree using native UI on Android/iOS, with a web preview as well. Screens such as `HomeScreen.tsx` use `FlatList`, `View` and shared components rather than HTML pages.

2. **What does Expo provide?** Expo supplies the SDK/runtime, bundling and modules such as SecureStore and StatusBar. `app.json` configures native behaviour. We keep generated native directories absent and use supported Expo configuration instead of hand-editing native projects.

3. **Why TypeScript?** Strict types catch mismatched team IDs, missing fields and invalid navigation calls before runtime. See `tsconfig.json`, `sports/types/team.ts` and `app/navigation/types.ts`. Types alone do not validate network JSON, so the API boundary also checks data.

4. **What is a component?** A component is a reusable part of the UI. `TeamCard.tsx` receives a team and callbacks, while `AppButton.tsx` centralizes button appearance, loading and accessibility behaviour.

5. **What are props?** Props are inputs from a parent. A TeamCard receives `team`, `favourite`, `onOpen` and `onToggleFavourite`. It does not fetch its own team list or own the global saved collection.

6. **What is local state used for?** Home owns current search text and league; Details owns overview expansion and website-opening feedback. These states do not need to be shared with every screen, so `useState` is sufficient.

7. **What do hooks do here?** Hooks connect components to React behaviour. `useAppSelector` reads Redux, `useAppTheme` reads theme context, and `useDebounce` manages a delayed value with an effect and cleanup.

8. **Why useEffect in the debounce hook?** Its effect schedules a timer when the input or delay changes. Returning `clearTimeout` cancels the old timer and prevents a delayed update after the hook unmounts. See `shared/hooks/useDebounce.ts`.

9. **Why useMemo for search?** `HomeScreen.tsx` recalculates `filterTeams` only when the loaded dataset or debounced query changes. Updating the immediate input text does not need to rerun the filter for every keystroke.

10. **What is Redux Toolkit managing?** The app store combines auth, favourites, settings and the RTK Query reducer. Feature slices define predictable state transitions; typed hooks ensure components use the right state and dispatch types.

11. **Why do reducers look like they mutate state?** `createSlice` uses Immer drafts. Statements such as pushing a favourite describe a change while Redux still receives an immutable result. Side effects such as storage writes remain outside reducers.

12. **What is RTK Query?** `sportsApi.ts` defines typed queries, generated hooks, caching and request state. It prevents components from manually coordinating fetch, loading flags and duplicate requests for the same cached argument.

13. **Why separate server data from favourites?** RTK Query owns provider results and freshness. Favourites store only the user's stable IDs and safe summaries. A temporary sports API failure should not erase a saved collection or require duplicating all raw API data in a second reducer.

14. **How is real API JSON transformed?** `sportsTransforms.ts` checks the envelope and identity fields, removes invalid records, deduplicates IDs and maps current fields such as `strBadge` into the normalized Team model. Optional malformed facts are omitted instead of invented.

15. **What happens when TheSportsDB returns null or bad data?** A valid `teams: null` becomes an empty collection or a missing team. A malformed envelope becomes a normalized response error. The screens distinguish loading, empty results, missing teams and request failures.

16. **What are the free API limitations?** Verified league lists returned up to ten teams. The provider rate-limits requests and its documentation restricts name search even though another name worked in testing. Local Smart Search avoids depending on unrestricted remote name search. See README API limits.

17. **How do league chips work?** Each chip selects an actually verified league name. That name is the RTK Query argument. Only one is active, the search text stays intact and the current dataset is filtered after debounce. `currentData` prevents a previous league's teams being mislabelled.

18. **How does Details load independently?** Both native stacks pass only `{ teamId }`. `TeamDetailsScreen.tsx` uses `useGetTeamQuery` for that ID, even if Home has never loaded it. Venue capacity is a separate optional lookup using the returned venue ID.

19. **How is navigation protected?** `RootNavigator.tsx` gates startup and conditionally mounts Auth or Main. Login is removed after a validated sign-in. Logout removes the authenticated flow, so the old stack is not available through Back.

20. **How does authentication work?** `authApi.ts` calls DummyJSON's real login, user and refresh endpoints. `sessionService.ts` validates access using `/auth/me`, attempts refresh after explicit authorization rejection and keeps credentials during temporary service/network failures.

21. **Why are tokens not in Redux?** Redux state/actions and debugging tools should not retain credentials. `authThunks.ts` keeps inputs in a closure; only non-sensitive user/status/errors are dispatched. The API allowlist also removes the password and unnecessary fields returned by DummyJSON.

22. **Why SecureStore instead of AsyncStorage for tokens?** Native SecureStore uses encrypted device credential storage. `secureSession.ts` writes the token pair atomically and clears current/legacy keys on logout. AsyncStorage is used only for non-sensitive favourites and appearance. Browser tokens are memory-only.

23. **Does registration create a working account?** No. DummyJSON `/users/add` is simulated. Register validates and submits the form, then returns to Login with that limitation and public-demo instructions. Claiming that the new credentials can sign in would be incorrect.

24. **How are favourites synchronized?** Home, Details and Favourites read the same slice. Their buttons dispatch add/remove/toggle operations using stable IDs and summary data. All screens therefore receive the updated selection without separate local favourite arrays.

25. **How is persistence safe during startup?** The favourites listener restores the signed-in owner's key first. Mutations remain disabled until `status` is ready, and only meaningful mutation actions trigger writes. The initial empty array cannot overwrite the saved collection.

26. **How are user isolation and storage races handled?** Keys include the user ID. Per-account queues serialize writes and reads, while owner/hydration IDs reject late results from old sessions. Logout clears memory without deleting that account's saved summaries. See favourites storage, thunks and listeners.

27. **What happens when storage is corrupt or a write fails?** Corrupt data is preserved and the UI offers retry plus an explicit confirmed reset. A failed write keeps current visible changes and offers saving again. The app does not silently pretend data was saved.

28. **What exactly is Smart Search, and how is it different from throttling?** This debounce waits until typing pauses for 400 ms; another edit restarts the wait. Throttling would allow work at periodic intervals while typing continues. Our local filter handles partial, normalized, case-insensitive team/country/league matches without per-character API requests.

29. **How does persistent dark mode work?** `useAppearance` updates the theme selection and saves it through `preferences.ts`. ThemeProvider resolves System using the device colour scheme. Bootstrap loads the saved preference before navigation. Shared tokens recolour screens, states, controls and navigation consistently.

30. **What evidence do the tests provide, and what remains unverified?** The 12 December audit passed 138 Jest tests across 13 suites, TypeScript, ESLint, formatting and current web/Android exports. Expo Doctor passes 20/20 after the Expo patch update to `58.1.3`. Fixtures and mocks cover API mapping, failure paths, debounce timing, persistence/isolation and navigation. Historical browser testing is recorded; 14 current native PNGs are supplied. Android Expo Go testing is student-reported, on a Samsung Galaxy A12 on 12 December 2026, with Android 12 and Expo Go 58.0.5 confirmed by the student; Settings force-stop restoration of session, favourites and dark mode passed in student-performed testing; it was not independently repeated by the auditor. Hardware Back passes are student-reported; keyboard, screen readers, iOS and detailed phone-layout checks remain unverified. Tests do not award university marks or replace student understanding.

## Suggested live explanation exercise

Trace one tap from `HomeScreen` -> `toggleFavourite` -> listener -> `saveCurrentFavourites` -> `favouritesStorage.write`. Then trace a restart in the reverse direction through authentication and `loadFavourites`. Explain why an old request cannot put another account's team into the current collection. Finally point to the 399/400 ms assertions in `search.test.tsx`.
