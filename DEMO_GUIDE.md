# ArenaX three-minute demo guide

This is a preparation plan and draft narration, not a recorded video. Student: **234214X**. Review the code, practise the actions and rewrite the narration naturally in your own words. Keep the final recording **at or below 3:00**.

The student-supplied official requirements limit the narrated video to no more than three minutes. Follow the assignment's filename, format and upload rules; the PDF file itself was not independently inspected here. As of 12 December 2026, 138 tests in 13 suites pass and Expo Doctor passes 20/20. Android QA (Samsung Galaxy A12) is student-reported; Android 12 and Expo Go 58.0.5 are confirmed; 14 native UI captures are supplied.

## Before recording

- Run `npm run check`. Open a real phone/emulator if available; record its model/OS separately. Browser recordings must be identified as browser preview and need sign-in again after reload.
- Use emilys / emilyspass and synthetic data only. Start with the test team absent from that account's favourites so adding it is visible. Keep passwords masked and hide notifications/private desktop content.
- Check that TheSportsDB is responding. Do not repeatedly run the probe immediately before filming; the shared free key can rate-limit requests.
- Pre-open the actual source files listed below in editor tabs. Use readable zoom and highlight short relevant sections. Do not spend the two-minute walkthrough searching folders or typing commands.
- Rehearse the restart. On native, fully close and reopen the same app/project without clearing data. Wait for the collection's saved indicator before restarting. If restart takes longer, reduce narration rather than cutting a test result into a misleading sequence.

## Part 1: application demonstration, 0:00-1:00

| Time      | Action and evidence                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00-0:08 | Show ArenaX Login, fill public demo credentials and sign in. Briefly identify Sports, index 234214X and Smart Search.                                                           |
| 0:08-0:20 | Scroll to real Premier League teams. Open Arsenal Details; show the live name/artwork and save it.                                                                              |
| 0:20-0:28 | Open Favourites; show the saved summary/count and wait until the save finishes.                                                                                                 |
| 0:28-0:40 | Fully close/reopen the native app, then show the saved collection again. On web, announce that reload ends the memory session and sign in again before checking the collection. |
| 0:40-0:54 | Return Home. Search `ars`, pause for the result, then select NBA with the same query. Show No teams found and Clear Search; clearing displays the NBA dataset.                  |
| 0:54-1:00 | If time permits, Profile -> Dark. Otherwise show the existing dark screenshot briefly during the walkthrough and keep live actions within budget.                               |

Draft narration during the actions:

> This is ArenaX, the sports app for index 234214X. I sign in with the public demo account. These real teams come from TheSportsDB. I open Details by team ID and save a favourite. After restarting and restoring my session, the saved collection remains. Smart Search waits for a pause and filters the available league teams. Changing to NBA keeps my query and shows the no-results action. Clearing it displays basketball teams. Dark mode is the selected bonus.

Use the app's actual result; if an API fails, explain and retry rather than pretending a saved screenshot is a live response.

## Part 2: technical walkthrough, 1:00-2:55

| Time      | Actual files/functions to show                                                                                                                                                                                                                                                                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1:00-1:15 | [RootNavigator.tsx](src/app/navigation/RootNavigator.tsx), [types.ts](src/app/navigation/types.ts): conditional Auth/Main navigation and ID-only Details route.                                                                                                                                                                                                                    |
| 1:15-1:35 | [authApi.ts](src/features/auth/api/authApi.ts), [sessionService.ts](src/features/auth/services/sessionService.ts), [secureSession.ts](src/shared/storage/secureSession.ts): real endpoints, user allowlist, validation/refresh and encrypted token pair.                                                                                                                           |
| 1:35-1:55 | [index.ts](src/app/store/index.ts), [sportsApi.ts](src/features/sports/api/sportsApi.ts), [sportsTransforms.ts](src/features/sports/api/sportsTransforms.ts): typed Redux, RTK Query caching and normalized provider data.                                                                                                                                                         |
| 1:55-2:15 | [favouritesSlice.ts](src/features/favourites/store/favouritesSlice.ts), [favouritesListeners.ts](src/features/favourites/store/favouritesListeners.ts), [favouritesThunks.ts](src/features/favourites/store/favouritesThunks.ts), [favouritesStorage.ts](src/features/favourites/storage/favouritesStorage.ts): synchronized state, per-user keys, hydration gate and write queue. |
| 2:15-2:35 | [useDebounce.ts](src/shared/hooks/useDebounce.ts), [filterTeams.ts](src/features/search/utils/filterTeams.ts), [HomeScreen.tsx](src/features/sports/screens/HomeScreen.tsx): 400 ms timer, cleanup, memoized local filtering and functional chips.                                                                                                                                 |
| 2:35-2:45 | [useAppearance.ts](src/features/settings/hooks/useAppearance.ts), [preferences.ts](src/shared/storage/preferences.ts), [ThemeProvider.tsx](src/shared/theme/ThemeProvider.tsx): immediate theme state, AsyncStorage persistence and System default.                                                                                                                                |
| 2:45-2:55 | [search.test.tsx](__tests__/search.test.tsx), [favourites.test.ts](__tests__/favourites.test.ts), [navigation.test.tsx](__tests__/navigation.test.tsx) and actual check output: timing, persistence, isolation and complete UI flow tests.                                                                                                                                         |
| 2:55-3:00 | State the real remaining limitation and finish. Leave five seconds of timing margin.                                                                                                                                                                                                                                                                                               |

Draft technical narration, approximately two minutes with code highlights:

> The root navigator shows authentication or the main tabs after session validation. Details receives only a team ID.
>
> The authentication adapter calls DummyJSON and allowlists profile fields before Redux. The session service checks the current user and refreshes rejected access tokens. Native tokens live in SecureStore; temporary network failures preserve them. Browser tokens are memory-only.
>
> Redux Toolkit manages shared state. RTK Query separately caches normalized sports data by league and team ID. Current-argument data prevents old teams appearing under a new league.
>
> Favourites store a safe summary in AsyncStorage under the user ID. A listener restores it on sign-in. Changes wait for hydration. Serialized writes and hydration IDs prevent overwrites and results crossing accounts. Logout clears memory but retains saved collections.
>
> The input changes immediately, but the debounce hook resets a 400 millisecond timer. Only the delayed value reaches the memoized local filter. Normalization matches partial team, country and league without per-character requests. Cleanup cancels the pending timer.
>
> Appearance uses shared tokens and a saved AsyncStorage preference, with the device theme as the default. Bootstrap restores the preference before navigation.
>
> Jest covers authentication, API errors, persistence races, isolation and search timing. The audit run passed 138 tests across 13 suites. Android testing is student-reported; the student has confirmed Settings force-stop restoration of session, favourites and dark mode on Galaxy A12 / Android 12 / Expo Go 58.0.5; the three student-reviewed decisions and confirmed correction account are documented; the video remains pending.

## Recording check

Watch the whole recording once. Confirm the duration, readable code, real restart evidence, visible search delay, working chip, no-results state and clear narration. Do not claim native behaviour if the demonstration used only a browser. Save the actual video using the assignment's required name/format and submit it yourself after reviewing the official brief. No recording or upload has been performed by Codex.
