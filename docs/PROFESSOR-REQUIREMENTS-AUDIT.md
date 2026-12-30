# Audit i kërkesave të profesorit

**Përditësuar:** 29 dhjetor 2026  
**Burimi i kërkesave:** `DOREZIMI-DHE-CHECKOFF.md`, `BISEDAT.md`, `EKIPI.md`, `HARTA.md`, `PITCH.md`, `PROGRES.md` dhe `docs/CLASS-CHECKOFF.md`.

Ky audit ndan provat që janë të pranishme në repository nga veprimet që ekipi i ka shënuar si të kryera, por që kërkojnë një llogari të jashtme, historik Git ose demonstrim në pajisje për t'u rivërtetuar. Dokumentacioni nuk trajtohet si zëvendësim për një test real.

## Kërkesat e check-off-it

| Kërkesa | Statusi | Prova dhe verifikimi |
| --- | --- | --- |
| Të zgjidhet Rruga 1 | E dokumentuar | `EKIPI.md` e shënon shprehimisht Rrugën 1. |
| Të përmblidhen tri biseda reale, anonime | Përmbajtja e verifikuar; origjina dokumentohet nga ekipi | `BISEDAT.md` përmban tri përvoja të datuara, pa emra të plotë/numra telefoni, dhe një përmbledhje të përbashkët. Auditi i kodit nuk mund të provojë se intervistat kanë ndodhur jashtë repository-t. |
| Të provohet pitch-i me zë dy herë dhe kronometër | E dokumentuar nga ekipi | `PITCH.md` ka dy prova të shënuara si të kryera; skedar audio/video i provës nuk gjendet në materialet e kontrolluara. |
| Demo Expo Go: listë, detaje sipas ID-së dhe ID që mungon | E pretenduar si e kryer nga ekipi; nuk u përsërit fizikisht | `DOREZIMI-DHE-CHECKOFF.md` e shënon si të treguar. `docs/CLASS-CHECKOFF.md` dokumenton rrugët reale dhe kufijtë. Në këtë verifikim nuk u hap Expo Go në telefon dhe nuk u regjistrua demo e re. |
| Kontrolli i `.env`, token-ëve, materialeve personale dhe `node_modules` në commit | I dokumentuar nga ekipi; historiku aktual nuk mund të inspektohet | `DOREZIMI-DHE-CHECKOFF.md` e shënon kontrollin si të kryer. Workspace-i aktual nuk ka metadata `.git`; prandaj nuk u verifikua përmbajtja e commit-eve ose historiku. Arkiva e re përjashton `.git`, `.env` privat dhe cache/dependency folders; përfshin `.env.example`. |
| Kolegët të njoftohen dhe bashkëpunëtori të shtohet | E dokumentuar nga ekipi; jo e verifikueshme lokalisht | `EKIPI.md` dhe `DOREZIMI-DHE-CHECKOFF.md` përmbajnë deklaratat e ekipit. Gjendja aktuale e GitHub nuk u kontrollua në llogarinë e jashtme. |
| Repository të jetë i arritshëm për vlerësuesin | E dokumentuar nga ekipi; jo e verifikueshme lokalisht | Dokumentet japin URL-në dhe deklarojnë qasje publike ose ftesë. Nuk u konfirmua gjendja e lejeve në GitHub. |
| Materialet e kërkuara të jenë në root | E verifikuar | `EKIPI.md`, `BISEDAT.md` dhe `HARTA.md` ekzistojnë në rrënjë. |
| Commit/push i dorëzimit në `main` | E dokumentuar nga ekipi; nuk mund të rivërtetohet | `DOREZIMI-DHE-CHECKOFF.md` e shënon si të kryer. Pa `.git` nuk ka bazë për të kontrolluar branch-in, SHA ose remote. |

## Kriteret e rrjedhave M0–M3

| Rrjedha | Implementimi që gjendet | Çfarë u verifikua në këtë audit |
| --- | --- | --- |
| M0 — konteksti i agjentit | `AGENTS.md` shpreh qëllimin e PINGO-s dhe kufijtë e produktit. | U lexua dhe u përdor si kriter para ndryshimeve. |
| M1 — Memory lexon të dhëna të llogarisë nga API-ja dhe databaza | `/api/v1/captures`, autentikimi sipas përdoruesit, SQLite testet dhe konfigurimi PostgreSQL/Supabase dokumentohen. | Kontrata u krahasua me OpenAPI të gjeneruar nga aplikacioni. Testet SQLite kaluan; konfigurimi Supabase i klasës nuk u lidh nga ky mjedis. |
| M2 — Add ruan, rifreskon dhe ruan pas rihapjes | `POST /api/v1/captures`, rifreskimi i Memory/Today dhe SecureStore ekzistojnë në implementim. | U verifikuan kodi dhe testet përkatëse. Nuk u bë mbyllje/rihapje fizike në telefon gjatë këtij auditimi. |
| M3 — Today shfaq llogarinë aktive | `GET /api/v1/dashboard` kthen të dhëna të llogarisë; aplikacioni konsumon përgjigjen API. | Kodi dhe OpenAPI u kontrolluan; nuk u bë demonstrim i ri në pajisje. |
| Paketimi Android | Projekti ka Expo/EAS profile dhe identifikues Android të përcaktuar. | Build-i i dhënë në EAS u verifikua `Succeeded`, APK-ja u shkarkua, u kontrollua ZIP-i, SHA-256, package dhe version. Nuk u instalua në telefon real. |

## Përfundimi i këtij kontrolli

Kërkesat origjinale u gjetën në repository dhe nuk u sajuan kritere të reja. Implementimi i API-së, autentikimit, pronësisë, ruajtjes dhe rrjedhave të klasës ka prova në kod/dokumentim dhe testet e backend-it. Disa kritere janë deklarata historike të ekipit dhe nuk mund të certifikohen përsëri pa qasje në GitHub ose pa demonstrim fizik. APK-ja e brendshme ekziston; kjo nuk e bën atë një AAB të publikuar në Play Store dhe nuk provon lidhjen me një host production të API-së.
