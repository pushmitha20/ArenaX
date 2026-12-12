# AI usage disclosure - ArenaX

Project: University of Moratuwa, IN3210 Mobile Applications Development, Assignment 2. Student index **234214X**. Domain: Sports. Twist: Smart Search. Bonus: persistent dark mode.

## Tool and assistance record

The student confirms the following assistance across the project. The historical Codex phase record below is retained. Tool roles are attributed to the student where this audit cannot independently establish which product performed each historical action. The student supplied the identity, assignment selections, design direction and successive phase requirements. This document does not assert university approval of AI use; the student must follow the actual course declaration requirements.

| Tool           | Confirmed involvement                                                                                                                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ChatGPT        | Helped interpret assignment requirements, prepare development prompts, plan features, provide manual testing guidance, review screenshot evidence and prepare submission documentation guidance.                                                                                           |
| OpenAI Codex   | AI-assisted application implementation, API integration, debugging, automated tests and technical documentation in the phases recorded below. Also performed the screenshot/documentation commits `067f7be` through `905a4e9` and the current final documentation verification.            |
| Claude Code    | Final audit, repository-history/dependency review, documentation corrections and Expo dependency update from 58.1.2 to 58.1.3, as recorded in the historical audit.                                                                                                                        |
| GitHub Copilot | Student reports repository-change review, selective staging, separate logical commit organization, screenshot documentation updates and final verification. These are reported activities across the project; Git author identity alone cannot establish which AI tool performed a change. |

The screenshot commits `067f7be` through `905a4e9` and this documentation follow-up are recorded as Codex work, rather than independently attributed to Copilot. This does not negate the student's report of Copilot assistance elsewhere.

| Phase | Assistance actually provided                                                                                                                                                                                                                                                                                   |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Inspected the initial workspace and created the Expo/TypeScript foundation, feature structure, theme/components, native stack/tab navigation, typed Redux/RTK Query setup, validation/storage foundations, tests and documentation. Expo's starter supplied the initial launcher assets.                       |
| 2     | Inspected DummyJSON response structures, implemented the real auth adapter and safe user allowlist, username login and simulated registration, SecureStore sessions, restoration/refresh/error handling, protected navigation, Profile and confirmed logout. Added API/session/form/storage/navigation tests.  |
| 3     | Investigated live free TheSportsDB endpoints and league limits, mapped actual fields into Team/League/Venue models, added RTK Query caching/error handling, FlatList Home, image fallbacks and independent Details/venue requests. Added API/normalization/state tests and a live probe script.                |
| 4     | Implemented account-specific summary persistence, hydration/write guards and recovery, synchronized favourite screens, the typed 400 ms debounce hook and memoized local search, functional league chips and persistent appearance with a System default. Added isolation/race/timing and complete-flow tests. |
| 5     | Reviewed source and UI states, corrected cached-refresh and collection safety issues, completed regression coverage, ran dependency and bundle checks, captured actual desktop Chrome UI, prepared the checklist/manual guide/README and optional APK profile, and drafted demo/viva preparation material.     |

No subagents were used in the recorded Codex phases. The student published the repository; no AI agent is claimed to have independently published it. No cloud build or release upload is recorded, and no student video or direct human code modification is fabricated. GitHub metadata reviewed on 12 December 2026 confirms the repository is public; the remote main head at the start of this follow-up was `905a4e9`. No push was performed during this follow-up.

## Verification recorded during Phases 1-5

- Read the Expo SDK 58 documentation and relevant official React Native, React Navigation and Redux documentation before implementation.
- Called real DummyJSON login, authenticated-user, refresh and simulated user-add endpoints. Verified public accounts emilys / emilyspass and michaelw / michaelwpass. Raw live tokens and returned passwords were not printed or saved. The documented passwords are intentionally public demonstration fixtures.
- The DummyJSON `/auth/me` response includes unnecessary test fields including a password and bank information. Generated code uses an explicit allowlist before putting profile data in Redux. Credentials remain outside Redux/query caches and AsyncStorage.
- Called real TheSportsDB free league, team search/lookup, league-list and venue endpoints. Inspected actual current image and capacity field names. Recorded rate-limit responses, capped data and a discrepancy between documented search restrictions and observed Chelsea availability. No mock team records were used in production code.
- Ran strict TypeScript, ESLint, Jest, formatting, Expo Doctor and SDK compatibility checks, plus web and Android Hermes exports. The 10 December phase record contained 108 passing tests in 11 suites; the current audit results below supersede that count.
- Used native Chrome UI automation because the browser-access host was unavailable. Captured genuine browser screenshots, observed real discovery/Details/favourites/search/league switching and dark mode, and observed restored dark appearance and collection after reload/sign-in. A manual interaction occurred during the browser review; this was refreshed and observed rather than represented as an automated login action.

