# ArenaX

**Discover Your Game** — a sports discovery mobile application.

University of Moratuwa · IN3210 — Mobile Applications Development  
Assignment 2 — Build Your Own Discovery App · Student index **234214X**  
Assigned domain: **Sports** · Twist: **Smart Search** · Bonus: **Persistent dark mode**

## Completed scope - Phases 1 and 2

- Expo/strict TypeScript, feature architecture, reusable theme-aware components and strongly typed React Navigation native stacks and bottom tabs. Team Details receives only `teamId` from Home and Favourites.
- Real DummyJSON username/password sign-in, /auth/me validation and refresh, React Hook Form/Zod forms, accessible errors, password reveal, demo credentials and guarded loading states.
- Six-field registration calls /users/add, then returns to Login with a clear simulation notice. **DummyJSON does not persist registered accounts; newly submitted credentials cannot sign in.**
- Native access/refresh tokens are stored together in Expo SecureStore. Passwords are never persisted; credentials never enter Redux, AsyncStorage, RTK Query caches or logs. Provider responses are filtered to a minimal profile before Redux use.
- Startup waits for session validation; invalid access attempts refresh; explicit invalid sessions are cleared. Temporary network/server failures retain credentials and offer retry. Active sessions revalidate on foreground and every 60 seconds while active.
- Conditional navigation removes Login after sign-in and protected tabs after logout. Confirmed logout clears current/legacy secure credentials and account-specific in-memory state. Failed credential deletion blocks navigation and offers retry.
- Profile displays initials, name, username, email and account information. Light/dark/system appearance persists independently in AsyncStorage.
- **Browser preview sessions are memory-only** and end on reload/close; persistent web authentication would require a separate secure backend/cookie strategy. Native sessions require working SecureStore; there is no insecure storage fallback.

The guest preview has been removed. Sports data, Smart Search and persistent favourites remain in Phases 3-4. See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md).

## Demo sign-in

Verified against the live DummyJSON API on **10 December 2026**:

- Username: **emilys**
- Password: **emilyspass**

Choose **Use public demo credentials**, then **Sign In**. These are intentionally public test credentials; only use demo information with this mock service. No API key is required. The registration flow demonstrates a POST request; it cannot create a permanently usable account. DummyJSON has no server logout/revocation endpoint; ArenaX clears its local credentials.

## Run locally

Use **Node.js 24 LTS** (tested with 24.16.0) and **npm 11** (11.13.0). The app uses Expo SDK 58, React 19.3.0 and React Native 0.88.2, as selected by the stable Expo template and Expo installer. No global Expo CLI is required.

```powershell
cd "C:\Users\vpush\Desktop\Mobile App"
npm ci
npm start
```

Scan the Expo QR code with an SDK 58 compatible Expo Go installation. The phone and development computer must be able to communicate over the network. The development UI validates a saved native session before showing Login or the application tabs. On a fresh install, use the demo sign-in above.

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

Commit `package-lock.json`; use `npm ci`, rather than regenerating dependencies, for a clean checkout. Add native libraries through `npx expo install <package>` and check compatibility with `npx expo install --check`. No private credentials are required; the public demo account is provided above.

## Source structure

```text
App.tsx                        Application entry composition
src/
  app/
    navigation/                Typed root, auth, native stacks and bottom tabs
    providers/                 Redux, safe area, theme, font and preference bootstrap
    store/                     Store factory, API middleware, typed hooks
  features/
    auth/                      API adapter, schemas, screens, session service and auth state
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

Jest uses `jest-expo`, React Native Testing Library and isolated native storage mocks. Tests cover API response filtering/errors, authentication validation, secure storage, refresh, restart restoration, transient failures, concurrent logout, preference recovery and protected navigation from both discovery stacks. Mocked native tests do not establish real device behaviour. Verification results and outstanding environment limitations are recorded in [VERIFICATION.md](VERIFICATION.md).

## Next phases

Phase 2 is complete; Phase 3 builds discovery and Smart Search; Phase 4 completes favourites and recovery flows; Phase 5 performs device QA, accessibility review and assignment handover. The implementation plan maps the supplied assignment requirements to those phases.
