# Android Play Store preparation

## Build profile added

`mobile/eas.json` now has a small internal Android APK profile for preview and an Android App Bundle profile for production. Submission is set to the internal testing track. This does not create an Expo project, sign a build or submit an app.

## Required setup before a real store build

The supplied project has no stable `expo.android.package`, EAS project ID, production API URL, Google Play service account key or Android signing credentials. These are intentionally not guessed: the Android package name becomes the Play Store app identity and must match any existing PINGO listing. Add it to `mobile/app.json`, initialize/link the correct EAS project, configure credentials and point `EXPO_PUBLIC_API_URL` at the deployed production API before building.

The existing deployment guide also calls out production database roles/TLS, private attachment storage, email verification and password reset, push credentials, privacy and support operations, localization, and real Android/iOS verification. These release gates remain open; a source ZIP or JavaScript bundle is not a signed Play Store release.

## Build commands

From `mobile/`, after project identity and credentials are configured:

```bash
npx eas-cli build --platform android --profile preview
npx eas-cli build --platform android --profile production
```

The production profile produces an `.aab`, the format recommended for Google Play. Submit only after confirming the package name and completing Google Play Console setup.

## Release gate checklist — audited 2026-12-22

**Current status: BLOCKED. Do not submit this project to a public Play track yet.** The preview/production profiles exist, but an EAS profile alone does not establish the app identity, API, signing or store declarations.

### App identity and build

- [ ] Confirm whether PINGO already has a Play listing; select the permanent Android application ID to match it.
- [ ] Set `expo.android.package` and `expo.ios.bundleIdentifier` in `mobile/app.json`.
- [ ] Link the correct Expo account/project and add its stable project ID to app config.
- [x] Preview APK and production AAB profiles are present in `mobile/eas.json`.
- [ ] Configure managed or local Android signing, confirm upload-key ownership, and keep credentials out of source control.
- [ ] Build a signed AAB and verify the package ID, version code, merged permissions and target API in the artifact/Play Console.
- [ ] Triage the 15 high and 2 moderate `npm audit --omit=dev` findings with SDK 58-compatible fixes; do not use npm's suggested SDK-breaking downgrade.
- [x] Expo SDK 58 documents target API 36, matching Google Play's current API 36 requirement for new app submissions and updates from 2026-08-31. Confirm the built artifact itself before submission. [Google Play policy](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) · [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/).

### API and data safety

- [ ] Deploy the API at a stable HTTPS production URL and set `EXPO_PUBLIC_API_URL` in the release build environment. The code falls back to `localhost:8000` if this is missing.
- [ ] Configure exact production CORS origins, unique production secrets, TLS PostgreSQL URLs, `pingo_api` and `pingo_worker` non-bypass roles, tenant RLS and a controlled migration job.
- [ ] Run auth, owner-isolation, migration and worker checks against the target PostgreSQL roles; test backup and restore.
- [ ] Move attachments to private durable storage before multi-replica deployment and verify retention and deletion behavior.
- [ ] Configure Expo push, FCM and APNs credentials, then verify device registration, token removal, notification delivery, receipt handling and local fallback.

### Permissions, policy and quality

- [x] Source config requests camera/photo selection and notifications; microphone access is disabled. Document picker uses system selection.
- [ ] Inspect the generated Android manifest and iOS privacy strings after native prebuild/build; remove any permission that is not required by shipped features.
- [ ] Publish the privacy policy and support contact; complete Play Data safety, data retention, AI processor and account deletion declarations.
- [ ] Complete store listing title, screenshots, feature graphic, content rating, target audience and app access instructions.
- [ ] Test fresh install, sign-in, account switching, account deletion, offline/API errors, camera and document picker on supported Android versions.
- [ ] Test font scaling, contrast, TalkBack, keyboard navigation, notification permission/launch behavior and low-end/small-screen layouts on real devices.
- [ ] Validate a production AAB in Play Console internal testing and resolve every policy or pre-launch report finding before moving tracks.

### Verified in this workspace

- [x] 22 backend API/migration tests passed; TypeScript, Expo lint, Python compileall and Expo Doctor (20/20) passed.
- [x] Expo's SDK 58 dependency check passes after updating nine dependencies with `expo install --fix`.
- [x] `expo export --platform all` produced Android, iOS and web JS bundles. This is not a signed native build.
- [ ] npm audit advisories, PostgreSQL/RLS, native builds, signing, push credentials, device accessibility and Play Console checks remain unverified.
- [ ] Do not publish or deploy until all required boxes above are checked and the release artifact has been reviewed.
