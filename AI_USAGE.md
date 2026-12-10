# AI usage disclosure - ArenaX

Project: University of Moratuwa, IN3210 Mobile Applications Development, Assignment 2. Student index **234214X**. Domain: Sports. Twist: Smart Search. Bonus: persistent dark mode.

## Tool and assistance record

**OpenAI Codex** assisted with the implementation in the shared local workspace. No other AI coding or image-generation tool is known to have been used in this session. The student supplied the identity, assignment selections, design direction and successive phase requirements. This document does not assert university approval of AI use; the student must follow the actual course declaration requirements.

| Phase | Assistance actually provided                                                                                                                                                                                                                                                                                   |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Inspected the initial workspace and created the Expo/TypeScript foundation, feature structure, theme/components, native stack/tab navigation, typed Redux/RTK Query setup, validation/storage foundations, tests and documentation. Expo's starter supplied the initial launcher assets.                       |
| 2     | Inspected DummyJSON response structures, implemented the real auth adapter and safe user allowlist, username login and simulated registration, SecureStore sessions, restoration/refresh/error handling, protected navigation, Profile and confirmed logout. Added API/session/form/storage/navigation tests.  |
| 3     | Investigated live free TheSportsDB endpoints and league limits, mapped actual fields into Team/League/Venue models, added RTK Query caching/error handling, FlatList Home, image fallbacks and independent Details/venue requests. Added API/normalization/state tests and a live probe script.                |
| 4     | Implemented account-specific summary persistence, hydration/write guards and recovery, synchronized favourite screens, the typed 400 ms debounce hook and memoized local search, functional league chips and persistent appearance with a System default. Added isolation/race/timing and complete-flow tests. |
| 5     | Reviewed source and UI states, corrected cached-refresh and collection safety issues, completed regression coverage, ran dependency and bundle checks, captured actual desktop Chrome UI, prepared the checklist/manual guide/README and optional APK profile, and drafted demo/viva preparation material.     |

No subagents were used. No repository publication, release upload or cloud build was performed. No student video or human code correction was fabricated.

## Verification actually performed

- Read the Expo SDK 58 documentation and relevant official React Native, React Navigation and Redux documentation before implementation.
- Called real DummyJSON login, authenticated-user, refresh and simulated user-add endpoints. Verified public accounts emilys / emilyspass and michaelw / michaelwpass. Raw live tokens and returned passwords were not printed or saved. The documented passwords are intentionally public demonstration fixtures.
- The DummyJSON `/auth/me` response includes unnecessary test fields including a password and bank information. Generated code uses an explicit allowlist before putting profile data in Redux. Credentials remain outside Redux/query caches and AsyncStorage.
- Called real TheSportsDB free league, team search/lookup, league-list and venue endpoints. Inspected actual current image and capacity field names. Recorded rate-limit responses, capped data and a discrepancy between documented search restrictions and observed Chelsea availability. No mock team records were used in production code.
- Ran strict TypeScript, ESLint, Jest, formatting, Expo Doctor and SDK compatibility checks, plus web and Android Hermes exports. The final verified code run contains 108 passing tests in 11 suites; exact evidence is in `VERIFICATION.md`.
- Used native Chrome UI automation because the browser-access host was unavailable. Captured genuine browser screenshots, observed real discovery/Details/favourites/search/league switching and dark mode, and observed restored dark appearance and collection after reload/sign-in. A manual interaction occurred during the browser review; this was refreshed and observed rather than represented as an automated login action.

## Corrections made during AI-assisted implementation

Codex corrected its own generated work when checks or review exposed issues: submitting-state handling, response field assumptions, a pending animation-frame teardown in tests, explicit React test timing around delayed filtering, and background-refresh display when cached results exist. Persistent summaries are canonicalized and stripped to safe fields. These are **AI-assisted corrections**, not the student's genuine correction example.

## Remaining human review and limitations

There was no Android emulator tool or physical-device test in the environment. Mocked SecureStore/AsyncStorage tests do not prove actual Keychain/Keystore behaviour, process termination, screen readers, native keyboard/safe-area layout or hardware Back. Desktop images do not establish native responsiveness. TheSportsDB is a public capped/rate-limited source and can return inaccurate or missing facts. DummyJSON registration is simulated; browser authentication is memory-only. The native manual matrix, official rubric cross-check, video and final submission remain human tasks.

The student should understand and review `sessionService.ts`, the favourites listener/thunks/write queue, API normalization and the debounce effect rather than merely memorizing narration. README's key-decision explanations and the demo/viva guides are drafts requiring student review and rewriting.

## Genuine student correction example - Pending

No genuine human correction or explanation has been supplied. Do not describe an AI-generated fix as your own correction.

Review concrete areas such as: the source and meaning of provider founding-year/capacity fields; how an actual narrow-phone layout behaves; the wording of a real API/storage error; or the treatment of missing optional fields. If you find and change a real issue, record your actual reasoning and rerun the relevant checks. Do not invent a change just to fill this table.

| Date    | Actual file/behaviour reviewed | Student's genuine change | Why it was needed | Verification performed |
| ------- | ------------------------------ | ------------------------ | ----------------- | ---------------------- |
| Pending | Pending student review         | Not yet supplied         | Not yet supplied  | Not yet supplied       |

## Primary references consulted

- Expo SDK 58: https://docs.expo.dev/versions/v58.0.0/
- Expo documentation index/corrections: https://docs.expo.dev/llms.txt
- Expo SecureStore: https://docs.expo.dev/versions/v58.0.0/sdk/securestore/
- Expo APK configuration: https://docs.expo.dev/build-reference/apk/
- DummyJSON authentication and users: https://dummyjson.com/docs/auth and https://dummyjson.com/docs/users
- TheSportsDB free V1 documentation: https://www.thesportsdb.com/documentation
- React Native FlatList, Image and Linking: https://reactnative.dev/docs/0.88/flatlist, https://reactnative.dev/docs/0.88/image and https://reactnative.dev/docs/linking
- React Navigation authentication flow: https://reactnavigation.org/docs/auth-flow/
- RTK Query queries/customization: https://redux.js.org/toolkit/rtk-query/usage/queries and https://redux.js.org/toolkit/rtk-query/usage/customizing-queries
