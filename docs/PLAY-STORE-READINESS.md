# Android release readiness

**Updated:** 29 December 2026  
**Internal APK:** EAS build `00aa7351-7a76-4bf2-9dc7-6be361c8a020` — succeeded  
**Play Store AAB:** not built or submitted in this delivery.

## Delivered Android APK

The supplied EAS build is an installable Android internal-distribution APK. The artifact is checked into the release folder at [releases/android/PINGO-1.0.0-android-internal.apk](../releases/android/PINGO-1.0.0-android-internal.apk).

| Item | Verified value |
| --- | --- |
| EAS project | `@artin1/pingo` |
| EAS build | [`00aa7351-7a76-4bf2-9dc7-6be361c8a020`](https://expo.dev/accounts/artin1/projects/pingo/builds/00aa7351-7a76-4bf2-9dc7-6be361c8a020) |
| EAS build status | `Succeeded` / `FINISHED` |
| Distribution | Android internal APK |
| Package | `com.pingo.mobile` |
| Version | `1.0.0`, Android `versionCode` `1` |
| File size | 108,228,815 bytes |
| SHA-256 | `6745ce85eba86c6f95bbd02d5532231ca8e868801a0e6912b42cd868d0bcb03b` |
| APK container | ZIP integrity check passed |
| Signing verification | APK signature block is present; `apksigner`/Android SDK verification was unavailable in this workspace |
| Physical device | Not installed or exercised during this audit |

The app configuration now identifies EAS owner `artin1` and project ID `dde0d9a0-c95a-43a5-8f46-b1e87e29f96c`, matching the successful build's embedded app config. The `preview` and `production-apk` profiles produce internal APKs. The `production` profile produces an Android App Bundle for a Play track.

## Artifact permissions observed

The downloaded manifest contains Internet and network state, camera, notifications, vibration, biometric/fingerprint, boot completed, Expo/launcher badge permissions, and `SYSTEM_ALERT_WINDOW`. Read/write external-storage compatibility permissions are capped at Android API 32. Expo plugin/library manifest merging contributes permissions; the list above is from the APK itself. Before a public Play submission, review each merged permission against the final installed behavior and Play declarations. Microphone, contacts, calendar and location permissions were not present in the inspected APK.

## Remaining Play release checklist

### Build identity and signing

- [x] Expo owner and EAS project ID match the provided successful EAS build.
- [x] Inspect actual APK package, version name and Android version code.
- [x] Preserve the actual APK and publish a checksum beside the delivery archive.
- [ ] Confirm `com.pingo.mobile` is the final intended package for the target Play listing.
- [ ] Verify the signing certificate with Android SDK `apksigner` and compare its fingerprint with the intended EAS/Play signing setup.
- [ ] Produce a new `production` AAB from the final source revision and verify its package, version code and signing in Play Console internal testing.
- [ ] Increment Android `versionCode` for subsequent releases.

### API and backend

- [ ] Set `EXPO_PUBLIC_API_URL` in the EAS production environment to the deployed API's HTTPS origin and build a new artifact from that configuration.
- [ ] Sign in on a physical device and verify register/login, refresh, Memory save/read, reminders, account-scoped search, upload/download and account deletion against the intended backend.
- [ ] Apply and verify PostgreSQL migrations using the target migration role; test API/worker role isolation and forced RLS against PostgreSQL.
- [ ] Configure private durable attachment storage, backups/restore, monitoring and production rate limiting for the chosen deployment.
- [ ] Configure EAS/FCM/APNs credentials and verify remote push delivery, receipt/retry behavior, permission denial and local notification fallback on devices.

### Android and store review

- [ ] Install the APK on supported physical Android versions and test small screens, large text, TalkBack, keyboard/focus, permissions, camera, document picker, offline/API errors and notification taps.
- [ ] Review the actual merged permissions and Android target SDK from the new artifact.
- [ ] Complete Play listing assets, app access instructions, content rating, target audience, privacy policy, Data safety, account deletion and external AI processor declarations.
- [ ] Resolve Play Console internal-test and pre-launch report findings before any wider release track.

## Build commands

From `mobile/`, with the intended EAS account/project linked and production API environment configured:

```powershell
npx eas-cli@latest build --platform android --profile production-apk
npx eas-cli@latest build --platform android --profile production
```

The first command makes another installable internal APK. The second produces the Play Store AAB. Neither command submits or publishes the application.
