from app.models import User


def test_register_success_and_bcrypt_hash(client, db_session):
    response = client.post(
        "/api/auth/register",
        json={"email": "Elif@Example.com", "password": "strongpassword"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "elif@example.com"
    assert "id" in data
    assert "password" not in data

    user = db_session.query(User).filter(User.email == "elif@example.com").first()
    assert user is not None
    assert user.password_hash != "strongpassword"
    assert user.password_hash.startswith("$2")


def test_register_duplicate_email_returns_409(client):
    payload = {"email": "user@example.com", "password": "password123"}
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    duplicate = client.post("/api/auth/register", json=payload)
    assert duplicate.status_code == 409


def test_register_short_password_returns_422(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "user@example.com", "password": "short"},
    )
    assert response.status_code == 422


def test_register_invalid_email_returns_422(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "not-an-email", "password": "password123"},
    )
    assert response.status_code == 422


def test_login_success_returns_bearer_token(client):
    client.post(
        "/api/auth/register",
        json={"email": "user@example.com", "password": "password123"},
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "user@example.com", "password": "password123"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert isinstance(body["access_token"], str)
    assert len(body["access_token"]) > 10


def test_login_wrong_password_returns_401(client):
    client.post(
        "/api/auth/register",
        json={"email": "user@example.com", "password": "password123"},
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "user@example.com", "password": "wrongpassword"},
    )
    assert response.status_code == 401


def test_login_unknown_user_returns_401(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "missing@example.com", "password": "password123"},
    )
    assert response.status_code == 401
