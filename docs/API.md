# API reference

Base URL (development): `http://localhost:8000/api`

All endpoints require `Authorization: Bearer <access token>` unless marked public.

| Method | Path | Auth | Description | Status |
|---|---|---|---|---|
| GET | `/health/` | public | Health check → `{"status": "ok"}` | ✅ Phase 1 |

Planned (added as each phase is built): `auth/*`, `incomes/`, `expenses/`, `budgets/`, `budgets/status/`, `dashboard/summary/`, `reports/`.
