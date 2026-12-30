# PINGO

**Never Miss What Matters.** PINGO is a private memory and follow-through app: save useful information, find it later, and turn dates you have reviewed into reminders.

## Deployment

- **Production API:** https://pingo-443g.onrender.com
- **Health Check:** https://pingo-443g.onrender.com/api/v1/health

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

## API reference

PINGO uses a versioned FastAPI service. The application contract below is generated from the backend's current OpenAPI 3.1 schema and route implementation: **39 paths and 58 HTTP operations**. The canonical live contract is available at `GET /openapi.json`; interactive Swagger UI is at `/docs` when the API is running.

### Architecture and base URL

The Expo SDK 58 mobile application (React Native and TypeScript) sends JSON or multipart requests to the FastAPI backend. The backend validates input with Pydantic, authenticates accounts, enforces owner-scoped access, and persists through SQLAlchemy/Alembic to PostgreSQL (Docker Compose or managed PostgreSQL such as Supabase). SQLite is available for direct local development and API tests. The phone never receives database credentials or provider secrets.

`EXPO_PUBLIC_API_URL` is the **origin** of the API, without `/api/v1`; the mobile client appends that versioned prefix. Local defaults are `http://localhost:8000` for host development, `http://10.0.2.2:8000` for the Android emulator, or the development computer's LAN origin for a physical phone. Release builds require an HTTPS origin. The production API is deployed at https://pingo-443g.onrender.com. The live health endpoint is https://pingo-443g.onrender.com/api/v1/health. Configure https://pingo-443g.onrender.com as EXPO_PUBLIC_API_URL in the EAS production environment before making a release build.
### Endpoint inventory

Every path below includes the `/api/v1` prefix. Path IDs are UUID strings. Except for health, register, login, refresh and logout, send `Authorization: Bearer <access_token>`. Refresh and logout authenticate with the refresh token in their JSON body.

#### Health, authentication and account

| Method | Path | Parameters / request body | Success response |
| --- | --- | --- | --- |
| GET | `/api/v1/health` | None; public | `200` health object |
| POST | `/api/v1/auth/register` | JSON `RegisterIn` | `201 SessionOut` |
| POST | `/api/v1/auth/login` | JSON `LoginIn`; public | `200 SessionOut` |
| POST | `/api/v1/auth/refresh` | JSON `RefreshIn` | `200 SessionOut` |
| POST | `/api/v1/auth/logout` | JSON `RefreshIn` | `204`, empty body |
| GET | `/api/v1/me` | None | `200 UserOut` |
| PATCH | `/api/v1/me` | JSON `UserUpdate` | `200 UserOut` |
| DELETE | `/api/v1/me` | JSON `DeleteAccountIn` | `204`, empty body |
| GET | `/api/v1/me/export` | None | `200 application/zip` download |

#### Dashboard, memory, search and PINGO Agent

| Method | Path | Parameters / request body | Success response |
| --- | --- | --- | --- |
| GET | `/api/v1/dashboard` | None | `200` dashboard object |
| POST | `/api/v1/captures` | JSON `CaptureCreate` | `201 CaptureOut` |
| GET | `/api/v1/captures` | Query: `q` optional text (max 200 chars), `kind` optional `note\|link\|screenshot\|document`, `include_archived` optional boolean (default `false`) | `200 CaptureOut[]` |
| POST | `/api/v1/captures/upload` | Multipart: required `file`; optional `title`; optional `note` (max 50,000 chars) | `201 CaptureOut` |
| GET | `/api/v1/captures/{capture_id}` | Path: `capture_id` | `200 CaptureOut` |
| PATCH | `/api/v1/captures/{capture_id}` | Path: `capture_id`; JSON `CaptureUpdate` | `200 CaptureOut` |
| DELETE | `/api/v1/captures/{capture_id}` | Path: `capture_id` | `204`, empty body |
| POST | `/api/v1/captures/{capture_id}/understand` | Path: `capture_id`; no body | `200 CaptureOut` |
| GET | `/api/v1/captures/{capture_id}/attachment` | Path: `capture_id` | `200` original attachment bytes |
| GET | `/api/v1/search` | Required query `q` (1–200 chars) | `200` keyword search object |
| GET | `/api/v1/search/semantic` | Required query `q` (2–500 chars); optional `top_k` integer, 1–50 (default `30`) | `200` semantic search object |
| POST | `/api/v1/agent/ask` | JSON `AgentAskIn` | `200` agent answer object with source references |

