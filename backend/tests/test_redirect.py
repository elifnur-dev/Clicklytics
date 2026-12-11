from app import cache
from app.cache import get_cache_client
from app.database import get_session_factory
from app.main import app
from app.models import Click
from tests.conftest import BrokenRedis, TestingSessionLocal


def test_redirect_302_and_click_tracking(client, auth_headers, db_session):
    created = client.post(
        "/api/links",
        json={"url": "https://example.com/target"},
        headers=auth_headers,
    ).json()
    code = created["short_code"]

    response = client.get(
        f"/{code}",
        headers={
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
            "Referer": "https://www.instagram.com/clicklytics/",
        },
        follow_redirects=False,
    )
    assert response.status_code == 302
    assert response.headers["location"] == "https://example.com/target"

    links = client.get("/api/links", headers=auth_headers).json()
    assert links[0]["click_count"] == 1

    clicks = db_session.query(Click).filter(Click.link_id == created["id"]).all()
    assert len(clicks) == 1
    assert clicks[0].device_type == "mobile"
    assert "Safari" in clicks[0].browser
    assert clicks[0].referrer == "instagram.com"


def test_redirect_nonexistent_code_returns_404(client):
    response = client.get("/missing1", follow_redirects=False)
    assert response.status_code == 404


def test_redirect_uses_redis_cache_on_second_request(
    client, auth_headers, fake_redis
):
    created = client.post(
        "/api/links",
        json={"url": "https://example.com/cached"},
        headers=auth_headers,
    ).json()
    code = created["short_code"]

    session_calls = {"count": 0}

    def counting_session_factory():
        session_calls["count"] += 1
        return TestingSessionLocal()

    app.dependency_overrides[get_session_factory] = lambda: counting_session_factory

    first = client.get(f"/{code}", follow_redirects=False)
    assert first.status_code == 302
    assert fake_redis.store[f"link:{code}"] == "https://example.com/cached"
    assert fake_redis.expirations[f"link:{code}"] == 86400
    assert fake_redis.set_calls == 1
    # 1 DB session for foreground lookup + 1 DB session for background click recording
    assert session_calls["count"] == 2

    second = client.get(f"/{code}", follow_redirects=False)
    assert second.status_code == 302
    assert second.headers["location"] == "https://example.com/cached"
    assert fake_redis.set_calls == 1
    # Only +1 DB session (background click write); 0 foreground DB lookups
    assert session_calls["count"] == 3


def test_redirect_gracefully_degrades_when_redis_is_down(client, auth_headers):
    created = client.post(
        "/api/links",
        json={"url": "https://example.com/resilient"},
        headers=auth_headers,
    ).json()
    code = created["short_code"]

    app.dependency_overrides[get_cache_client] = lambda: BrokenRedis()

    response = client.get(f"/{code}", follow_redirects=False)
    assert response.status_code == 302
    assert response.headers["location"] == "https://example.com/resilient"


def test_cache_helpers_gracefully_handle_broken_redis():
    broken = BrokenRedis()
    assert cache.get_url("abc1234", client=broken) is None
    assert cache.set_url("abc1234", "https://example.com", client=broken) is None
    assert cache.delete_url("abc1234", client=broken) is None
