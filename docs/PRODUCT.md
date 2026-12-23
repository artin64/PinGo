# PINGO product behavior

**Promise:** Never Miss What Matters. PINGO keeps personal information retrievable and helps a person follow through on dates they have checked and confirmed.

## Follow-through lifecycle

**Capture → Understand → Verify → Act → Follow up → Complete.** The current app supports each step as a small, explicit action:

- Capture a note, URL, screenshot/photo or PDF into the personal archive without choosing a category first.
- Extract local OCR/text and optionally ask a configured AI provider for a summary, category, quoted entities and date suggestions.
- Review source text and source quotes. PINGO filters extracted dates/entities unless the quoted text exists in the saved source.
- The user chooses whether to create a payment, deadline, appointment or trip reminder. AI does not activate a date or create a payment automatically.
- Reminders and recurring payments remain in the active list until completed or archived. Marking a payment paid creates a history event and advances a recurring schedule.
- Active reminders can be edited, rescheduled or snoozed. Recurring payments can be edited/rescheduled, but snoozing them is intentionally not available because it would otherwise shift the recurrence anchor.
- Trips group time-zone-aware dates, booking details, saved document references, preparation items and trip reminders.
- Goals group projects; projects group due-dated steps; habits retain date-specific check-ins. Today can surface at most three steps already grounded in the signed-in user's due items and incomplete habit check-ins.
- Keyword search remains available without an AI service. When the server operator enables local Ollama embeddings, Meaning search ranks the user's active saved captures and caches vectors under the same account's RLS boundary.

## Product principles

- Save first; classification can follow.
- Keep the original attachment and OCR text separate from user notes.
- Do not invent prices, amounts, expiry dates, warranties, travel status or reminders.
- Keep externally processed AI off until the account holder opts in; expose analysis as an intentional action.
- Use the user's selected currency; never assume EUR and never show fabricated income, balances or a safe-to-spend number.
- Keep notification status honest: a queued job, Expo acceptance and OS delivery are different states.
- Keep the main navigation at Today, Memory, Add, Money and Life. Trip management lives within Life.
- Treat accessibility labels, readable contrast, touch targets, empty/loading/error states and light/dark palettes as core product behavior.

## PINGO Agent and Buddy foundation

Today includes a compact daily brief and the shared PINGO Buddy character. On iOS and Android the character is built from real Three.js geometry and rendered through Expo GL; the supplied character sheet remains a design reference, not a flat sprite shown in the app. A shared state controller defines 28 facial/pose presets, including attention, overdue, error, success, listening, thinking, sleep and celebration. Today selects its expression from the live dashboard result and confirmed reminder action; Ask PINGO reflects its actual request and response state. Eye, brow, head, wing, beak and antenna transforms animate together. Continuous motion stops when Reduce Motion is enabled, the app is backgrounded, or its screen is hidden. Small transcript avatars and web/context-failure cases use a lightweight illustrated fallback to avoid one graphics context per message.

The native model is a procedural, reference-inspired 3D rig, not an imported artist-authored GLB or a pixel-identical reconstruction of the single 2D reference image. It does not use external AI, transmit the character or user data, or generate speech. Visual output and frame-rate behavior still depend on the physical device's graphics support.

Settings includes a Permission Center for camera and notification state. Photos and PDFs are selected through system pickers. Contacts, calendar, location, and microphone access are not requested because their integrations are not implemented.

The first agent screen is connected to `POST /api/v1/agent/ask`. Its typed registry currently exposes three account-scoped, read-only tools: `dashboard.read`, `reminders.list`, and `memory.search`. Each result identifies the tool, marks the completed read as verified, and links to the underlying saved record. The selection logic is deterministic; it does not send user data to an AI provider, execute generated code, create reminders, or modify personal records. Requests are recorded in the existing account audit log.

The initial chat keeps visible turns in screen memory while that screen stays mounted. It does not yet persist conversation history across app restarts. Voice, speech recognition, text-to-speech, action plans, approval flows for write tools, Buddy customization, and background follow-up are not part of this initial agent slice.

## Current scope

Implemented: memory capture/retrieval, local OCR and PDF text extraction, AI abstraction with source checks, recurring payment records, local and Expo push scheduling paths, trip organization, goals/projects/tasks/habits, deterministic next-step recommendations, optional Ollama semantic capture search, account export/deletion, user-scoped API routes, and the initial read-only agent tools described above.

Still outside this build: operating-system share-sheet ingestion, automatic email/calendar import, OCR beyond English language data, Memory Graph, notification quiet hours and background proactive workflows, routines/milestones, family sharing, income/expense budgets and purchase simulation, subscription purchase/entitlement verification, app translations, email recovery, and live flight data. Semantic search also needs a configured local Ollama service to run.

The first shipped value should be judged by capture speed, retrieval accuracy, source correction rate, reminder reliability and follow-through completion—not the number of AI screens.