#### Goals, projects, tasks and habits

| Method | Path | Parameters / request body | Success response |
| --- | --- | --- | --- |
| GET | `/api/v1/life/goals` | Query `include_archived` boolean, default `false` | `200 LifeGoalOut[]` |
| POST | `/api/v1/life/goals` | JSON `LifeGoalCreate` | `201 LifeGoalOut` |
| PATCH | `/api/v1/life/goals/{goal_id}` | Path `goal_id`; JSON `LifeGoalUpdate` | `200 LifeGoalOut` |
| DELETE | `/api/v1/life/goals/{goal_id}` | Path `goal_id` | `204`, empty body |
| GET | `/api/v1/life/projects` | Query `include_archived` boolean, default `false` | `200 LifeProjectOut[]` |
| POST | `/api/v1/life/projects` | JSON `LifeProjectCreate` | `201 LifeProjectOut` |
| PATCH | `/api/v1/life/projects/{project_id}` | Path `project_id`; JSON `LifeProjectUpdate` | `200 LifeProjectOut` |
| DELETE | `/api/v1/life/projects/{project_id}` | Path `project_id` | `204`, empty body |
| GET | `/api/v1/life/projects/{project_id}/tasks` | Path `project_id`; query `include_archived` boolean, default `false` | `200 LifeProjectTaskOut[]` |
| POST | `/api/v1/life/projects/{project_id}/tasks` | Path `project_id`; JSON `LifeProjectTaskCreate` | `201 LifeProjectTaskOut` |
| PATCH | `/api/v1/life/project-tasks/{task_id}` | Path `task_id`; JSON `LifeProjectTaskUpdate` | `200 LifeProjectTaskOut` |
| DELETE | `/api/v1/life/project-tasks/{task_id}` | Path `task_id` | `204`, empty body |
| GET | `/api/v1/life/habits` | Query `include_archived` boolean, default `false` | `200 HabitOut[]` |
| POST | `/api/v1/life/habits` | JSON `HabitCreate` | `201 HabitOut` |
| PATCH | `/api/v1/life/habits/{habit_id}` | Path `habit_id`; JSON `HabitUpdate` | `200 HabitOut` |
| DELETE | `/api/v1/life/habits/{habit_id}` | Path `habit_id` | `204`, empty body |
| GET | `/api/v1/life/habits/{habit_id}/check-ins` | Path `habit_id`; query `days` integer, 1–90 (default `30`) | `200 HabitCheckInOut[]` |
| POST | `/api/v1/life/habits/{habit_id}/check-ins` | Path `habit_id`; JSON `HabitCheckInCreate` | `200 HabitCheckInOut` |

#### Reminders, payments and notifications

| Method | Path | Parameters / request body | Success response |
| --- | --- | --- | --- |
| POST | `/api/v1/reminders` | JSON `ReminderCreate` | `201 ReminderOut` |
| GET | `/api/v1/reminders` | Query `kind` optional (`deadline\|payment\|appointment\|trip`); `include_completed` boolean, default `false` | `200 ReminderOut[]` |
| PATCH | `/api/v1/reminders/{reminder_id}` | Path `reminder_id`; JSON `ReminderUpdate` | `200 ReminderOut` |
| POST | `/api/v1/reminders/{reminder_id}/snooze` | Path `reminder_id`; query `minutes` integer, 15–10,080 (default `1440`) | `200 ReminderOut` |
| POST | `/api/v1/reminders/{reminder_id}/complete` | Path `reminder_id`; JSON `ReminderCompleteIn` | `200 ReminderOut` |
| GET | `/api/v1/payments/overview` | None | `200` payment overview object |
| PUT | `/api/v1/push/devices` | JSON `PushDeviceIn` | `200` device registration object |
| DELETE | `/api/v1/push/devices/{device_id}` | Path `device_id` | `204`, empty body |
| GET | `/api/v1/notifications/status` | Query `device_id` optional, 8–100 chars | `200` notification status object |

#### Trips and bookings

