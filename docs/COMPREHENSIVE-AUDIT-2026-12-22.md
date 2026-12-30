# PINGO comprehensive application audit

**Audit date:** 2026-12-22  
**Result:** Development application validated; **not ready for a public production or Play Store release**.

PINGO i mban të gjetshme gjërat e rëndësishme dhe i ndihmon njerëzit të veprojnë në kohë.

## Scope and evidence

Reviewed the application source and configuration under `backend/`, `mobile/`, `docs/`, the root documentation, Docker Compose, Alembic migrations `0001`–`0008`, backend tests, Expo app config and EAS profiles. Generated dependency trees, Metro caches and pre-existing exports were excluded from source review. No `.env` file was present; only the root `.env.example` existed. No secret values were read.

This folder has no `.git` metadata, so commit history and a Git diff were unavailable. Before code edits, original copies of the touched API, test and mobile files were saved under `verification/audit-backup-2026-12-22/`.

## Executive assessment

PINGO has a coherent Expo client and FastAPI/PostgreSQL architecture. Memory, reminders, payments, trips and life-planning records use authenticated API calls; the app does not represent unsupported contacts, calendar, microphone or cross-app access as available. Password hashing, rotating refresh sessions, owner filters, tenant RLS migrations, private attachment paths and user-controlled AI consent are implemented.

The main release blockers are environment and store identity: Android and iOS app identifiers, EAS project linkage, a production API URL, signing credentials and real-device/store checks are absent. PostgreSQL RLS and deployment roles have only been exercised by code inspection and SQLite migration tests here. A JavaScript export is not an Android App Bundle.

## Changes made

### Push notification fallback

The app used to stop scheduling local notifications whenever the account had zero failed server deliveries, even if the active account had no push registration for this phone. That state can happen after a push token is removed or an account/device registration no longer matches. The client now asks the authenticated status endpoint whether its own device ID is registered to the active account. It keeps local scheduling unless that device is registered and push deliveries have no reported failures. The database lookup is scoped to the authenticated owner.

Added a regression test proving that one account can see its own current device registration and a different account cannot. The test does not use PostgreSQL RLS; it verifies the API owner filter against isolated SQLite.

### Environment setup documentation

Added `mobile/.env.example`, which was referenced by the deployment instructions but did not exist. Updated the API reference and test counts to match the current endpoint and run. Added this audit to the README and updated the Play Store checklist.

### Expo SDK compatibility

The SDK-specific version check identified nine stale dependencies. Updated them with `npx expo install --fix` to the versions Expo 58 currently expects and preserved the original `package.json` and lockfile in the audit backup. The final `expo install --check` reported that dependencies are up to date.

## Findings

### Release blockers

1. **No stable application identity or linked Expo project.** `mobile/app.json` has no `android.package`, no `ios.bundleIdentifier`, and no EAS `extra.eas.projectId` or owner. The resolved public Expo config confirmed the project ID is absent. These values must be selected to match any existing store listing; they must not be guessed.
2. **No production API configuration.** The mobile API client falls back to `http://localhost:8000` when `EXPO_PUBLIC_API_URL` is unset. This is useful for local development and unusable for a remotely installed release. The production HTTPS API, CORS origins and environment-specific build value remain unconfigured.
3. **No production database or RLS proof.** Production settings correctly require PostgreSQL TLS, a long unique JWT secret, and a non-bypass runtime role; startup checks RLS and worker grants. The local Docker daemon was unavailable, and no managed PostgreSQL target was supplied, so those guards, migrations, roles, backup/restore and worker behavior were not verified against PostgreSQL.
4. **No signed native or store release evidence.** `eas.json` defines an internal Android APK preview, production Android App Bundle and internal submission track, but no identifiers, EAS account/project linkage, signing setup, Play Console service credentials or production API values exist. No APK/AAB was built or submitted.
5. **No device and store-compliance review.** Camera, document picker, Android notifications, APNs/FCM, notification taps, small screens, accessibility services, privacy declarations and account deletion need platform/device and Play Console validation. No interactive screenshot, assistive-technology or real-device test was run in this workspace.
6. **Unresolved package advisories.** `npm audit --omit=dev` reports 15 high and 2 moderate advisories. The compatible Expo 58 dependency refresh did not remove them, and npm's forced fix recommends an incompatible Expo 52 downgrade. Review the affected build tooling with SDK 58-compatible updates or a documented risk decision before producing a release build.

