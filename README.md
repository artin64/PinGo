# PINGO

**Never Miss What Matters.** PINGO is a private memory and follow-through app: save useful information, find it later, and turn dates you have reviewed into reminders.

## Current working product

- Expo SDK 58, React Native and TypeScript app with Today, Memory, Add, Money and Life navigation, light/dark system themes, email/password sign-in and rotating refresh sessions.
- Private notes, URLs, screenshots/photos and PDFs. Image text recognition uses local Tesseract; PDFs use local text extraction with optional OCR on scanned pages. OCR status is shown, and the original stays attached to the record.
- Optional, user-triggered memory analysis through local Ollama or consent-gated Gemini. Output is schema-validated, quotes must exist in the source, and suggested dates do not create reminders automatically.
- Owner-scoped full-text search across saved items, reminders and trips, with basic natural-language cleanup, synonyms and common relative date windows. Optional Meaning search ranks saved captures with local Ollama embeddings; it is disabled until the server operator configures Ollama.
- A connected PINGO Agent entry point on Today. It can read today's overview, upcoming reminders, and search saved records; answers link to their real source. The first registry is read-only and deterministic, with no generated-code execution or unconfirmed write actions.
- User-confirmed deadlines, appointments and payment reminders; weekly/monthly/yearly recurring payments; manually recorded payment history; custom advance-notice intervals.
- Private goals, projects, due-dated project tasks and daily/weekly habits with check-ins. Today can recommend up to three due reminders, project steps or habit check-ins based on the user's actual records.
- Device-local notifications and a durable Expo Push worker. The app distinguishes local scheduling from a registered remote push device; system permissions and APNs/FCM/EAS setup still determine delivery.
- A Permission Center that reports the current camera and notification status, uses scoped system pickers for photos/files, and does not request unsupported contacts, calendar, location or microphone access.
- Trips with time-zone-aware dates, flight/stay/transport details, saved Memory attachments, preparation checklists and trip reminders. PINGO does not show live flight status.
- Private attachment reads, account-scoped records, audit events, account export and account deletion.
- PostgreSQL/Alembic, Docker Compose and an SQLite option for direct local API development.

## Start the development environment

