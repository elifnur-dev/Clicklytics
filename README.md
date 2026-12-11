# Clicklytics

Clicklytics is a URL shortener and click analytics MVP built in 2 days using Scrum and XP practices.

## Features

- User registration and JWT authentication
- Short link generation (7-character cryptographically random codes)
- Fast redirection with Redis caching and graceful degradation to PostgreSQL
- Click analytics (daily trends, device types, browsers, referrers, top links)
- Privacy by design: visitor IP addresses are **never** stored

## Tech Stack

- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2, PostgreSQL 16, Redis 7
- **Frontend:** React 18, Vite 5, Tailwind CSS 3, Chart.js
- **Testing & CI:** pytest, httpx, GitHub Actions
- **Containerization:** Docker & Docker Compose

## Quick Start

```powershell
copy .env.example .env
docker compose up --build
```
