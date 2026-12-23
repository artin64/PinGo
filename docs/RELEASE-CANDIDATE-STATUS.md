# Gjendja e Release Candidate

## Ripunimi vizual i Buddy-t

- Web dhe karta kryesore përdorin pozat origjinale me cilësi të lartë nga referenca e dhënë, me lidhje të qartë mes 34 gjendjeve të Buddy-t dhe 20 pozave të ilustrimit.
- Pozat marrin animacion të lehtë me lëvizje në boshtin Y, ngritje dhe animim të shkallës; animacioni ndalet kur ekrani është i fshehur ose pajisja kërkon lëvizje të reduktuar.
- Rig-u Three.js në celular ruan pamjen e tij 3D, me rrjeta më të lëmuara dhe hije kontakti të vendosur pas karakterit.
- Karta Today u ridizenjua rreth Buddy-t dhe paleta e aplikacionit u afrua me marinën dhe cianin e identitetit PINGO.
- TypeScript dhe lint kaluan pas ndryshimeve; Expo eksportoi bundle web dhe Android. Pamja ende nuk është audituar me screenshot interaktiv sepse mjedisi nuk lejon nisjen e shërbimit lokal.
- Nuk është shtuar model artistik Blender/GLB; animacioni në web përdor pozen e renderuar me lëvizje perspektive, ndërsa rig-u procedural 3D mbetet aktiv në pamjet e vogla native.

Ky ZIP përmban source-in e përditësuar të PINGO-s dhe konfigurime për t’i vazhduar testet e ndërtimit. **Nuk është APK/AAB dhe nuk është i gatshëm për publikim në Play Store.**

## Puna e përfunduar në këtë version

- Goals, projects, project tasks, habits dhe check-ins: tabela, migrime, API të mbrojtura sipas llogarisë, eksport dhe ekranet bazë mobile.
- Sugjerime në Today, maksimumi tri, të nxjerra nga reminders reale, hapat e projekteve që afrohen dhe zakonet e pakryera.
- Semantic search opsional për captures me Ollama lokale, cache sipas përmbajtjes, cosine ranking, konfigurim të kufizuar te shërbimet lokale dhe RLS për vectors. Shërbimi është i çaktivizuar si parazgjedhje.
- Përmirësime në CRUD-in e hapave të projekteve dhe dokumentim të konfigurimit, API-së dhe kufijve të release-it.
- Compose tashmë përfshin edhe shërbimin `mobile-web` në `http://localhost:8081`, bashkë me API-në dhe PostgreSQL.

## Verifikimet që kaluan

- 22 teste backend kaluan; përfshijnë izolimin sipas llogarisë, gjendjen e regjistrimit push sipas pajisjes, kërkim semantik me embedder të simuluar dhe migrim të pastër SQLite deri te `0008_capture_embeddings`.
- Python compileall, TypeScript `tsc --noEmit` dhe Expo lint kaluan.
- Expo eksportoi bundle JS për Android, iOS dhe web. Android: 1,783 module / 5.7 MB Hermes; iOS: 1,719 module / 5.5 MB Hermes. Këto nuk janë native builds.

## Pengesat para publikimit

- Docker named pipe nuk lejonte nisjen e Docker/PostgreSQL. Migrimet, rolet e ndara dhe RLS duhet të provohen në PostgreSQL real.
- `docker compose config --quiet` kaloi; `docker compose up -d --build` u refuzua nga lejet e Docker Desktop named pipe.
- Mjedisi nuk ka Android SDK/ADB, Blender ose pajisje reale. Nuk u ndërtua APK/AAB dhe nuk u mat Buddy në telefon.
- Dev serveri Expo u refuzua nga politika lokale e nisjes së proceseve; nuk u krye screenshot audit ndërveprues për çdo ekran.
- Semantic search kërkon ndezjen e Ollama dhe instalimin e `embeddinggemma` në server. Këto nuk u ekzekutuan.
- Arkiva ChatWidget nuk kishte licencë të dukshme në root dhe nuk përmbante Worker URL/client ID; nuk u integrua ose u quajt shërbim i konfiguruar.
- Mungojnë EAS project/app identifiers, production API, signing dhe Google Play Console credentials. Family sharing, widgets, email/calendar, shqip/gjermanisht dhe billing/entitlements nuk janë implementuar.

Për statusin e plotë sipas tri udhëzimeve shiko [INSTRUCTIONS-COMPLIANCE-AUDIT.md](INSTRUCTIONS-COMPLIANCE-AUDIT.md). Për checklist-in teknik të Android shiko [PLAY-STORE-READINESS.md](PLAY-STORE-READINESS.md).

## Auditi i plotë — 22 dhjetor 2026

- `pytest`: 22 kaluan. `compileall`, TypeScript, Expo lint dhe Expo Doctor (20/20 kontrolle) kaluan.
- `expo export --platform all`: kaloi për Android, iOS dhe web; bundle-t Hermes ishin 5.7 MB për Android dhe 5.5 MB për iOS. Kjo nuk krijon APK/AAB.
- U rregullua kontrolli i njoftimeve push: aplikacioni tani verifikon tokenin e kësaj pajisjeje për llogarinë aktive dhe ruan njoftimet lokale kur tokeni mungon.
- `expo install --check` u ndal nga EPERM gjatë shkrimit te cache-i `C:\Users\krasn\.expo`; `docker compose config --quiet` doli me kod 0, por Docker daemon nuk ishte i arritshëm për PostgreSQL/RLS.
- U përditësuan nëntë paketa sipas Expo SDK 58 dhe kontrolli i fundit `expo install --check` kaloi. `npm audit --omit=dev` ende raporton 15 të larta dhe 2 të moderuara; sugjerimi automatik përfshin ulje të papajtueshme të Expo-s dhe nuk u zbatua.
- Projekti nuk ka Android package ID, iOS bundle ID, EAS project ID ose URL prodhimi. Nuk u provua build native, nënshkrim, pajisje reale ose publikim; release mbetet i bllokuar.

Shiko [auditin e plotë të 22 dhjetorit](COMPREHENSIVE-AUDIT-2026-12-22.md) dhe [checklist-in e Play Store](PLAY-STORE-READINESS.md).
