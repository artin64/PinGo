# Android APK

This folder contains the Android internal-distribution build from the supplied successful EAS build:

- EAS build: [`00aa7351-7a76-4bf2-9dc7-6be361c8a020`](https://expo.dev/accounts/artin1/projects/pingo/builds/00aa7351-7a76-4bf2-9dc7-6be361c8a020)
- Artifact: [PINGO-1.0.0-android-internal.apk](PINGO-1.0.0-android-internal.apk)
- Distribution: EAS internal APK
- Android package: `com.pingo.mobile`
- Version: `1.0.0` (`versionCode` `1`)
- Size: `108,228,815` bytes
- SHA-256: `6745ce85eba86c6f95bbd02d5532231ca8e868801a0e6912b42cd868d0bcb03b`
- Verification: APK ZIP integrity passed; package and version were read from Android manifest binary XML.

This is an installable internal APK. It is not a Play Store AAB. No physical-device installation was performed during this workspace verification. The merged APK permissions include Internet/network, camera, notifications, vibration, biometric/fingerprint, boot-completed, Expo/launcher badge permissions, and `SYSTEM_ALERT_WINDOW`; photo/storage compatibility permissions are capped at Android API 32. This list describes the artifact's actual merged manifest, not a claim that every permission has a user-facing PINGO feature.

The project configuration is in `mobile/app.json` and `mobile/eas.json`. Review [the release checklist](../../docs/PLAY-STORE-READINESS.md) before creating a Play Store build.
