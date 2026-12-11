# Clicklytics API Sözleşmesi

Giriş gerektiren isteklerde başlık: `Authorization: Bearer <token>`.
Hata cevapları `{"detail": "..."}` biçimindedir.

| Metot | Yol | Gövde / Cevap | Durum Kodları |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | `{email, password}` (şifre en az 8 karakter) → `{id, email}` | 201, 409, 422 |
| POST | `/api/auth/login` | `{email, password}` → `{access_token, token_type: "bearer"}` | 200, 401 |
| POST | `/api/links` | `{url, custom_code: null}` → link nesnesi | 201, 401, 422 |
| GET | `/api/links` | Kullanıcının linkleri, en yeni önce | 200, 401 |
| DELETE | `/api/links/{id}` | — | 204, 401, 403, 404 |
| GET | `/{short_code}` | `Location` başlığıyla yönlendirme | 302, 404 |
| GET | `/api/links/{id}/stats?days=7\|30` | İstatistik nesnesi | 200, 401, 403, 404 |
| GET | `/api/stats/top` | En çok tıklanan 5 link | 200, 401 |
| GET | `/health` | `{status: "ok"}` | 200 |

## Link Nesnesi

```json
{
  "id": 1,
  "short_code": "a7Kx2Qp",
  "short_url": "http://localhost:8000/a7Kx2Qp",
  "original_url": "https://example.com/very/long/path",
  "click_count": 42,
  "created_at": "2026-12-11T10:00:00Z"
}
```

## İstatistik Nesnesi

```json
{
  "link_id": 12,
  "total_clicks": 42,
  "daily": [{"date": "2026-12-01", "clicks": 5}],
  "devices": {"mobile": 25, "desktop": 15, "tablet": 2},
  "browsers": {"Chrome": 30, "Safari": 8},
  "referrers": {"instagram.com": 20, "direct": 22}
}
```

- `daily` listesinde tıklama olmayan günler de `clicks: 0` ile yer alır.
- `referrer` boşsa `"direct"` yazılır.
