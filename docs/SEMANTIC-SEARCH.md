# Local semantic search

PINGO provides keyword search by default. Meaning search uses a local Ollama embeddings service; memory text stays on the PINGO server and is sent to the configured Ollama service only. The server refuses remote semantic search hosts.

## Docker Compose

1. In the server's `.env`, set `SEMANTIC_SEARCH_PROVIDER=ollama` and keep `SEMANTIC_SEARCH_URL=http://ollama:11434`.
2. Start the stack with the `ai-local` profile enabled: `docker compose --profile ai-local up --build -d`.
3. Pull the embedding model into Ollama: `docker compose exec ollama ollama pull embeddinggemma`.
4. Restart the API so its provider setting is applied: `docker compose restart api`.
5. Open Memory and select **Meaning**. The first query creates private cached vectors for the account's active captures. Changed notes are re-indexed on their next meaning search.

The embedding model is separate from the chat model. Meaning search only ranks saved captures; it does not generate an answer. Keyword search for reminders and trips remains available in the default mode. If Ollama is stopped or the model is missing, the screen reports that meaning search is unavailable and keyword search keeps working.

## Server configuration

The API needs `SEMANTIC_SEARCH_PROVIDER=ollama`, `SEMANTIC_SEARCH_MODEL=embeddinggemma` (or another model installed in Ollama), and a local `SEMANTIC_SEARCH_URL`. Supported hostnames are `ollama`, `localhost`, `127.0.0.1`, and `::1`. Embeddings and their content hashes are stored in the private, row-level-secured `capture_embeddings` table and are removed with the capture/account.