### Security and operations

- **Positive controls:** Argon2 password hashes; short-lived session-bound access tokens; refresh token hashing, rotation and reuse revocation; owner-scoped record access; account deletion password check; private attachment authorization; upload byte and decoded-format checks; AI consent off by default; limited read-only agent registry; and notification detail minimization by default.
- **PostgreSQL boundary:** migrations enable and force RLS on tenant tables, with production startup checks for role flags and policy presence. SQLite tests cannot demonstrate that PostgreSQL policies or `SECURITY DEFINER` claim functions behave correctly in the hosted role setup.
- **Rate limiting:** the request limiter is process-local. It is not a shared control across replicas; use gateway or shared storage limits before horizontally scaling the API. The existing deployment guide already records this.
- **Dependency audit:** after the SDK-compatible updates, `npm audit --omit=dev --audit-level=high` still reports **15 high and 2 moderate advisories** (zero critical). The reported dependency paths include Expo CLI/config/plugin tooling, `xcode` → `simple-plist` → `plist`, and Expo fingerprint's `minimatch`. The automatic suggested fix includes downgrading from SDK 58 to SDK 52/SDK 55 packages, so no incompatible bulk fix was applied. Resolve or formally triage the affected build tooling with SDK 58-compatible versions before release; distinguish build-time exposure from code shipped in the app bundle.
- **Attachment operations:** the current backend stores files on a local private volume and account export builds a ZIP in memory. This is suitable for the present development slice but needs private object storage, retention/deletion handling and streaming or bounded exports before large multi-replica use.
- **Account recovery:** sign-up and sign-in exist, but email verification and password recovery are not implemented. Support and abuse-recovery operations are also open.
- No independent penetration test, dependency vulnerability scan, secret scan, load test, PostgreSQL restore exercise or external AI provider delivery test was run.

### Product, UI and accessibility

- The five navigation destinations (Today, Memory, Add, Money and Life) remain present. Shared theme/UI components, safe-area handling, scrollable screens, touch-sized primary buttons, empty/error/loading states, session persistence and permission explanations are in place.
- API data is the source for saved memories, reminders, payment history, trips and planning; the read-only agent marks results with source records. OCR/AI date suggestions require user action before reminders are created.
- The app supports system light/dark appearance, screen-reader labels on key controls and Buddy Reduce Motion/background pausing. These are useful foundations, not proof of full accessibility. Contrast, large text, keyboard focus, TalkBack/VoiceOver and every modal/route still need manual checks.
- The application is English-only. Albanian and German translations, email/calendar/share-sheet integrations, voice, family sharing, subscription entitlements and full budgeting are not implemented and are documented as out of scope.
- Buddy uses procedural Three.js/Expo GL on native screens, with fallback rendering in web and compact contexts. No physical-device frame-rate or memory profiling was available.

### Performance and maintainability

The verified all-platform export produced a 5.7 MB Android Hermes bundle and a 5.5 MB iOS Hermes bundle; the web shared JavaScript bundle listed by Expo was 1.2 MB. These are baseline measurements, not device performance results. Three.js, the Buddy image asset and the Material Symbols font contribute substantial client assets. Profile startup and memory on low-end Android hardware before release.

The API routes and many service operations are concentrated in `backend/app/main.py` (about 2,000 lines). The code is currently testable, but extracting auth, captures, reminders, trips and life planning into routers/services would reduce change risk as the surface grows. No broad refactor was attempted during this audit.

## EAS and Play Store review

- `mobile/app.json`: Expo SDK 58, portrait, Android adaptive icon, camera/photo purpose strings, notifications plugin and no microphone permission. No Android package or iOS bundle identifier is set.
- `mobile/eas.json`: preview builds an internal APK; production config requests an AAB and auto-increment; submission points to the internal testing track. There is no `development` profile or linked EAS project yet.
- Expo's SDK 58 reference lists Android `targetSdkVersion` 36. Google Play's current requirement for new apps and updates is Android 16 / API 36 from 2026-08-31. This is aligned at SDK level, but a generated manifest/AAB still needs verification in a real build. [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) and [Google Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en).
- Push delivery needs the linked EAS project plus APNs/FCM credentials; the Expo Notifications documentation notes remote push is not available in Expo Go on Android and requires a development build for development testing. [Expo Notifications SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/).
- Store listing assets/text, Data safety declaration, privacy policy, support URL, retention and AI processor disclosures, app access instructions, signing and release track review remain open.