| Method | Path | Parameters / request body | Success response |
| --- | --- | --- | --- |
| GET | `/api/v1/trips` | Query `include_archived` boolean, default `false` | `200 TripOut[]` |
| POST | `/api/v1/trips` | JSON `TripCreate` | `201 TripOut` |
| GET | `/api/v1/trips/{trip_id}` | Path `trip_id` | `200 TripOut` |
| PATCH | `/api/v1/trips/{trip_id}` | Path `trip_id`; JSON `TripUpdate` | `200 TripOut` |
| DELETE | `/api/v1/trips/{trip_id}` | Path `trip_id` | `204`, empty body |
| POST | `/api/v1/trips/{trip_id}/bookings` | Path `trip_id`; JSON `TripBookingCreate` | `201 TripBookingOut` |
| DELETE | `/api/v1/trips/{trip_id}/bookings/{booking_id}` | Path `trip_id`, `booking_id` | `204`, empty body |
| POST | `/api/v1/trips/{trip_id}/checklist` | Path `trip_id`; JSON `TripChecklistCreate` | `201 TripChecklistOut` |
| PATCH | `/api/v1/trips/{trip_id}/checklist/{item_id}` | Path `trip_id`, `item_id`; JSON `TripChecklistUpdate` | `200 TripChecklistOut` |
| DELETE | `/api/v1/trips/{trip_id}/checklist/{item_id}` | Path `trip_id`, `item_id` | `204`, empty body |

### Request-body fields

`*` marks required fields. Optional fields may be omitted; PATCH bodies need at least one supported field, and fields that cannot be cleared reject explicit `null`. The exact generated definitions, constraints, enum values and response models are always available from `/openapi.json`.

