# ArenaX native screenshot evidence

- Device: **Samsung Galaxy A12**
- Platform: **Android 12**
- Runtime: **Expo Go 58.0.5**
- Project Expo SDK: **58**
- Testing environment: **Physical Android device**
- Capture date: **12 December 2026**
- Screenshot type: **Actual native application captures**

Device/runtime/date information was supplied by the student. The student confirmed Android 12, Expo Go 58.0.5 and project Expo SDK 58 on a physical Android device. All 14 files decode as PNG images at 720 x 1600 pixels and were visually reviewed. Captures include scrolled views where appropriate. All 14 screenshots were converted to PNG format without altering the displayed application content.

| Filename                                                   | Screen             | Feature demonstrated                                            |
| ---------------------------------------------------------- | ------------------ | --------------------------------------------------------------- |
| [login-native.png](login-native.png)                       | Login              | Sign-in controls, masked password and public demo option        |
| [register-native.png](register-native.png)                 | Registration       | Simulated registration notice and upper form                    |
| [register-form-native.png](register-form-native.png)       | Registration form  | Password confirmation, submit and return-to-login controls      |
| [home-native.png](home-native.png)                         | Home               | Welcome, Smart Search and selected league                       |
| [home-light-native.png](home-light-native.png)             | Home in light mode | Light discovery UI and selected Arsenal favourite               |
| [home-teams-native.png](home-teams-native.png)             | Team listing       | Premier League cards and selected/unselected favourite controls |
| [team-details-native.png](team-details-native.png)         | Team Details       | Arsenal artwork, identity and remove-favourite action           |
| [team-facts-native.png](team-facts-native.png)             | Team facts         | League, sport, country, stadium capacity and overview           |
| [favourites-native.png](favourites-native.png)             | Saved favourites   | One saved Arsenal summary and count                             |
| [favourites-empty-native.png](favourites-empty-native.png) | Empty favourites   | Zero saved teams and discovery action                           |
| [smart-search-native.png](smart-search-native.png)         | Filtered search    | IPL selected; guja returns Gujarat Titans, one of ten teams     |
| [search-empty-native.png](search-empty-native.png)         | No search results  | push query, zero matches, guidance and Clear Search             |
| [light-mode-native.png](light-mode-native.png)             | Light appearance   | Profile with Light selected                                     |
| [dark-mode-native.png](dark-mode-native.png)               | Dark appearance    | Profile with Dark selected                                      |

The five required screenshot categories (Login, Home, Team Details, Favourites and Smart Search), registration, empty states and both appearance choices are present. The 12 obsolete desktop-browser JPEGs were removed after confirming native replacements; historical browser testing remains recorded in VERIFICATION.md.

The screenshots were transferred from the student's phone and converted to PNG without intentionally changing their displayed application content. No screenshots were regenerated or modified during this documentation work.

These still images do not prove secure storage, restart persistence, debounce timing, account isolation or accessibility behaviour. Student-reported runtime checks and outstanding verification are recorded separately in MANUAL_TEST_GUIDE.md and FINAL_SUBMISSION_AUDIT.md.

Visual review found no personal passwords, private credentials or authentication tokens. Login displays intentionally public DummyJSON fixture credentials; the password input is masked. Registration shows demo placeholders and Profile shows the public provider identity. Team data and artwork are attributed to TheSportsDB in the app.
