import io
import json
from datetime import date, datetime, timedelta, timezone
from zipfile import ZipFile

from fastapi.testclient import TestClient


def register(client: TestClient, email: str) -> tuple[dict, dict[str, str]]:
    response = client.post("/api/v1/auth/register", json={"email": email, "password": "secure-test-password-42"})
    assert response.status_code == 201, response.text
    session = response.json()
    return session, {"Authorization": f"Bearer {session['access_token']}"}


def test_goals_projects_tasks_and_habits_are_persisted_and_owner_scoped(client: TestClient) -> None:
    _account_a, headers_a = register(client, "life-a@example.com")
    _account_b, headers_b = register(client, "life-b@example.com")

    goal_response = client.post(
        "/api/v1/life/goals",
        headers=headers_a,
        json={"title": "Run a 10K", "description": "Build up steadily", "priority": 1},
    )
    assert goal_response.status_code == 201, goal_response.text
    goal = goal_response.json()
    assert client.get("/api/v1/life/goals", headers=headers_a).json()[0]["id"] == goal["id"]
    assert client.get("/api/v1/life/goals", headers=headers_b).json() == []
    assert client.patch(f"/api/v1/life/goals/{goal['id']}", headers=headers_b, json={"title": "Taken"}).status_code == 404

    foreign_goal = client.post("/api/v1/life/goals", headers=headers_b, json={"title": "Private goal"}).json()
    assert client.post(
        "/api/v1/life/projects", headers=headers_a,
        json={"title": "Training plan", "goal_id": foreign_goal["id"]},
    ).status_code == 404

    project_response = client.post(
        "/api/v1/life/projects", headers=headers_a,
        json={"title": "Training plan", "goal_id": goal["id"], "due_date": "2030-06-01"},
    )
    assert project_response.status_code == 201, project_response.text
    project = project_response.json()
    task = client.post(
        f"/api/v1/life/projects/{project['id']}/tasks", headers=headers_a,
        json={"title": "Choose a safe route"},
    )
    assert task.status_code == 201, task.text
    assert client.patch(
        f"/api/v1/life/project-tasks/{task.json()['id']}", headers=headers_a, json={"status": "done"}
    ).json()["status"] == "done"
    refreshed_goal = client.get("/api/v1/life/goals", headers=headers_a).json()[0]
    assert refreshed_goal["project_count"] == 1
    assert refreshed_goal["task_count"] == 1
    assert refreshed_goal["completed_task_count"] == 1
    assert client.get(f"/api/v1/life/projects/{project['id']}/tasks", headers=headers_b).status_code == 404

    habit_response = client.post(
        "/api/v1/life/habits", headers=headers_a,
        json={"title": "Walk outside", "frequency": "weekly", "target_per_week": 4, "timezone": "UTC"},
    )
    assert habit_response.status_code == 201, habit_response.text
    habit = habit_response.json()
    assert habit["starts_on"] == datetime.now(timezone.utc).date().isoformat()
    checkin = client.post(
        f"/api/v1/life/habits/{habit['id']}/check-ins", headers=headers_a,
        json={"day": datetime.now(timezone.utc).date().isoformat(), "completed": True},
    )
    assert checkin.status_code == 200, checkin.text
    assert client.get("/api/v1/life/habits", headers=headers_a).json()[0]["done_today"] is True
    assert client.get("/api/v1/life/habits", headers=headers_b).json() == []
    assert client.post(
        f"/api/v1/life/habits/{habit['id']}/check-ins", headers=headers_b,
        json={"completed": True},
    ).status_code == 404

    export = client.get("/api/v1/me/export", headers=headers_a)
    assert export.status_code == 200
    with ZipFile(io.BytesIO(export.content)) as archive:
        payload = json.loads(archive.read("pingo-export.json"))
        life = payload["life_planning"]
        assert [item["id"] for item in life["goals"]] == [goal["id"]]
        assert [item["id"] for item in life["habits"]] == [habit["id"]]


def test_life_planning_rejects_invalid_values_and_dates(client: TestClient) -> None:
    _account, headers = register(client, "life-validation@example.com")
    assert client.post("/api/v1/life/goals", headers=headers, json={"title": "   "}).status_code == 422
    assert client.post(
        "/api/v1/life/projects", headers=headers,
        json={"title": "Bad range", "starts_on": "2030-06-02", "due_date": "2030-06-01"},
    ).status_code == 422
    assert client.post(
        "/api/v1/life/habits", headers=headers,
        json={"title": "Bad timezone", "timezone": "Not/A_Zone"},
    ).status_code == 422
    assert client.post(
        "/api/v1/life/habits", headers=headers,
        json={"title": "Too frequent", "frequency": "weekly", "target_per_week": 8},
    ).status_code == 422


def test_dashboard_suggestions_are_grounded_and_owner_scoped(client: TestClient) -> None:
    _account_a, headers_a = register(client, "suggestions-a@example.com")
    _account_b, headers_b = register(client, "suggestions-b@example.com")
    project = client.post("/api/v1/life/projects", headers=headers_a, json={"title": "Garden", "due_date": (date.today() + timedelta(days=3)).isoformat()}).json()
    task = client.post(f"/api/v1/life/projects/{project['id']}/tasks", headers=headers_a, json={"title": "Plant herbs", "due_date": date.today().isoformat()}).json()
    habit_a = client.post("/api/v1/life/habits", headers=headers_a, json={"title": "Drink water", "timezone": "UTC"}).json()
    weekly = client.post("/api/v1/life/habits", headers=headers_a, json={"title": "Study twice", "timezone": "UTC", "frequency": "weekly", "target_per_week": 2, "starts_on": (date.today() - timedelta(days=7)).isoformat()}).json()
    for offset in (1, 2):
        assert client.post(
            f"/api/v1/life/habits/{weekly['id']}/check-ins", headers=headers_a,
            json={"day": (date.today() - timedelta(days=offset)).isoformat(), "completed": True},
        ).status_code == 200
    habit_b = client.post("/api/v1/life/habits", headers=headers_b, json={"title": "Foreign habit", "timezone": "UTC"}).json()

    actions_a = client.get("/api/v1/dashboard", headers=headers_a).json()["suggested_actions"]
    actions_b = client.get("/api/v1/dashboard", headers=headers_b).json()["suggested_actions"]
    assert {item["target_id"] for item in actions_a} == {task["id"], habit_a["id"]}
    assert all(item["target_type"] in {"project_task", "habit"} for item in actions_a)
    assert {item["target_id"] for item in actions_b} == {habit_b["id"]}
    assert len(actions_a) <= 3 and len(actions_b) <= 3
