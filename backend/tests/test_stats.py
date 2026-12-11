from datetime import datetime, timedelta, timezone

from app.models import Click


def test_link_stats_7_and_30_days_and_breakdowns(
    client, auth_headers, db_session
):
    created = client.post(
        "/api/links",
        json={"url": "https://example.com/analytics"},
        headers=auth_headers,
    ).json()
    code = created["short_code"]

    # Real click without Referer -> "direct"
    resp1 = client.get(
        f"/{code}",
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36"
        },
        follow_redirects=False,
    )
    assert resp1.status_code == 302

    # Historical click 10 days ago (excluded from 7-day window, included in 30-day window)
    db_session.add(
        Click(
            link_id=created["id"],
            clicked_at=datetime.now(timezone.utc) - timedelta(days=10),
            device_type="tablet",
            browser="Safari",
            referrer="google.com",
        )
    )
    db_session.commit()

    stats_7 = client.get(
        f"/api/links/{created['id']}/stats?days=7", headers=auth_headers
    )
    assert stats_7.status_code == 200
    body_7 = stats_7.json()
    assert body_7["link_id"] == created["id"]
    assert len(body_7["daily"]) == 7
    assert sum(item["clicks"] for item in body_7["daily"]) == 1
    assert any(item["clicks"] == 0 for item in body_7["daily"])
    assert body_7["devices"] == {"desktop": 1}
    assert body_7["browsers"] == {"Chrome": 1}
    assert body_7["referrers"] == {"direct": 1}

    stats_30 = client.get(
        f"/api/links/{created['id']}/stats?days=30", headers=auth_headers
    )
    assert stats_30.status_code == 200
    body_30 = stats_30.json()
    assert len(body_30["daily"]) == 30
    assert sum(item["clicks"] for item in body_30["daily"]) == 2
    assert body_30["devices"] == {"desktop": 1, "tablet": 1}
    assert body_30["referrers"] == {"direct": 1, "google.com": 1}


def test_link_stats_invalid_days_returns_422(client, auth_headers):
    created = client.post(
        "/api/links",
        json={"url": "https://example.com/stats"},
        headers=auth_headers,
    ).json()
    response = client.get(
        f"/api/links/{created['id']}/stats?days=14", headers=auth_headers
    )
    assert response.status_code == 422


def test_link_stats_forbidden_and_not_found(
    client, auth_headers, second_user_headers
):
    created = client.post(
        "/api/links",
        json={"url": "https://example.com/private-stats"},
        headers=auth_headers,
    ).json()

    forbidden = client.get(
        f"/api/links/{created['id']}/stats", headers=second_user_headers
    )
    assert forbidden.status_code == 403

    not_found = client.get("/api/links/99999/stats", headers=auth_headers)
    assert not_found.status_code == 404


def test_top_links_returns_max_5_sorted_descending(
    client, auth_headers, second_user_headers
):
    created_ids = []
    for idx in range(6):
        link = client.post(
            "/api/links",
            json={"url": f"https://example.com/item-{idx}"},
            headers=auth_headers,
        ).json()
        created_ids.append(link)
        for _ in range(idx):
            client.get(f"/{link['short_code']}", follow_redirects=False)

    # Link from another user with high clicks must not appear
    other = client.post(
        "/api/links",
        json={"url": "https://example.com/other-popular"},
        headers=second_user_headers,
    ).json()
    for _ in range(8):
        client.get(f"/{other['short_code']}", follow_redirects=False)

    response = client.get("/api/stats/top", headers=auth_headers)
    assert response.status_code == 200
    top = response.json()
    assert len(top) == 5
    assert [item["click_count"] for item in top] == [5, 4, 3, 2, 1]
    assert all(item["id"] != other["id"] for item in top)


def test_top_links_unauthenticated_returns_401(client):
    response = client.get("/api/stats/top")
    assert response.status_code == 401