## Validation performed

| Check | Result |
| --- | --- |
| Backend: `python -m pytest -q` with workspace `.verify-deps` on `PYTHONPATH` | **22 passed** in 60.99s after SDK dependency updates; includes account isolation, notification device status, uploads, export, deletion, worker claims, life planning and clean SQLite Alembic upgrade. The first run through system Python failed because pytest was not installed there; the workspace dependency path was already available and used for the successful rerun. |
| Python `compileall` for app, migrations and tests | Passed. |
| Mobile TypeScript: `tsc --noEmit` | Passed after the Expo SDK updates. The first run after changing the query signature caught a `useQuery` callback type mismatch; wrapped the API call in a zero-argument query function and reran successfully. |
| Mobile lint: `npm run lint` | Passed after the Expo SDK updates. |
| `expo-doctor@latest` | **20/20 checks passed** after the Expo SDK updates. |
| `expo install --check` | Passed: `Dependencies are up to date`. The first attempt hit EPERM in `C:\Users\krasn\.expo`; reran with the Expo cache redirected to a workspace verification directory. |
| `expo export --platform all` | Passed for Android, iOS and web after the offline local-notification fallback and SDK dependency updates. |
| `npm audit --omit=dev --audit-level=high` | **Failed security threshold:** 15 high and 2 moderate advisories, zero critical. Automatic suggested fixes include incompatible Expo major downgrades; none were applied. |
| `docker compose config --quiet` | Exit code 0, with warnings that Docker could not read the user Docker config. |
| Docker daemon / PostgreSQL / PostgreSQL RLS | Not run: Docker named pipe was absent; command reported that it could not connect to `docker_engine`. |
| Native APK/AAB, EAS signing, Play submission, device UI/accessibility | Not run. |

## Next work

Use [PLAY-STORE-READINESS.md](PLAY-STORE-READINESS.md) as the release gate. Triage and resolve the npm audit advisories with compatible SDK 58 fixes; confirm app identity and production API; link EAS; configure signing and notification credentials; validate production PostgreSQL/RLS; build an internal AAB; and test its manifest and full flows on real Android devices. Keep release submission separate until store declarations and privacy/support requirements are complete.

## Follow-up: final release engineering and reference UI — 2026-12-29

The original review above records the 2026-12-22 state. This follow-up supersedes its statements about package identifiers, API fallback behavior, release profiles, dependency counts, and whether a build was attempted.

### Changes completed

- Added the PINGO cyan/blue/violet P mark to the app icon, Android adaptive icons, splash icon, notification icon, favicon and in-app brand mark. Source vector artwork is in `mobile/assets/branding/pingo-mark.svg`; generated raster assets are in `mobile/assets/images/`.
- Updated the dark theme toward the supplied visual reference and revised Today, Memory, greeting/summary and bottom navigation layouts. Added the dark hero art treatment and gradient primary action. Quick actions route into existing capture/reminder flows.
- Summary counts, memories and reminders remain sourced from the authenticated API. No sample money, memories, reminders, tasks or trips were added. The visual reference's “Completed Today” metric is omitted because the dashboard API does not supply that fact.
- Added SDK-compatible `expo-linear-gradient` and refreshed branding assets. The existing Buddy rig and product navigation remain in place.
- Set app version `1.0.0`, Android version code `1`, iOS build number `1`, and provisional `com.pingo.mobile` Android/iOS identifiers. Added an internal production-configured APK profile alongside the preview APK and production AAB profiles.
- Changed release API configuration to fail clearly if no API URL is set and to require HTTPS outside development. The Android emulator development default remains `10.0.2.2:8000`.
- Created a pre-change copy of the touched mobile assets/config/source under `verification/final-release-backup-2026-12-22/` before these final release/UI edits. The earlier source backup remains under `verification/audit-backup-2026-12-22/`.

### Current release blockers and exact state

`com.pingo.mobile` is a configured value but has not been checked against an existing Play listing. There is no Expo owner/project ID, authenticated EAS account, production API URL, or configured signing credential in the workspace. Do not assume the package name is globally or account-unique.