| Schema | JSON/form fields and rules |
| --- | --- |
| `RegisterIn` | `email*` email; `password*` 10–128 chars |
| `LoginIn` | `email*` email; `password*` 1–128 chars |
| `RefreshIn` | `refresh_token*` 32–128 chars |
| `DeleteAccountIn` | `password*` 1–128 chars; password is checked before deletion |
| `UserUpdate` | `timezone` optional IANA timezone string (1–64); `ai_external_consent` optional boolean; at least one field |
| `AgentAskIn` | `message*` nonblank, 1–1,000 chars |
| `CaptureCreate` | `title*` 1–160; `kind` `note\|link` (default `note`); `body` up to 50,000 (default empty); `source_url` optional HTTP(S) URL |
| `CaptureUpdate` | `title` 1–160; `body` up to 50,000; `status` `active\|archived`; one or more fields |
| Upload form | `file*` PDF/PNG/JPEG/WebP; `title` optional; `note` up to 50,000 chars |
| `ReminderCreate` | Optional `capture_id`, `trip_id`; `title*` 1–160; `note` up to 4,000; `kind` `deadline\|payment\|appointment\|trip`; `due_at*` offset-aware ISO 8601; optional `amount` 0–9,999,999,999.99 and `currency` 3 chars; `recurrence` `none\|weekly\|monthly\|yearly` (recurrence only for payments); `reminder_offsets_minutes` 1–5 unique values from 0 to 525,600 (default `[1440,60]`) |
| `ReminderUpdate` | Optional `title`, `note`, `due_at`, `status` (`active\|archived`), `recurrence`, `amount`, `currency`, `reminder_offsets_minutes`; same constraints as create where applicable; at least one field |
| `ReminderCompleteIn` | `due_at*` offset-aware ISO 8601 occurrence time |
| `TripCreate` | `title*`, `destination*` 1–160; `starts_at*`, `ends_at*` offset-aware ISO 8601; `timezone*` IANA zone; `notes` up to 5,000; end must follow start |
| `TripUpdate` | Optional trip fields `title`, `destination`, `starts_at`, `ends_at`, `timezone`, `notes`, `status` (`active\|archived`); at least one field |
| `TripBookingCreate` | `kind*` `flight\|hotel\|transport\|other`; `title*`; optional `capture_id`, `confirmation_reference`, offset-aware `departure_at` / `arrival_at`, corresponding timezones, `from_location`, `to_location`; `notes` up to 4,000 |
| `TripChecklistCreate` | `title*`; `category` `documents\|booking\|packing\|preparation\|other` (default `preparation`) |
| `TripChecklistUpdate` | `completed*` boolean |
| `LifeGoalCreate` / `LifeGoalUpdate` | Create: `title*` 1–160, `description` up to 5,000 (default empty), optional `target_date`, `priority` 1–5 (default 3). Update permits those fields and `status` `active\|paused\|completed\|archived`; at least one field |
| `LifeProjectCreate` / `LifeProjectUpdate` | Create: `title*`, `description` (up to 5,000), optional `goal_id`, `starts_on`, `due_date` (cannot precede start). Update permits those and `status` `active\|paused\|completed\|archived`; at least one field |
| `LifeProjectTaskCreate` / `LifeProjectTaskUpdate` | Create: `title*` and optional `due_date`. Update: optional `title`, `due_date`, `status` `open\|done\|archived`; at least one field |
| `HabitCreate` / `HabitUpdate` | Create: `title*` 1–160, `description` up to 3,000, `frequency` `daily\|weekly` (default daily), `target_per_week` 1–7 (default 7), optional `starts_on` date (defaults to today in the habit's `timezone`), optional `reminder_time` `HH:mm`, `timezone` (default UTC). Update permits those fields and `status` `active\|archived`; at least one field |
| `HabitCheckInCreate` | `day` date (default today); `completed` boolean (default true); `note` up to 500 chars |
| `PushDeviceIn` | `device_id*` 8–100; `expo_push_token*` valid Expo token, 20–255; `platform*` `android\|ios`; `show_details` boolean (default false) |

### Authentication and response shapes

Registration and login are public; refresh/logout use a refresh token in the JSON body. All other listed endpoints use an access token in the `Authorization` header. Access tokens last 15 minutes by default; refresh sessions last 30 days by default, are stored hashed, rotate on refresh, and detect/revoke reuse. Passwords are Argon2-hashed. Record ownership comes from the authenticated subject, never from a client-provided owner field; unknown and non-owned records are returned as `404`.

The API returns the declared JSON model on successful JSON routes, arrays for collection routes, an empty body for `204`, and a file stream for attachment/export downloads. Core response shapes are `SessionOut { access_token, refresh_token, token_type, user }`, `UserOut { id, email, timezone, ai_external_consent }`, `CaptureOut { id, title, kind, body, extracted_text, category, summary, entities, date_suggestions, ai_provider, source_url, original_filename, content_type, ocr_status, status, attachment_url, created_at, updated_at }`, `ReminderOut { id, capture_id, trip_id, title, note, kind, due_at, amount, currency, recurrence, recurrence_timezone, reminder_offsets_minutes, payment_state, status, confirmed_at, completed_at }`, and `TripOut { id, title, destination, starts_at, ends_at, timezone, notes, status, bookings, checklist, created_at, updated_at }`.

Other typed responses are `LifeGoalOut { id, title, description, target_date, priority, status, project_count, task_count, completed_task_count, created_at, updated_at }`, `LifeProjectOut { id, goal_id, title, description, starts_on, due_date, status, task_count, completed_task_count, created_at, updated_at }`, `LifeProjectTaskOut { id, project_id, title, due_date, status, position, completed_at, created_at, updated_at }`, `HabitOut { id, title, description, frequency, target_per_week, starts_on, reminder_time, timezone, status, done_today, completed_last_7_days, created_at, updated_at }`, `HabitCheckInOut { id, habit_id, day, completed, note, created_at, updated_at }`, `TripBookingOut { id, trip_id, capture_id, kind, title, confirmation_reference, departure_at, arrival_at, departure_timezone, arrival_timezone, from_location, to_location, notes, created_at }`, and `TripChecklistOut { id, trip_id, title, category, completed, completed_at, created_at }`. Dashboard objects contain `today`, `needs_attention`, `upcoming`, `upcoming_trips`, `recent_captures`, `suggested_actions`. Keyword search contains `captures`, `reminders`, `trips`; semantic search adds `provider` and `model`. Payment overview contains `month`, `upcoming`, `month_paid`, `history`. Agent answers contain `request_id`, `state`, `verified`, `tool`, `message`, `sources`, `completed_at`; notification status contains `push_devices`, `pending`, `failed`, `current_device_registered`.

Example registration request (use a new test account and never commit a real password):

```json
{
  "email": "student@example.com",
  "password": "replace-with-a-private-test-password"
}
```

Representative response contract (the tokens and identifiers below are illustrative, not credentials or seeded application data):

```json
{
  "access_token": "<redacted-access-token>",
  "refresh_token": "<redacted-refresh-token>",
  "token_type": "bearer",
  "user": {
    "id": "00000000-0000-4000-8000-000000000001",
    "email": "student@example.com",
    "timezone": "Europe/Warsaw",
    "ai_external_consent": false
  }
}
```

Create a note and an explicitly confirmed reminder with the returned access token:

```http
POST /api/v1/captures HTTP/1.1
Authorization: Bearer <access-token>
Content-Type: application/json
```

```json
{
  "title": "Vehicle document",
  "kind": "note",
  "body": "Check the renewal date in the original document."
}
```

```json
{
  "id": "00000000-0000-4000-8000-000000000002",
  "title": "Vehicle document",
  "kind": "note",
  "body": "Check the renewal date in the original document.",
  "extracted_text": "",
  "category": "general",
  "summary": "",
  "entities": [],
  "date_suggestions": [],
  "ai_provider": null,
  "source_url": null,
  "original_filename": null,
  "content_type": null,
  "ocr_status": "not_needed",
  "status": "active",
  "attachment_url": null,
  "created_at": "2026-12-29T10:00:00Z",
  "updated_at": "2026-12-29T10:00:00Z"
}
```

```http
POST /api/v1/reminders HTTP/1.1
Authorization: Bearer <access-token>
Content-Type: application/json
```

```json
{
  "title": "Review vehicle document date",
  "kind": "deadline",
  "due_at": "2027-01-15T09:00:00+01:00",
  "capture_id": "00000000-0000-4000-8000-000000000002",
  "reminder_offsets_minutes": [1440, 60]
}
```

```json
{
  "id": "00000000-0000-4000-8000-000000000003",
  "capture_id": "00000000-0000-4000-8000-000000000002",
  "trip_id": null,
  "title": "Review vehicle document date",
  "note": "",
  "kind": "deadline",
  "due_at": "2027-01-15T08:00:00Z",
  "amount": null,
  "currency": null,
  "recurrence": "none",
  "recurrence_timezone": "UTC",
  "reminder_offsets_minutes": [1440, 60],
  "payment_state": "upcoming",
  "status": "active",
  "confirmed_at": "2026-12-29T10:00:00Z",
  "completed_at": null
}
```

### HTTP status and error format

| Status | Meaning in this API |
| --- | --- |
| `200` | Successful read or update; some create operations such as habit check-in also use 200 |
| `201` | Resource created (registration, captures, reminders, trips and related records) |
| `204` | Successful delete/logout with no response body |
| `401` | Missing, expired, invalid or revoked session; invalid login credentials |
| `403` | Password confirmation failed or external AI consent is required |
| `404` | Record/attachment missing or not owned by the current account |
| `409` | Duplicate account, token/device conflict, stale reminder or invalid state transition |
| `413` | Upload exceeds the configured request/file limit (20 MiB by default) |
| `415` | Unsupported, corrupt or invalid attachment format |
| `422` | Pydantic or business-rule validation error (including date/time-zone rules) |
| `429` | Process-local rate limit exceeded: 8/minute on auth and AI routes; 180/minute on other routes |
| `500` | Unexpected server error; account-deletion cleanup can report a retry-needed cleanup error after account removal |
| `503` | Configured AI provider unavailable or unable to complete the requested analysis |

FastAPI error responses use JSON such as `{"detail":"Session expired. Sign in again."}`; request validation returns `{"detail":[{"type":"...","loc":[...],"msg":"...","input":"..."}]}`. Exact detail text can vary by validation or route. For multi-process deployment, replace the built-in per-process limiter with a shared gateway or rate-limit store.

### Backend setup, environment and migrations

For the Compose stack:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

This starts PostgreSQL, a migration job, FastAPI, notification worker and mobile web service. API health is at `http://localhost:8000/api/v1/health`; docs are at `http://localhost:8000/docs`. The `.env.example` values are local development placeholders only.

For direct backend development, use Python 3.13 in `backend/`, install `requirements.txt`, then run:

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

Server variables are `PINGO_ENVIRONMENT`, `JWT_SECRET`, `DATABASE_URL`, `MIGRATIONS_DATABASE_URL`, `WORKER_DATABASE_URL`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `PINGO_API_PASSWORD`, `PINGO_WORKER_PASSWORD`, `PINGO_API_BIND_HOST`, `CORS_ORIGINS`, `ACCESS_TOKEN_MINUTES`, `REFRESH_TOKEN_DAYS`, `PRIVATE_UPLOAD_ROOT`, `MAX_UPLOAD_BYTES`, `EXPO_PUSH_ACCESS_TOKEN`, `NOTIFICATION_POLL_SECONDS`, `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `SEMANTIC_SEARCH_PROVIDER`, `SEMANTIC_SEARCH_MODEL`, `SEMANTIC_SEARCH_URL`, `GEMINI_MODEL` and `GEMINI_API_KEY`. The mobile client reads `EXPO_PUBLIC_API_URL`; notifications can also read the optional `EXPO_PUBLIC_EAS_PROJECT_ID` if no EAS project ID is available through Expo config. Database URLs, JWT/provider/push credentials remain server-side. Configure PostgreSQL roles and Supabase with [the deployment guide](docs/DEPLOYMENT.md#supabase-postgresql-for-the-phone-demonstration).

Alembic migrations are in `backend/migrations/versions/`. `alembic upgrade head` applies the schema before API startup; Compose uses a one-shot migration service. For local SQLite development the backend can initialize a local database when `DATABASE_URL` is not set. Production PostgreSQL roles, tenant RLS and migration-owner configuration are described in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/SECURITY-JAVA6.md](docs/SECURITY-JAVA6.md).

### Mobile client API configuration

The mobile API client reads `EXPO_PUBLIC_API_URL`, adds `/api/v1`, attaches the bearer access token, and uses refresh-session rotation after an expired access token. The Expo environment variable is public client configuration and must never contain passwords, database URLs, signing keys or AI credentials. Example development setup:

```powershell
Copy-Item mobile/.env.example mobile/.env.local
# Set EXPO_PUBLIC_API_URL to an address reachable by the chosen device.
Set-Location mobile
npm ci
npx expo start
```

### Android internal APK

The supplied EAS build [`00aa7351-7a76-4bf2-9dc7-6be361c8a020`](https://expo.dev/accounts/artin1/projects/pingo/builds/00aa7351-7a76-4bf2-9dc7-6be361c8a020) completed successfully as an **internal distribution APK**. The downloaded artifact is [PINGO-1.0.0-android-internal.apk](releases/android/PINGO-1.0.0-android-internal.apk), 108,228,815 bytes, SHA-256 `6745ce85eba86c6f95bbd02d5532231ca8e868801a0e6912b42cd868d0bcb03b`. APK manifest inspection confirmed package `com.pingo.mobile`, `versionCode=1`, and `versionName=1.0.0`; the APK ZIP integrity check passed. This is an installable internal APK, not a Play Store AAB or a public release. It has not been installed on a physical Android device in this verification environment.

Build configuration is in `mobile/app.json` and `mobile/eas.json`: `preview` and `production-apk` output internal APKs; `production` outputs an Android App Bundle. EAS project owner and project ID now match the supplied EAS build. A new build uses the currently configured EAS environment; configure and verify the deployed HTTPS API origin there before expecting sign-in and synchronization against a hosted backend. See [the Android release checklist](docs/PLAY-STORE-READINESS.md).

## Professor requirements and audit evidence

The source requirements are recorded in `DOREZIMI-DHE-CHECKOFF.md`, with product evidence in `EKIPI.md`, `BISEDAT.md`, `HARTA.md`, `PITCH.md` and `docs/CLASS-CHECKOFF.md`. The requirement-by-requirement comparison, including what is documented by the team versus independently verified from this workspace, is in [docs/PROFESSOR-REQUIREMENTS-AUDIT.md](docs/PROFESSOR-REQUIREMENTS-AUDIT.md). The final audit and release evidence are in [docs/COMPREHENSIVE-AUDIT-2026-12-22.md](docs/COMPREHENSIVE-AUDIT-2026-12-22.md), [docs/PLAY-STORE-READINESS.md](docs/PLAY-STORE-READINESS.md) and [docs/RELEASE-CANDIDATE-STATUS.md](docs/RELEASE-CANDIDATE-STATUS.md).
