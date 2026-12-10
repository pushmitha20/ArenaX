# ArenaX

**Discover Your Game** — a sports discovery mobile application.

University of Moratuwa · IN3210 — Mobile Applications Development  
Assignment 2 — Build Your Own Discovery App · Student index **234214X**  
Assigned domain: **Sports** · Twist: **Smart Search** · Bonus: **Persistent dark mode**

## Phase 1 scope

This phase delivers a runnable application foundation, not a completed discovery service:

- React Navigation authentication stack and application tabs (Home, Favourites, Profile).
- Home and Favourites each open the shared Team Details screen with **only `teamId`**.
- Guest preview allows navigation review without pretending an account is authenticated. Leaving preview removes the application flow from the root navigator.
- Login and registration forms use React Hook Form and Zod. Buttons validate inputs and explain that the service is pending; they do not create accounts, send credentials, or sign users in.
- Light, dark and system appearance settings persist in AsyncStorage. Preferences load before navigation appears. Storage failures offer retry or default-theme recovery.
- Central theme tokens and reusable, accessible components with 48 dp minimum touch targets, safe-area handling, scalable text and keyboard-aware forms.
- Typed Redux store and hooks, a favourites state contract, and RTK Query middleware/service with deliberately empty endpoints. **No API calls or fake team records** are used.
- SecureStore session adapter for future native authentication. Web has no insecure credential fallback.

Search, leagues, team data, account authentication and persistent favourites remain visibly marked as future work. See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

## Run locally

Use **Node.js 24 LTS** (tested with 24.16.0) and **npm 11** (11.13.0). The app uses Expo SDK 58, React 19.3.0 and React Native 0.88.2, as selected by the stable Expo template and Expo installer. No global Expo CLI is required.

```powershell
cd "C:\Users\vpush\Desktop\Mobile App"
npm ci
npm start
```

Scan the Expo QR code with an SDK 58 compatible Expo Go installation. The phone and development computer must be able to communicate over the network. The development UI opens on Login; choose **Explore the foundation** to inspect the tabs.

```powershell
npm run android   # Launch on a configured Android emulator / connected device
npm run web       # Browser preview
npm run ios       # iOS simulator requires macOS / Xcode
```

On Windows, an iPhone can use compatible Expo Go; a local iOS simulator cannot run. Native device and emulator testing must be recorded separately from web preview and JavaScript bundle checks.

## Configuration and reproducibility

```powershell
Copy-Item .env.example .env
```

Environment configuration is optional in Phase 1. Leave `EXPO_PUBLIC_SPORTS_API_URL` unset until the sports provider and endpoints are chosen in Phase 3. When set, it must be a valid absolute URL. Zod validates it at startup. Public Expo variables are embedded in the application and **must never contain secrets**. Restart Metro after changing environment configuration.

Commit `package-lock.json`; use `npm ci`, rather than regenerating dependencies, for a clean checkout. Add native libraries through `npx expo install <package>` and check compatibility with `npx expo install --check`. No credentials are required to review Phase 1.

## Source structure

```text
App.tsx                        Application entry composition
src/
  app/
    navigation/                Typed root, auth, native stacks and bottom tabs
    providers/                 Redux, safe area, theme, font and preference bootstrap
    store/                     Store factory, API middleware, typed hooks
  features/
    auth/                      Form schemas, screens, brand, guest access state
    sports/                    API service, Team model, TeamCard, discovery screens
    favourites/                FavouriteButton, screen and ID-only state
    search/types/              Future search/filter contract
    settings/                  Appearance hook, state and Profile screen
  shared/
    components/                Buttons, text, input, containers, states, chips, surfaces
    constants/                 Assignment metadata and validated public environment
    storage/                   Preferences and secure session adapters
    theme/                     Theme provider, palettes and design tokens
assets/                        Expo launcher assets from the starter template
__tests__/                     Navigation, validation, storage and session contracts
```

Only populated directories are created. Add feature API adapters and hooks as their phases need them. UI components do not make direct network requests. Navigation passes serializable IDs; server data belongs in RTK Query, preference/favourite state in Redux, credentials in SecureStore.

## Design system

Light: background `#F5F7FA`, surface `#FFFFFF`, primary `#0B806C`, text `#101828`, secondary `#667085`, border `#E4E7EC`.  
Dark: background `#0B1220`, surface `#131E2E`, primary `#2DD4BF`, text `#F8FAFC`, secondary `#94A3B8`, border `#263449`.

All colours, typography, spacing, corner radii, shadows and core control sizes live in `src/shared/theme/tokens.ts`. Native system typography scales with user settings. Feather icons are used through the assignment-required `@expo/vector-icons`. The pitch illustration is built with native Views, without a remote image dependency or animation.

## Verification

```powershell
npm run typecheck
npm run lint
npm test
npm run check
npm run export:web
npm run export:android
npm run doctor
```

Jest uses `jest-expo`, React Native Testing Library and isolated native storage mocks. Tests cover form validation, secure-storage availability, preference recovery and restart restoration, plus navigation from both discovery stacks. Mocked native tests do not establish real device behaviour. Verification results and outstanding environment limitations are recorded in [VERIFICATION.md](VERIFICATION.md).

## Next phases

Phase 2 connects authentication; Phase 3 builds discovery and Smart Search; Phase 4 completes favourites and recovery flows; Phase 5 performs device QA, accessibility review and assignment handover. The implementation plan maps the supplied assignment requirements to those phases.
