# PINGO implementation map

**Product principle:** PINGO keeps important things findable and helps people act in time.

This map records the existing product surfaces and their data sources so new work extends the working application rather than replacing it with a prototype.

## Mobile surfaces and source of truth

| User surface | Mobile entry point | Server source of truth | Existing behavior |
| --- | --- | --- | --- |
| Today | `mobile/src/app/(app)/index.tsx`, `components/daily-brief.tsx` | `GET /api/v1/dashboard` | Priorities, upcoming items, trips, recent saves, completion and links to the main areas. |
| Memory | `mobile/src/app/(app)/memory/` | `GET /api/v1/captures`, `GET /api/v1/search`, capture detail and attachment routes | Account-scoped archive, filters, source text and private attachments. |
| Add | `mobile/src/app/capture.tsx` | `POST /api/v1/captures`, `POST /api/v1/captures/upload` | Notes, URLs, photos and documents are saved before optional analysis. |
| Money | `mobile/src/app/(app)/money.tsx` | `GET /api/v1/payments/overview`, reminder routes | Payment reminders, recurrence and manually recorded payment history. PINGO does not move money. |
| Life | `mobile/src/app/(app)/life.tsx`, `trips/` and `reminders/` | Trip, checklist and reminder routes | Dates, trips, bookings, checklists and reminder follow-through. |
| Ask PINGO | `mobile/src/app/(app)/agent.tsx` | `POST /api/v1/agent/ask` | Deterministic, authenticated reads from the dashboard, reminders and saved memory; results link to their source records. |
| Settings | `mobile/src/app/(app)/settings.tsx`, `settings/permissions.tsx` | account, export, deletion and notification routes | Session and privacy actions, device permission status, export and account deletion. |

## Backend and data boundaries

- FastAPI route and authorization boundary: `backend/app/main.py`.
- Models and database sessions: `backend/app/models.py`, `backend/app/db.py`.
- Request/response schemas: `backend/app/schemas.py`.
- Authentication and session controls: `backend/app/security.py`.
- PostgreSQL migrations and tenant policies: `backend/migrations/`.
- Durable notification delivery: `backend/app/worker.py` and `backend/app/services/notifications.py`.
- Original files stay private; API authorization and database ownership are checked before reading attachments or exporting them.
- The phone calls FastAPI. Supabase PostgreSQL credentials and AI provider credentials belong only in the backend environment.

## Agent behavior today

The first typed registry exposes three read-only tools: `dashboard.read`, `reminders.list`, and `memory.search`. Tool selection is deterministic, each query uses the authenticated account, returned sources link to existing records, and unsupported write requests are not executed. It does not use a language model, run generated code, or retain chat turns across app restarts. Voice, persistent cross-device conversation, approval-backed write actions and background action plans require separate implementation and verification.

PINGO Buddy is a local UI component, not an external service. Its shared visual states are ready, listening, thinking, processing, needs attention, overdue, success, error and resting. Current screens use only states supported by the actual interaction; no notification claims a task succeeded before the server confirms it.

## Safe extension order

1. Preserve account ownership, existing record IDs and API-backed persistence when adding features.
2. Add any agent write capability as a persisted action with an explicit confirmation step, idempotency, audit event and result verification; do not dispatch it from a free-form model response.
3. Add offline capture only with a durable, account-bound queue, duplicate prevention, visible sync status and safe sign-out behavior.
4. Add speech and native integrations through supported platform APIs, progressive permissions and explicit user activation.
5. Expand localization and accessibility across the full interface before treating translated experiences as release-ready.
6. Validate Supabase RLS against the target PostgreSQL roles and test native notifications on real Android/iOS builds before public deployment.

## Current verification boundary

The repository's automated API suite uses isolated SQLite databases and verifies API ownership and file/export flows; SQLite does not implement PostgreSQL RLS. Android and iOS JavaScript bundles can be exported, but that does not validate native compilation, signing, store configuration, push delivery or physical-device behavior. See `docs/DEPLOYMENT.md` for the deployment gate.
