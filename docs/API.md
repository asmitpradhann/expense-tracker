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

## Income (`/incomes/`) and Expenses (`/expenses/`)
Both are standard REST resources, scoped to the logged-in user (another user's record → `404`).

| Method | Path | Description |
|---|---|---|
| GET | `/incomes/` · `/expenses/` | Paginated list (20 per page): `{count, next, previous, results, total}` — `total` is the sum of **all** records matching the filters, not just this page |
| POST | `/incomes/` · `/expenses/` | Create → `201` |
| GET / PUT / PATCH / DELETE | `/incomes/<id>/` · `/expenses/<id>/` | Retrieve / update / delete (`204`) |

**Fields**
- Income: `source` (`salary` · `business` · `freelancing` · `other`), `amount`, `date`, `description?`
- Expense: `category` (`food` · `transport` · `shopping` · `bills` · `education` · `entertainment` · `health` · `other`), `amount`, `date`, `payment_method` (`cash` · `card` · `bank_transfer` · `mobile_wallet` · `other`, default `cash`), `description?`
- Read-only extras: `id`, `source_display` / `category_display` / `payment_method_display`, `created_at`, `updated_at`

**Validation:** `amount` > 0 (max 2 decimals); `date` must be a real date and not in the future; choice fields must be one of the values above; `description` ≤ 255 chars.

**Query parameters (list)**
| Param | Example | Notes |
|---|---|---|
| `search` | `?search=pizza` | matches description |
| `source` / `category` | `?category=food` | |
| `payment_method` | `?payment_method=card` | expenses only |
| `date_from`, `date_to` | `?date_from=2026-11-01&date_to=2026-11-30` | inclusive |
| `min_amount`, `max_amount` | `?min_amount=10` | |
| `ordering` | `?ordering=-amount` | `date`, `amount`, `created_at` (prefix `-` for descending); default newest first |
| `page` | `?page=2` | |

Planned: `dashboard/summary/` (Phase 5), `budgets/` (Phase 6), `reports/` (Phase 7).
