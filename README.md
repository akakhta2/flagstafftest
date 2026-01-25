# FlagstaffTest (repo cleanup in progress)

This repository currently contains multiple exported zip archives of a Social Media Marketing Management SaaS codebase (backend + frontend). The goal of this repo is to turn those archives into a clean, reproducible source repo.

## Current structure

- `archives/backend/` — Django/DRF backend zips
- `archives/frontend/` — Frontend (Vite-based) zips
- `archives/unknown/` — Anything that couldn’t be confidently classified
- `candidates/` — Workspace for extracted archives (not committed to main product until a “source of truth” is chosen)
- `tools/` — Small helper scripts to inspect/extract archives
- `docs/` — Notes and reports

## Next step

1. Run `python3 tools/report_archives.py` to generate `docs/ARCHIVES_REPORT.md`.
2. Pick a backend + frontend candidate to promote into `/backend` and `/frontend`.

Once the source of truth is selected, the zips can be treated as historical artifacts (or removed entirely).
