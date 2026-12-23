from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient


def register(client: TestClient, email: str) -> dict[str, str]:
    response = client.post("/api/v1/auth/register", json={"email": email, "password": "secure-test-password-42"})
    assert response.status_code == 201
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_agent_reports_empty_account_without_inventing_records(client: TestClient) -> None:
    headers = register(client, "agent-empty@example.com")

    response = client.post("/api/v1/agent/ask", headers=headers, json={"message": "What needs attention today?"})

    assert response.status_code == 200
    result = response.json()
    assert result["state"] == "completed"
    assert result["verified"] is True
    assert result["tool"]["id"] == "dashboard.read"
    assert result["tool"]["risk"] == "read_only"
    assert result["sources"] == []
    assert "Nothing in your saved schedule" in result["message"]


def test_agent_search_and_results_are_isolated_to_authenticated_user(client: TestClient) -> None:
    headers_a = register(client, "agent-owner-a@example.com")
    headers_b = register(client, "agent-owner-b@example.com")
    saved = client.post(
        "/api/v1/captures",
        headers=headers_a,
        json={"title": "Lisbon hotel", "kind": "note", "body": "Blue tile guesthouse confirmation"},
    )
    assert saved.status_code == 201

    own = client.post("/api/v1/agent/ask", headers=headers_a, json={"message": "Find Blue tile guesthouse"})
    other = client.post("/api/v1/agent/ask", headers=headers_b, json={"message": "Find Blue tile guesthouse"})

    assert own.status_code == other.status_code == 200
    assert [source["id"] for source in own.json()["sources"]] == [saved.json()["id"]]
    assert other.json()["sources"] == []
    assert "couldn't find a match" in other.json()["message"]


def test_agent_searches_saved_bill_in_memory_instead_of_only_listing_reminders(client: TestClient) -> None:
    headers = register(client, "agent-bill-search@example.com")
    saved = client.post(
        "/api/v1/captures",
        headers=headers,
        json={"title": "Electricity bill", "kind": "note", "body": "March statement from the local utility"},
    )
    assert saved.status_code == 201

    response = client.post("/api/v1/agent/ask", headers=headers, json={"message": "Find my electricity bill"})

    assert response.status_code == 200
    result = response.json()
    assert result["tool"]["id"] == "memory.search"
    assert result["sources"][0]["id"] == saved.json()["id"]


def test_agent_requires_an_authenticated_account(client: TestClient) -> None:
    response = client.post("/api/v1/agent/ask", json={"message": "What needs attention today?"})

    assert response.status_code == 401


def test_agent_dashboard_uses_real_signed_in_reminders(client: TestClient) -> None:
    headers = register(client, "agent-reminders@example.com")
    due = (datetime.now(timezone.utc) - timedelta(minutes=2)).isoformat()
    created = client.post(
        "/api/v1/reminders",
        headers=headers,
        json={"title": "Renew travel pass", "note": "", "kind": "deadline", "due_at": due},
    )
    assert created.status_code == 201

    response = client.post("/api/v1/agent/ask", headers=headers, json={"message": "Organize my day"})

    assert response.status_code == 200
    result = response.json()
    assert result["tool"]["id"] == "dashboard.read"
    assert result["sources"][0]["id"] == created.json()["id"]
    assert "Renew travel pass" in result["message"]


def test_agent_does_not_claim_unsupported_write_actions(client: TestClient) -> None:
    headers = register(client, "agent-write@example.com")

    response = client.post("/api/v1/agent/ask", headers=headers, json={"message": "Create a reminder for tomorrow"})

    assert response.status_code == 200
    result = response.json()
    assert result["state"] == "unsupported"
    assert result["verified"] is False
    assert result["tool"] is None
    assert result["sources"] == []
    assert "can't create" in result["message"]


def test_agent_does_not_route_payment_creation_to_read_tool(client: TestClient) -> None:
    headers = register(client, "agent-payment-write@example.com")

    response = client.post("/api/v1/agent/ask", headers=headers, json={"message": "Create a payment reminder"})

    assert response.status_code == 200
    assert response.json()["state"] == "unsupported"
