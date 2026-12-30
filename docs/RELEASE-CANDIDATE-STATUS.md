# Gjendja e release candidate

**Përditësuar:** 29 dhjetor 2026.

## APK Android

- EAS build-i i dhënë nga përdoruesi mbaroi me sukses si Android internal distribution APK.
- APK-ja reale u shkarkua dhe ruhet te `releases/android/PINGO-1.0.0-android-internal.apk`.
- Manifesti konfirmon `com.pingo.mobile`, `versionName 1.0.0` dhe `versionCode 1`; kontrolli i integritetit ZIP kaloi.
- Madhësia është 108,228,815 bytes; SHA-256 është `6745ce85eba86c6f95bbd02d5532231ca8e868801a0e6912b42cd868d0bcb03b`.
- APK-ja nuk është instaluar në pajisje fizike në këtë mjedis. Nuk është ndërtuar AAB për Play Store dhe nuk është publikuar aplikacion.

## Ndryshimet e verifikuara në këtë cikël

- `mobile/app.json` tani lidhet me EAS owner `artin1` dhe project ID-në `dde0d9a0-c95a-43a5-8f46-b1e87e29f96c`, të krahasuar me app config të APK-së së suksesshme.
- Root README përmban referencën e plotë të API-së sipas OpenAPI 3.1 dhe setup-in për backend, ambient, migrime, mobile dhe APK.
- U shtua matrica e kërkesave të profesorit me prova dhe ndarje mes dokumentimit të ekipit dhe kontrolleve të përsëritura në workspace.
- Shënimet e Android-it dhe release candidate u përditësuan që të përshkruajnë artefaktin real dhe rezultatet aktuale.
- Rregullimi i backend-it llogarit datën e nisjes së zakonit në zonën kohore të zakonit; testi i regresionit dhe suita e plotë backend kaluan 22/22.

## Verifikimet dhe hapat e mbetur

Shih [auditin e plotë](COMPREHENSIVE-AUDIT-2026-12-22.md), [matricën e kërkesave të profesorit](PROFESSOR-REQUIREMENTS-AUDIT.md) dhe [checklist-in e Android/Play](PLAY-STORE-READINESS.md). TypeScript, lint, Expo Doctor 20/20, Expo install check, eksportet Android/iOS/web dhe testet backend 22/22 kaluan në këtë përditësim. `npm audit` nuk gjeti gjetje high/critical sipas pragut të komandës, por raportoi 36 moderate pa fix të pajtueshëm të ofruar nga npm. Release për Play kërkon AAB të ri nga konfigurimi final, kontroll të certifikatës së nënshkrimit, API HTTPS në EAS, verifikim të PostgreSQL/RLS dhe prova në pajisje reale.