1. Copy `.env.example` to `.env`. The included credentials are local-only defaults. Change them before sharing the development environment. To use hosted Supabase PostgreSQL, set `DATABASE_URL` in this server-side file; see [the Supabase setup](docs/DEPLOYMENT.md#supabase-postgresql-for-the-phone-demonstration).
2. From the repository root, start PostgreSQL, the API, notification worker and the Expo web app together:

   ```powershell
   docker compose up --build
   ```

   PINGO web: `http://localhost:8081` · API: `http://localhost:8000` · API docs: `http://localhost:8000/docs`.

3. For native Android/iOS development instead of the Docker web UI, stop its web container and start Expo from the host:

   ```powershell
   docker compose stop mobile-web
   Copy-Item mobile/.env.example mobile/.env.local
   Set-Location mobile
   npm ci
   npx expo start
   ```

   Expo Go is sufficient for basic capture and local development flows. Android emulators should use `EXPO_PUBLIC_API_URL=http://10.0.2.2:8000`. For a physical phone, use the computer's LAN address and add the app's web origin to `CORS_ORIGINS` only when web access is needed.

### Optional local AI

Set `AI_PROVIDER=ollama` in `.env`, then start Ollama with the compose profile and download a model:

```powershell
docker compose --profile ai-local up --build
docker compose exec ollama ollama pull qwen2.5:3b
```

The first model download needs an internet connection and disk space. For Gemini, set a server-side `GEMINI_API_KEY`, choose `AI_PROVIDER=gemini`, and require the account holder to enable external AI processing in PINGO privacy settings. The original attachment is not sent by the analysis endpoint; extracted/user-entered text is.

For local semantic Memory search, set `SEMANTIC_SEARCH_PROVIDER=ollama`, enable the same `ai-local` profile, then download the separate embedding model with `docker compose exec ollama ollama pull embeddinggemma`. See [local semantic search](docs/SEMANTIC-SEARCH.md). Chat and embedding models are configured independently.

### Run the API outside Docker

Use Python 3.13, create and activate a virtual environment in `backend`, install `requirements.txt`, then run:

```powershell
alembic upgrade head
uvicorn app.main:app --reload
```

Without `DATABASE_URL`, the API uses a local SQLite database. Tesseract and its English language data must be installed separately for image OCR; PDF text extraction works locally, and scanned PDF pages use Tesseract when available.

## Main journeys

1. **Capture:** Add a note or URL, take/import a photo, or select a PDF. The server confirms the save and reports the OCR/extraction result.
2. **Retrieve:** Search saved source text, reminders and trips in Memory with keyword search, or enable local semantic search to find captures by meaning. Search never generates a record that was not saved.
3. **Verify and act:** Ask the configured AI provider to analyze a saved item, check its source quotes, then enter a reminder yourself. No extracted date is activated automatically.
4. **Track payments:** Set a currency explicitly, choose recurrence and notice offsets, mark a payment paid, and review the recorded history.
5. **Plan a trip:** Add a trip from Life, attach a saved booking/document, add travel details and checklist items, and add a trip reminder.
6. **Control data:** Export the account ZIP or permanently delete the account from Settings.

## Configuration and docs

- `.env.example` — backend and Compose configuration.
- `mobile/.env.example` — public API address and optional EAS project ID.
- [docs/API.md](docs/API.md) — endpoint and data contract summary.
- [docs/PRODUCT.md](docs/PRODUCT.md) — product behavior and current scope.
- [docs/AGENT-IMPLEMENTATION-MAP.md](docs/AGENT-IMPLEMENTATION-MAP.md) — route, API, data-boundary and agent map.
- [docs/PLATFORM-CAPABILITIES.md](docs/PLATFORM-CAPABILITIES.md) — current mobile OS integration support.
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — local setup and production-readiness requirements.
- [docs/COMPREHENSIVE-AUDIT-2026-12-22.md](docs/COMPREHENSIVE-AUDIT-2026-12-22.md) — verified code audit, fixes, validation evidence and release blockers.
- [docs/BUDDY-3D-IMPLEMENTATION.md](docs/BUDDY-3D-IMPLEMENTATION.md) — Buddy 3D rig, states, rendering safeguards and validation.
- [docs/CHATWIDGET-INTEGRATION.md](docs/CHATWIDGET-INTEGRATION.md) — evaluation of the supplied ChatWidget archive and PINGO's current AI boundary.
- [docs/SEMANTIC-SEARCH.md](docs/SEMANTIC-SEARCH.md) — optional private Ollama embeddings setup.
- [docs/PLAY-STORE-READINESS.md](docs/PLAY-STORE-READINESS.md) — EAS Android profiles and remaining Play Store setup.
- [docs/RELEASE-CANDIDATE-STATUS.md](docs/RELEASE-CANDIDATE-STATUS.md) — completed work, verification evidence and release blockers.
- [docs/INSTRUCTIONS-COMPLIANCE-AUDIT.md](docs/INSTRUCTIONS-COMPLIANCE-AUDIT.md) — requirement-by-requirement status against all three supplied prompts.
- [docs/SECURITY-JAVA6.md](docs/SECURITY-JAVA6.md) — authentication, RLS, isolation, files, worker and privacy controls.
- [AGENTS.md](AGENTS.md) — product summary and engineering guardrails for agents.
- [docs/CLASS-CHECKOFF.md](docs/CLASS-CHECKOFF.md) — M0–M3 classroom check-off flows using real records.

## What this build does not claim

This repository is a functional development product, not a store-published commercial service. The UI is currently English-only; locale-aware date/time formatting and user-selected currency are supported, but Albanian/German translations, subscription purchases/entitlements, family sharing, email/calendar/share-sheet ingestion, notification quiet hours and a production object-storage adapter are not implemented. Meaning search requires a configured local Ollama server. Production release still needs a managed deployment, EAS project and app identifiers, push credentials, privacy/support operations, and real Android/iOS verification. See [deployment notes](docs/DEPLOYMENT.md) for the full gate list.
