import os

os.environ["DATABASE_URL"] = "sqlite:///:memory:"

import pytest
import redis
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.cache import get_cache_client
from app.database import Base, get_db, get_session_factory
from app.main import app


class FakeRedis:
    def __init__(self):
        self.store: dict[str, str] = {}
        self.expirations: dict[str, int] = {}
        self.get_calls = 0
        self.set_calls = 0
        self.delete_calls = 0

    def get(self, key: str):
        self.get_calls += 1
        return self.store.get(key)

    def set(self, key: str, value: str, ex: int | None = None):
        self.set_calls += 1
        self.store[key] = value
        if ex is not None:
            self.expirations[key] = ex

    def delete(self, key: str):
        self.delete_calls += 1
        self.store.pop(key, None)
        self.expirations.pop(key, None)


class BrokenRedis:
    def get(self, key: str):
        raise redis.ConnectionError("Redis is down")

    def set(self, key: str, value: str, ex: int | None = None):
        raise redis.ConnectionError("Redis is down")

    def delete(self, key: str):
        raise redis.ConnectionError("Redis is down")


SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture()
def fake_redis():
    return FakeRedis()


@pytest.fixture()
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db_session, fake_redis):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_session_factory] = lambda: TestingSessionLocal
    app.dependency_overrides[get_cache_client] = lambda: fake_redis

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def register_and_get_headers(
    client: TestClient, email: str = "elif@example.com", password: str = "secret123"
) -> dict[str, str]:
    reg_resp = client.post(
        "/api/auth/register", json={"email": email, "password": password}
    )
    assert reg_resp.status_code == 201
    login_resp = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    assert login_resp.status_code == 200
    token = login_resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def auth_headers(client):
    return register_and_get_headers(client, "elif@example.com", "secret123")


@pytest.fixture()
def second_user_headers(client):
    return register_and_get_headers(client, "sevval@example.com", "secret123")
