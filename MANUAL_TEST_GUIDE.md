# ArenaX manual test guide

Use this guide to complete the device evidence record and remaining checks before submission. **Android Expo Go results below are student-reported and were not independently repeated by the auditor.** Historical desktop-browser captures and independent automated evidence are in `VERIFICATION.md`.

## Student-performed force-stop persistence test - 12 December 2026

The student signed into ArenaX on the physical Samsung Galaxy A12 (Android 12, Expo Go 58.0.5, project SDK 58), saved favourite teams and enabled dark mode. They opened **Android Settings > Apps > Expo Go > Force stop**, confirmed, reopened Expo Go and launched ArenaX again.

| Test                                    | Result | Attribution                   |
| --------------------------------------- | ------ | ----------------------------- |
| Authentication session after force stop | Passed | Student-performed native test |
| Favourite teams after force stop        | Passed | Student-performed native test |
| Dark mode after force stop              | Passed | Student-performed native test |

These results were supplied by the student and were not independently repeated by an AI agent. They demonstrate the observed restoration on this configuration, not every SecureStore security property, iOS behaviour, screen-reader/accessibility support or all device configurations. Still screenshots alone do not prove persistence or security.

## Confirmed device configuration

Student-performed native testing on 12 December 2026 used a physical Samsung Galaxy A12, Android 12, Expo Go 58.0.5 and project Expo SDK 58. The student supplied 14 actual native application captures. AI verification covers repository inspection and automated checks; it did not independently repeat these phone tests.

## Preparation

1. Install with `npm ci`; start Metro with `npm start` and open the SDK 58 compatible Expo Go project. Keep phone and computer on a reachable network. A preview APK can be built later from `eas.json` after approving the cloud upload and configuring the student's Expo project.
2. Use only public demo data. Primary account: **emilys / emilyspass**. Second account: **michaelw / michaelwpass**. Both logins were verified on 10 December 2026.
3. Record model, OS, app/runtime version, date, connection and result in the matrix below. Wait for loading to finish before deciding a test failed. A sports 429 error needs at least a minute before retry.
4. A native restart means fully closing/force-stopping the app/Expo Go, then reopening the same project. Fast Refresh and navigating away are not equivalent. Do not uninstall or clear app data during a persistence test.
5. On web, reload intentionally ends authentication. Sign in again to check favourites; the appearance preference should already be restored on Login.

## Core flows A-H

| Flow                                | Steps                                                                                                                                                                                 | Expected result                                                                                                                                                                                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A: Login, save, collection, Details | Fill public demo credentials and Sign In. In Premier League, tap Arsenal's heart. Open Favourites. Tap its card.                                                                      | Home greets Emily. Heart changes without navigating. Collection shows the summary and count. Card opens independently loaded Details with the same selected heart.                                                                                     |
| B: Details synchronization          | On Details, remove the favourite, then add it again. Go back to Home and open Favourites. Remove it from the saved card.                                                              | All three screens agree immediately. Removing a favourite does not accidentally open Details or duplicate the entry.                                                                                                                                   |
| C: Full restart                     | Add one team. Open Favourites and wait until it says saved on this device. Fully terminate and reopen the app, keeping internet available for session validation.                     | Native session validates before tabs appear; the saved team/count remains. On web, sign in again after reload and verify the collection.                                                                                                               |
| D: Debounce                         | Select Premier League and clear search. Type `A`, `AR`, `ARS` rapidly without pausing. Then stop. Try `  ArS  ` and `england`.                                                        | Text updates immediately. Results settle after approximately 400 ms from the last edit. Arsenal matches case-insensitively, and country matching works. No per-character network request is required. Exact timing is tested with fake timers in Jest. |
| E: No matches and clear             | Enter `zzzz_no_team`, pause, then use Clear Search.                                                                                                                                   | A search icon, No teams found, useful guidance and Clear Search appear. Clear resets the field immediately and results after the documented 400 ms delay. It does not display an API-failure message.                                                  |
| F: League chips                     | Keep `hawks` as the query and select NBA. Switch back to Premier League, then NBA again. Swipe the chip row to reach all choices.                                                     | Only one chip is selected. NBA shows matching basketball data; Premier League has no matching available team. Query text remains. No soccer card appears under an NBA label. Cached switching is smooth.                                               |
| G: Dark-mode persistence            | Profile -> Dark. Visit Home, search/no-results, Details, Favourites and Login through confirmed logout. Fully restart. Also test Light and System.                                    | Colours, shared controls, navigation and status bar remain readable. Dark is restored before navigation is shown. With System selected, changing the device appearance changes the app. Theme is device-wide.                                          |
| H: Account isolation                | Record the second account's current collection as a baseline. Log in as emilys and save a team absent from that baseline. Log out, then log in as michaelw. Finally return to emilys. | The second account sees its own baseline, not the first account's new team. Returning to emilys restores her collection. Logout removes only in-memory state and secure credentials.                                                                   |

## Authentication and navigation checks