## Corrections made during AI-assisted implementation

Codex corrected its own generated work when checks or review exposed issues: submitting-state handling, response field assumptions, a pending animation-frame teardown in tests, explicit React test timing around delayed filtering, and background-refresh display when cached results exist. Persistent summaries are canonicalized and stripped to safe fields. These are **AI-assisted corrections**, not the student's genuine correction example.

## Final audit assistance - 12 December 2026

Codex inspected the current implementation, tests, tracked files and reachable Git history, ran the complete verification command and current bundle exports, checked the live remote head, and made factual documentation corrections with a submission audit report. No application code or dependencies were changed in that audit. No subagents, generated screenshots, student explanations or fabricated correction examples were used.

Independent results at that time: **138 tests in 13 suites**, TypeScript, ESLint, formatting and web/Android exports passed. Expo Doctor was **19/20** because Expo `58.1.2` was installed while `~58.1.3` was expected; a later audit corrected this (see below). The registry-backed npm audit reports 22 moderate findings, none high/critical. The sports probe encountered HTTP 429 at IPL; its later venue request did not run. See `VERIFICATION.md` and `FINAL_SUBMISSION_AUDIT.md` for scope and limitations. No current native or browser interaction was performed by this auditor.

## Second final audit - Claude (12 December 2026)

**Claude Code (Claude Sonnet 5.5)** inspected the repository and Git history (without Git mutations), ran the verification commands, and made documentation corrections and one dependency patch update (`expo` 58.1.2 to 58.1.3, via `npx expo install --fix`, touching `package.json` and `package-lock.json`). It created `FINAL_SUBMISSION_AUDIT.md`. It made no Git commits, staging or pushes, and no application source changes. Live DummyJSON/TheSportsDB requests were not repeated in this audit.

## Confirmed tools and remaining personal review

ChatGPT, Codex, Claude Code and GitHub Copilot roles are confirmed by the student and recorded above. Historical implementation records remain attributed to their recorded tools. Automated checks, source inspection, student-performed native tests and screenshot inspection provide different types of evidence; none establishes the student's independent authorship of AI-written code or explanations.

**Genuine human correction: awaiting student confirmation.** Git history shows fixes after the main phases that appear to respond to review feedback, for example `b3e2924` (prevent simulated registration identity overriding the authenticated user), `a616f88` and `0474b28` (clearer login failure feedback) and `6cbee63` (clarify simulated registration). If the student found these problems while testing and requested the changes, write that account in your own words, naming what you observed, what the AI first produced and what you asked to change. If you did not, do not claim it. No human correction has been recorded on the student's behalf.

## Remaining human review and limitations

The student reports Android Expo Go passes for login/registration, search, league filters, Details refresh/back, session/favourites/dark-mode persistence and account isolation. These are student-reported results, not tests independently performed by Codex. The device (Samsung Galaxy A12) and date (12 December 2026) were supplied by the student; Android 12 and Expo Go 58.0.5 are confirmed, with 14 native screenshots supplied; the student confirmed using Android Settings > Apps > Expo Go > Force stop, then reopening ArenaX, with session, favourites and dark mode all restored. Mocked SecureStore/AsyncStorage tests do not independently establish native behaviour. The student-performed force-stop test supplies observed restoration evidence for the confirmed Android configuration; it does not establish every Keychain/Keystore security property, screen-reader behaviour, native keyboard/safe-area coverage or iOS support. Desktop images do not establish native responsiveness. TheSportsDB is a public capped/rate-limited source and can return inaccurate or missing facts. DummyJSON registration is simulated; browser authentication is memory-only. Completing remaining native checks, official rubric cross-check, video and final submission remain human tasks.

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
