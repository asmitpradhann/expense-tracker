# Development log

## 2026-11-23 — Phase 0 & 1: Planning and project setup

**Built**
- Requirements, architecture and API docs; README with setup steps.
- Backend: Python virtual environment (`backend/.venv`, Python 3.10), Django 5.2 + DRF, SimpleJWT, django-filter, CORS, django-environ, psycopg 3. Apps: `accounts`, `transactions`, `budgets`, `reports`.
- Settings read from `backend/.env` (template: `.env.example`); PostgreSQL via `DATABASE_URL`.
- Custom `User` model (email login, full name, currency) created now, because Django requires the custom user model before the first migration.
- `/api/health/` endpoint + pytest test.
- Frontend: Vite + React 19, Tailwind CSS v4 (class-based dark mode, primary colour tokens), React Router, Axios client, placeholder page that checks the API connection.

**Decisions**
- Own git repo in `expense-tracker/` (the previous git root was the whole home folder).
- Email backend = console in development; SMTP at deployment.

**Open items**
- PostgreSQL service must be started and the `expense_tracker` database created before `migrate` (see README).

**Next:** Phase 2 — UI shell (layout, sidebar, mobile nav, theme toggle, shared components).
