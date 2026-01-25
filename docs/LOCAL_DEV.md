# Local development

## Overview

- Backend: Django + DRF (folder: `backend/`)
- Frontend: Vite + React (folder: `frontend/`)

## Backend setup

### Requirements
- Python 3.10
- Postgres
- (Optional) Redis for Celery

### Steps

```bash
cd backend
cp .env.example .env

# Create a virtualenv via pipenv
pip install pipenv
pipenv install

# DB migrations
pipenv run python manage.py migrate

# Run server
pipenv run python manage.py runserver 8000
```

Environment variables:
- See `backend/.env.example` (minimal required: `SECRET_KEY`, `DEBUG`, `DATABASE_URL`).

## Frontend setup

```bash
cd frontend
cp .env.example .env
pnpm install
pnpm dev
```

Environment variables:
- See `frontend/.env.example` (minimal required: `VITE_API_BASE_URL`).

## Common URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- Admin: http://localhost:8000/admin/
