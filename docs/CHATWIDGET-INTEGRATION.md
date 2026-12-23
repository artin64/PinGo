# ChatWidget AI evaluation

## Supplied package

The supplied archive contains ChatWidget AI v7.28.1: a Cloudflare Worker service (Hono, D1 and Durable Objects), an administrator web app and `chatbot-widget.js`, a browser script mounted into a host webpage. The setup instructions require a deployed Worker, a configured client, a public client ID, provider secrets held by the Worker, and a hosted widget script. The archive did not contain a license file.

## PINGO decision

The widget script is built for browser DOM APIs and an embedded website; it is not a React Native component or a native mobile SDK. The archive also supplied no deployed Worker URL, client ID, Cloudflare database, or provider configuration. Importing the widget into the phone app would not make AI available and would create a second chat/data system separate from PINGO's user-scoped records. No ChatWidget source or dependency was copied into PINGO.

PINGO's existing **Ask PINGO** screen and authenticated `/api/v1/agent/ask` route remain in place. They return account-scoped saved records with source links and restrict the current agent to read-only actions. PINGO's document-analysis provider configuration remains server-side; external processing requires the user's consent. This integration does not represent the existing agent as a general-purpose LLM chat service.

## Needed for a future ChatWidget bridge

If ChatWidget is to replace or supplement Ask PINGO, first deploy and secure its Worker and D1/DO infrastructure, provision a client, confirm its licensing, and implement a native API adapter with account binding, consent, retention and source-data rules. Do not place provider credentials in Expo public configuration. The current PINGO agent should remain the source-backed path for private PINGO records.
