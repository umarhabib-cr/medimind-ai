from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_chat_rejects_blank_message():
    with TestClient(app) as client:
        response = client.post(
            "/api/chat",
            json={"session_id": "test-session-123", "message": "   "},
        )
    assert response.status_code == 422


def test_chat_requires_configured_provider(monkeypatch):
    from app import main

    monkeypatch.setattr(main, "API_KEY", "")
    with TestClient(app) as client:
        response = client.post(
            "/api/chat",
            json={"session_id": "test-session-123", "message": "What is blood pressure?"},
        )
    assert response.status_code == 503
