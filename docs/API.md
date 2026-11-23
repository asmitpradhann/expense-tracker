# API reference

Base URL (development): `http://localhost:8000/api`

All endpoints require `Authorization: Bearer <access token>` unless marked **public**.
Access tokens last 30 minutes; refresh tokens last 7 days and rotate on each refresh.

## Health
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health/` | public | `{"status": "ok"}` |

## Authentication (`/auth/`)
| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/auth/register/` | public | `email`, `password`, `full_name?` | `201` `{user, access, refresh}` |
| POST | `/auth/login/` | public | `email`, `password` | `200` `{access, refresh}` · `401` wrong credentials |
| POST | `/auth/refresh/` | public | `refresh` | `200` `{access, refresh}` (old refresh is blacklisted) |
| POST | `/auth/logout/` | ✅ | `refresh` | `205` — refresh token blacklisted |
| GET | `/auth/me/` | ✅ | — | `{id, email, full_name, currency, date_joined}` |
| PATCH | `/auth/me/` | ✅ | `full_name?`, `currency?` | updated profile (email is read-only) |
| POST | `/auth/password-reset/` | public | `email` | always `200` (doesn't reveal whether the email exists); emails a link `FRONTEND_URL/reset-password/<uid>/<token>` |
| POST | `/auth/password-reset/confirm/` | public | `uid`, `token`, `new_password` | `200` · `400` invalid/expired/used link or weak password |

**Notes**
- Emails are stored and matched in lowercase.
- Passwords go through Django's validators (min 8 chars, not common, not all numbers, not similar to email/name) and are stored hashed.
- Reset links stop working once the password changes.

Planned: `incomes/`, `expenses/` (Phase 4), `dashboard/summary/` (Phase 5), `budgets/` (Phase 6), `reports/` (Phase 7).
