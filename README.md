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
- **Containerization & Hosting:** Docker Compose, Render (API), Vercel (Frontend)

## Quick Start (Docker)

```powershell
copy .env.example .env
docker compose up --build
```

- Frontend: `http://localhost:5173`
- API Docs (Swagger): `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

## Running Backend Tests Locally

```powershell
cd backend
pytest
```

## Production Deployment (US-12)

### Backend on Render
- Connect this repository to Render using `render.yaml` (or Web Service with root directory `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
- Set environment variables: `DATABASE_URL`, `REDIS_URL`, `SECRET_KEY`, `BASE_URL` (your Render URL), `CORS_ORIGINS` (your Vercel URL).

### Frontend on Vercel
- Import this repository with root directory `frontend`.
- Set environment variables: `VITE_API_URL` (your Render URL) and `VITE_USE_MOCK=false`.
- `frontend/vercel.json` handles React Router SPA rewrites automatically.