An actual EAS Android APK build was attempted with `npx eas-cli@latest build --platform android --profile production-apk --non-interactive`. It failed before a remote build was created because the CLI requires an Expo user account and `eas whoami` reports `Not logged in`. No APK/AAB, install, manifest inspection, target-API artifact check, file size, or checksum exists. Android SDK and ADB are absent locally. Release delivery remains blocked until the owner supplies/configures the production API and Expo/Play identities and runs the authenticated build.

### Updated dependency audit

After a non-forced `npm audit fix`, the current `npm audit --omit=dev --audit-level=high` command exits successfully at the chosen high-severity threshold but still prints **36 moderate dependency findings**. The advisory path is `@expo/fingerprint` → `minimatch`; npm says no compatible fix is available in the resolved SDK 58 graph. Do not use the suggested forced solution that crosses Expo major versions. Re-run the audit before release because the dependency feed may change.

### Validation after the follow-up edits

- `npx expo install --check`: passed; dependencies are aligned with Expo SDK 58.
- `npx tsc --noEmit`: passed after the app/theme/API updates.
- `npm run lint`: passed after the app/theme/API updates.
- `npx expo-doctor@latest`: passed **20/20** checks.
- A final `npx expo export --platform all` passed for the updated UI. It produced a 5.7 MB Android Hermes bundle, a 5.5 MB iOS Hermes bundle and web route bundles in `verification/final-export-2026-12-29/`; a JS export is not a native Android build.
- Backend source was not changed in this follow-up; a fresh rerun of the unchanged backend suite passed **22/22 tests in 38.16s**. Production PostgreSQL/RLS remains unverified because Docker/PostgreSQL are unavailable here.
- No interactive Android screenshot or accessibility session was run. The supplied phone mockup is a visual target, not evidence of on-device pixel parity.

Use the updated [Android release checklist](PLAY-STORE-READINESS.md) for the remaining steps. The workspace contains source and build configuration only; it does not contain a generated installable APK.
# Ndjekje e auditit — 29 dhjetor 2026

Ky dokument përmban gjetjet historike të auditit të 22 dhjetorit. Gjendja e release-it është përditësuar pas atij auditimi: përdoruesi dha një EAS build që mbaroi me sukses; APK-ja u shkarkua dhe ruhet te `releases/android/PINGO-1.0.0-android-internal.apk`. Manifesti verifikon `com.pingo.mobile`, version `1.0.0`, `versionCode=1`; kontrolli i arkivit kaloi. Prandaj pohimet më poshtë se “nuk u ndërtua APK” përshkruajnë vetëm auditin e datës 22 dhjetor, jo dorëzimin aktual.

README-ja tani përmban të gjitha 58 metodat në 39 paths të OpenAPI 3.1, body/query/path kontratat, shembuj JSON, statuset e zakonshme, autentikimin dhe setup-in. Kërkesat origjinale të profesorit u krahasuan veçmas te [PROFESSOR-REQUIREMENTS-AUDIT.md](PROFESSOR-REQUIREMENTS-AUDIT.md). Gjatë testimit u gjet një kufi kohor për `starts_on` të zakoneve: default-i përdorte datën lokale të serverit, ndërsa check-in përdor zonën e zakonit. Default-i tani llogaritet në zonën e zakonit dhe u shtua regresioni; testet përfunduan 22/22.

Kontrollet e përditësuara: TypeScript dhe Expo lint kaluan; `expo install --check` kaloi pasi cache u drejtua brenda workspace-it; Expo Doctor kaloi 20/20; `expo export --platform all` kaloi për Android, iOS dhe web. `docker compose config --quiet` doli me kod 0; shërbimet e Docker nuk u nisën për të provuar PostgreSQL. `npm audit --omit=dev --audit-level=high` doli me kod 0 për pragun high dhe raportoi 36 gjetje moderate në dependency chain të Expo fingerprint/minimatch, pa fix të pajtueshëm të sugjeruar nga npm. AAB i Play Store, instalimi fizik, verifikimi i certifikatës me Android SDK dhe lidhja me API production HTTPS nuk u testuan nga ky workspace.

# Audit gjithëpërfshirës i PINGO-s — 22 dhjetor 2026
