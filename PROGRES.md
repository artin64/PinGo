# PROGRES · PINGO · JAVA 6

**Data:** 11.11.2026
**Repository:** https://github.com/artin64/PING

## Çka u implementua për JAVA 6

- JWT kërkon subject, skadim dhe session ID aktiv; refresh token-ët ruhen si hash, rrotullohen në përdorim, reuse revokon familjen dhe logout revokon menjëherë edhe access token-in.
- Migrimi Alembic `0006_tenant_rls` aktivizon dhe detyron RLS me policy për çdo tabelë me pronar; konfigurimi i prodhimit ndalet nëse roli i API-së/worker-it mund të anashkalojë RLS.
- API-ja përdor `pingo_api`; worker-i përdor `pingo_worker` me leje të kufizuara dhe kontekst RLS për një pronar. Funksionet e claim-it nxjerrin vetëm ID-të e punëve të njoftimeve.
- Capture, reminders, trips, bookings, checklist, payment history, push devices, audit logs, attachments dhe ZIP export trajtohen me kontrolle pronësie.
- Ngarkimet validohen sipas përmbajtjes dhe madhësisë, ruhen në folder privat sipas llogarisë me leje kufizuese dhe shërbehen vetëm pas autorizimit.
- Fshirja e llogarisë heq të dhënat përmes cascade, sesionet dhe folderin privat të dokumenteve.
- U shtua `backend/tests/test_java6_security.py` për dy llogari, revokim session-esh, CRUD ndërmjet pronarëve, upload privat, eksport ZIP, account deletion, audit logs dhe izolimin e worker-it.

## Verifikimi teknik

- `python -m compileall -q backend/app backend/migrations backend/tests` — kaluar.
- `docker compose config -q` — kaluar; shërbimet nuk u nisën.
- `git diff --check` — kaluar.
- `python -m pytest -q backend/tests` — 16 teste kaluan në verifikimin e datës 09.12.2026: autentikimi/sesionet, izolimi, pagesat, udhëtimet, dokumentet private, eksporti, fshirja, worker-i dhe mjetet e reja të agjentit.
- `alembic upgrade head` — zinxhiri i plotë u aplikua në databazë SQLite të pastër; migrimi PostgreSQL-specific RLS nuk ekzekutohet në SQLite.
- Migrimi dhe startup guard për PostgreSQL/Supabase janë të përfshira; verifikimi i një instance të hostuar kërkon URL-të e ndara të roleve në konfigurimin e backend-it.

## Skema e lidhjes me Supabase

Kontrata e roleve dhe hapat janë te `docs/DEPLOYMENT.md`; auditimi teknik dhe kontrollet janë te `docs/SECURITY-JAVA6.md`. `DATABASE_URL` përdoret vetëm nga API-ja, `WORKER_DATABASE_URL` vetëm nga worker-i, ndërsa `MIGRATIONS_DATABASE_URL` vetëm për migrime.

## Misionet M0–M3

`AGENTS.md` ruan përmbledhjen e idesë; Today dhe Memory lexojnë të dhënat e llogarisë aktive përmes API-së; Add i ruan në PostgreSQL/Supabase sipas `DATABASE_URL`; dashboard rifreskohet pas krijimit të rekordit.

## Përditësimi i agjentit · 09.12.2026

- Today paraqet përmbledhjen kompakte dhe Buddy-n e animuar; animacioni respekton Reduce Motion dhe nuk përdor më skena fotografike që ndërrojnë vetë.
- Ekrani Ask PINGO është lidhur me `POST /api/v1/agent/ask`; mjetet e regjistruara lexojnë përmbledhjen, përkujtesat dhe kujtimet e llogarisë aktive, pastaj lidhin përgjigjen me rekordet burimore.
- Kërkesat për ndryshim ose krijim përmes chat-it refuzohen me udhëzim drejt Add. Agjenti fillestar nuk përdor model gjuhësor dhe nuk ruan historikun pas mbylljes së ekranit.
- Ekrani Ask PINGO mban fushën e shkrimit në fund ndërsa biseda lëviz veçmas; Buddy përdor komponent dhe gjendje të përbashkëta në Today dhe në bisedë.
- Verifikimi i mobile pas përditësimit të varësive përfshiu lint, TypeScript, `expo install --check` dhe eksportet statike Android/iOS. Këto eksporte nuk janë kompajlime native dhe nuk provojnë njoftime push apo funksionim në pajisje reale.
- Testet backend ekzekutohen lokalisht me SQLite; kjo nuk simulon PostgreSQL RLS ose Supabase-in e hostuar. Asnjë shërbim lokalisht nuk u nis gjatë kësaj pune.

## PINGO Buddy · përditësim UI · 09.12.2026

- U shtua një personazh 3D procedural me Three.js dhe Expo GL për Android/iOS, me siluetën, paletën blu/teal, fytyrën e bardhë, kufjet dhe antenën e fletës së referencës.
- Kontrolluesi i përbashkët përcakton 28 poza/shprehje; Today përdor gjendjen reale të ngarkimit, gabimit, përkujtesave dhe përfundimit të konfirmuar, ndërsa Ask PINGO pasqyron kërkesën dhe përgjigjen reale.
- Animacionet e syve, vetullave, kokës, krahëve, gojës dhe antenës kufizohen në afërsisht 30 FPS dhe ndalen me Reduce Motion, në sfond ose në një ekran tjetër. Mesazhet e vogla të bisedës dhe web përdorin figurë të lehtë 2D.
- `npx tsc --noEmit`, `npm run lint`, `npx expo install --check` dhe `git diff --check` kaluan.
- `npx expo export --platform android` dhe `--platform ios` kaluan. Eksportet janë bundle statike, jo instalime native; pamja dhe performanca në pajisje varen nga GPU-ja dhe kërkojnë verifikim fizik.
- Modeli është gjeometri 3D e krijuar në kod dhe e frymëzuar nga figura, jo model i importuar GLB ose kopje piksel-për-piksel e një reference 2D.
