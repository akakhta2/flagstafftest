# FlagstaffTest

This repo is being converted from a collection of exported zip archives into a proper source repository for a Social Media Marketing Management SaaS platform.

## Structure

- `backend/` — Django/DRF backend (promoted from an archive)
- `frontend/` — Vite frontend (promoted from an archive)

Historical artifacts are kept under:
- `archives/backend/`
- `archives/frontend/`
- `archives/unknown/`

Workspace-only comparisons/extractions (gitignored):
- `candidates/`

## Getting started (local)

### Backend

Requirements:
- Python 3.10
- Postgres (via `DATABASE_URL`)

```bash
cd backend
pip install pipenv
pipenv install
pipenv run python manage.py migrate
pipenv run python manage.py runserver
```

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

## Notes

The promoted backend/frontend are **best-effort picks** while the “source of truth” is still being validated. See `docs/ARCHIVES_REPORT.md` for the full inventory of archives.
