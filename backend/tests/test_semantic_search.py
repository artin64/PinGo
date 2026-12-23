from datetime import date

from fastapi.testclient import TestClient

from app.models import CaptureEmbedding
from app.services import semantic_search as semantic_module


def register(client: TestClient, email: str) -> dict[str, str]:
    response = client.post("/api/v1/auth/register", json={"email": email, "password": "secure-test-password-42"})
    assert response.status_code == 201, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def capture(client: TestClient, headers: dict[str, str], title: str, body: str) -> dict:
    response = client.post("/api/v1/captures", headers=headers, json={"title": title, "kind": "note", "body": body})
    assert response.status_code == 201, response.text
    return response.json()


def test_semantic_search_ranks_cached_vectors_and_is_private(client: TestClient, monkeypatch) -> None:
    owner_headers = register(client, "semantic-owner@example.com")
    other_headers = register(client, "semantic-other@example.com")
    related = capture(client, owner_headers, "Ocean tide report", "The coast forecast mentions rising water.")
    unrelated = capture(client, owner_headers, "Tax receipt", "Quarterly filing and payment reference.")
    foreign = capture(client, other_headers, "Ocean vacation", "A note about the sea.")

    monkeypatch.setattr(semantic_module, "SEMANTIC_SEARCH_PROVIDER", "ollama")
    monkeypatch.setattr(semantic_module, "SEMANTIC_SEARCH_MODEL", "test-embeddings")
    calls: list[list[str]] = []

    def local_embed(values: list[str]) -> list[list[float]]:
        calls.append(values)
        return [[1.0, 0.0] if any(word in value.casefold() for word in ("ocean", "tide", "sea")) else [0.0, 1.0] for value in values]

    monkeypatch.setattr(semantic_module, "_embed", local_embed)
    result = client.get("/api/v1/search/semantic?q=sea%20conditions", headers=owner_headers)
    assert result.status_code == 200, result.text
    payload = result.json()
    assert [item["id"] for item in payload["captures"]] == [related["id"], unrelated["id"]]
    assert payload["captures"][0]["similarity"] > payload["captures"][1]["similarity"]
    assert all(item["id"] != foreign["id"] for item in payload["captures"])
    assert len(calls) == 2  # query vector and one batched capture vector call

    result = client.get("/api/v1/search/semantic?q=sea%20conditions", headers=owner_headers)
    assert result.status_code == 200
    assert len(calls) == 3  # cached capture vectors; only the query is embedded again

    sessions = client.app.state.test_sessions
    with sessions() as db:
        vectors = list(db.query(CaptureEmbedding).all())
        assert {item.capture_id for item in vectors} == {related["id"], unrelated["id"]}
        assert all(item.owner_id == vectors[0].owner_id for item in vectors)


def test_semantic_search_reports_disabled_provider(client: TestClient) -> None:
    headers = register(client, "semantic-disabled@example.com")
    capture(client, headers, "Private note", "A saved detail.")
    response = client.get("/api/v1/search/semantic?q=detail", headers=headers)
    assert response.status_code == 503
    assert "not configured" in response.json()["detail"]