- Submit empty Login: username/password validation appears and no request is sent. Toggle Show/Hide password. Enter an incorrect password: a clear error appears and the button becomes usable again.
- Tap Sign In repeatedly during a pending request: one operation runs, fields/buttons show their submitting state and no extra session is created.
- Register with missing names/username, invalid email, short password and mismatched confirmation. Correct each field using synthetic demo data. Successful submission returns to Login explaining that the account was simulated; use an existing demo account afterward.
- Disable connectivity during Login: the request eventually reports a connection/timeout error and permits retry. Restore connectivity and retry.
- Restart a native app with stored credentials but no internet: a session retry screen should appear; credentials must not be deleted merely because the network failed. Restore internet and retry. The authenticated UI must not appear before validation completes.
- After successful Login, use Android hardware Back: Login must not reappear. After confirmed logout, Back must not expose Home, Details or the previous account's collection.
- Cancel logout once, then confirm it. Cancellation keeps the session; confirmation removes the protected navigation flow. Logout with a device storage failure has a recovery gate, covered by mocks; do not induce destructive OS failures just to test this.

## Data, errors and offline behaviour

- Browse all five verified chips: Premier League, NBA, NFL, NHL and IPL. Expect up to ten free API results, not full league rosters. Pull to refresh and confirm existing content is retained appropriately.
- Open a team not previously viewed. The badge, name, available facts, overview and valid official website action should load by ID. Capacity is fetched separately from the venue if available. Expand a long overview and collapse it again.
- Open an official website and return to the app. Only HTTP(S) links are allowed; invalid schemes, missing teams and malformed IDs are covered by automated cases because the normal UI only passes valid IDs.
- While already authenticated and favourites hydrated, disable connectivity and open Favourites. Stored names/league/country/count should remain visible; uncached images may show fallback icons. Details can show a retry error if it needs a new request. A fresh offline startup still requires authenticated-session recovery; it does not bypass authentication.
- Test a Home refresh without connectivity. A retry notice should appear while cached teams remain. Restore internet and retry. Loading indicators must stop after failure.
- Missing artwork should show a stable themed fallback rather than a broken image. Optional facts should disappear instead of showing `undefined`, `null` or invented values. Provider facts can be outdated; the app attributes them.
- Storage failure/corruption cases are exercised by Jest. If intentionally testing corruption on a disposable browser test profile, keep a backup of that test value. Verify retry first, and choose Reset saved collection only after reading its confirmation. Never edit authentication tokens for a screenshot.

## Accessibility and small screens

Test a narrow phone in portrait, then landscape and larger text settings. Scroll every form; ensure the keyboard does not hide submit or clear controls. Long names, country/league labels, error messages and descriptions must wrap without overlapping the heart. Check safe areas and bottom tabs.

With TalkBack/VoiceOver, verify input labels, password reveal, selected league, favourite save/remove labels, retry and Back. Every action must have at least a 48 dp target. Check visible focus/pressed states with a keyboard where available. Review both themes on real displays; desktop captures alone cannot validate native contrast, keyboard or screen-reader behaviour.

## Supplied phone screenshots

All 14 actual native PNGs from Samsung Galaxy A12 / Android / Expo Go, captured 12 December 2026, are supplied. See the [complete inventory](docs/screenshots/README.md) for filenames and features. Confirmed configuration: Android 12, Expo Go 58.0.5, project Expo SDK 58; physical Android device.

| Required evidence | Supplied file                                                                          | Visible state                        |
| ----------------- | -------------------------------------------------------------------------------------- | ------------------------------------ |
| Login             | `docs/screenshots/login-native.png`                                                    | Sign-in controls and masked password |
| Home              | `docs/screenshots/home-native.png`, `docs/screenshots/home-teams-native.png`           | League selection and team cards      |
| Team Details      | `docs/screenshots/team-details-native.png`, `docs/screenshots/team-facts-native.png`   | Arsenal identity, artwork and facts  |
| Favourites        | `docs/screenshots/favourites-native.png`                                               | Saved summary and count              |
| Smart Search      | `docs/screenshots/smart-search-native.png`, `docs/screenshots/search-empty-native.png` | Filtered result and no-match state   |
| Dark-mode bonus   | `docs/screenshots/dark-mode-native.png`                                                | Dark selected in Profile             |

Registration, empty favourites and light appearance captures are also in the index. Screenshots do not alone demonstrate restart persistence; the actual Settings force-stop/reopen method and passing results are recorded above; flows C and G remain reusable test instructions. Keep any future screenshot passwords masked and use only public demo data.

## Test record - fill with actual results

| Date                                | Device/OS/runtime                                                                          | Flows exercised                                                                                                          | Result and defect/reference                                                                                                                                                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 12 December 2026 (student-reported) | Samsung Galaxy A12 / Android 12 / Expo Go 58.0.5 / project SDK 58; physical Android device | Login/registration, search, filters, Details refresh/back, session/favourites/theme persistence, Emily/Michael isolation | Student reports pass, including native back navigation and refresh; Settings > Apps > Expo Go > Force stop confirmed; session, favourites and dark mode restoration passed; 14 native captures supplied; accessibility checks still outstanding |
| Pending                             | iPhone/iOS simulator                                                                       | A-H, safe areas, VoiceOver                                                                                               | Not run in the development environment                                                                                                                                                                                                          |

After testing, add exact results to `VERIFICATION.md` and update `ASSIGNMENT_CHECKLIST.md`. Do not convert a status to Verified just because a guide exists.
