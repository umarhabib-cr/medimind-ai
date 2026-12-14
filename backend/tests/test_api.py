from uuid import uuid4

from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["database"] in {"sqlite", "postgresql"}


def test_readiness_endpoint_checks_database():
    with TestClient(app) as client:
        response = client.get("/api/health/ready")
    assert response.status_code == 200
    assert response.json()["status"] == "ready"


def test_protected_conversation_requires_authentication():
    with TestClient(app) as client:
        response = client.get("/api/sessions/test-session-123/messages")
    assert response.status_code == 401


def test_registration_login_and_current_user(monkeypatch):
    from app import main

    monkeypatch.setattr(main, "JWT_SECRET", "test-secret-that-is-long-enough-for-jwt-signing-123")
    email = f"medimind-{uuid4().hex}@example.com"
    with TestClient(app) as client:
        registration = client.post(
            "/api/auth/register",
            json={"email": email, "password": "a-secure-test-password"},
        )
        assert registration.status_code == 201
        token = registration.json()["access_token"]
        assert registration.json()["user"]["email"] == email

        profile = client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert profile.status_code == 200
        assert profile.json()["email"] == email

        login = client.post(
            "/api/auth/login",
            json={"email": email, "password": "a-secure-test-password"},
        )
        assert login.status_code == 200
        assert login.json()["token_type"] == "bearer"


def test_registration_rejects_short_password():
    with TestClient(app) as client:
        response = client.post(
            "/api/auth/register",
            json={"email": f"short-{uuid4().hex}@example.com", "password": "tiny"},
        )
    assert response.status_code == 422


def test_invalid_session_identifier_is_rejected_after_auth(monkeypatch):
    from app import main

    monkeypatch.setattr(main, "JWT_SECRET", "test-secret-that-is-long-enough-for-jwt-signing-123")
    email = f"session-{uuid4().hex}@example.com"
    with TestClient(app) as client:
        registration = client.post(
            "/api/auth/register",
            json={"email": email, "password": "a-secure-test-password"},
        )
        token = registration.json()["access_token"]
        response = client.get(
            "/api/sessions/invalid/messages",
            headers={"Authorization": f"Bearer {token}"},
        )
    assert response.status_code == 422


def test_clear_history_requires_authentication():
    with TestClient(app) as client:
        response = client.delete("/api/sessions/test-session-123/history")
    assert response.status_code == 401



def test_users_cannot_read_another_users_conversation(monkeypatch):
    from app import main

    monkeypatch.setattr(main, "JWT_SECRET", "test-secret-that-is-long-enough-for-jwt-signing-123")
    first_email = f"owner-{uuid4().hex}@example.com"
    second_email = f"other-{uuid4().hex}@example.com"
    with TestClient(app) as client:
        first = client.post(
            "/api/auth/register",
            json={"email": first_email, "password": "a-secure-test-password"},
        ).json()
        second = client.post(
            "/api/auth/register",
            json={"email": second_email, "password": "a-secure-test-password"},
        ).json()

        private_session = f"private-{uuid4().hex[:12]}"
        with main.SessionLocal() as db:
            db.add(main.Conversation(session_id=private_session, user_id=first["user"]["id"]))
            db.commit()

        response = client.get(
            f"/api/sessions/{private_session}/messages",
            headers={"Authorization": f"Bearer {second['access_token']}"},
        )
    assert response.status_code == 404
