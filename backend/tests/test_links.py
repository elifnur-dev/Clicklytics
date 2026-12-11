def test_create_link_success(client, auth_headers):
    response = client.post(
        "/api/links",
        json={"url": "https://example.com/very/long/path", "custom_code": None},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert len(data["short_code"]) == 7
    assert data["short_url"].endswith(f"/{data['short_code']}")
    assert data["original_url"] == "https://example.com/very/long/path"
    assert data["click_count"] == 0
    assert "created_at" in data


def test_create_link_without_token_returns_401(client):
    response = client.post(
        "/api/links",
        json={"url": "https://example.com"},
    )
    assert response.status_code == 401


def test_create_link_invalid_url_returns_422(client, auth_headers):
    response = client.post(
        "/api/links",
        json={"url": "not-a-valid-url"},
        headers=auth_headers,
    )
    assert response.status_code == 422


def test_list_links_newest_first_and_user_scoped(
    client, auth_headers, second_user_headers
):
    first = client.post(
        "/api/links",
        json={"url": "https://example.com/first"},
        headers=auth_headers,
    ).json()
    second = client.post(
        "/api/links",
        json={"url": "https://example.com/second"},
        headers=auth_headers,
    ).json()
    client.post(
        "/api/links",
        json={"url": "https://example.com/other-user"},
        headers=second_user_headers,
    )

    response = client.get("/api/links", headers=auth_headers)
    assert response.status_code == 200
    links = response.json()
    assert [item["id"] for item in links] == [second["id"], first["id"]]


def test_list_links_unauthenticated_returns_401(client):
    response = client.get("/api/links")
    assert response.status_code == 401


def test_delete_link_success_also_evicts_cache(client, auth_headers, fake_redis):
    created = client.post(
        "/api/links",
        json={"url": "https://example.com/delete-me"},
        headers=auth_headers,
    ).json()
    code = created["short_code"]
    fake_redis.set(f"link:{code}", created["original_url"], ex=86400)

    response = client.delete(f"/api/links/{created['id']}", headers=auth_headers)
    assert response.status_code == 204
    assert f"link:{code}" not in fake_redis.store

    listing = client.get("/api/links", headers=auth_headers).json()
    assert listing == []


def test_delete_other_users_link_returns_403(
    client, auth_headers, second_user_headers
):
    created = client.post(
        "/api/links",
        json={"url": "https://example.com/private"},
        headers=auth_headers,
    ).json()

    response = client.delete(
        f"/api/links/{created['id']}", headers=second_user_headers
    )
    assert response.status_code == 403


def test_delete_nonexistent_link_returns_404(client, auth_headers):
    response = client.delete("/api/links/99999", headers=auth_headers)
    assert response.status_code == 404
