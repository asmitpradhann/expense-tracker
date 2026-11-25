# API reference

Base URL (development): `http://localhost:8000/api`

All endpoints require `Authorization: Bearer <access token>` unless marked **public**.
Access tokens last 30 minutes; refresh tokens last 7 days and rotate on each refresh.

## Errors (all endpoints)
Every error is JSON:

| Status | Body | When |
|---|---|---|
| `400` | `{"<field>": ["message", ...]}` or `{"detail": "..."}` | Validation failed — field errors use the field's name (`amount`, `date`, `password`, …) |
| `401` | `{"detail": "..."}` | Missing / expired / invalid token, or wrong login |
| `404` | `{"detail": "Not found."}` | Record doesn't exist **or belongs to another user**; unknown `/api/` URL |
| `409` | `{"detail": "This conflicts with data that already exists..."}` | Rare database conflict (e.g. two identical budgets created at the same moment) |
| `429` | `{"detail": "Too many attempts. Please wait N seconds and try again."}` | Rate limit hit |
| `500` | `{"detail": "Something went wrong on our side. Please try again."}` | Unexpected server error (details go to the server log only) |

**Rate limits** (per IP address): login 10/minute · register 10/hour · password reset (request + confirm together) 5/hour. Set `NUM_PROXIES=1` in production on Render so the real client IP is used.

**Amounts** (incomes, expenses, budgets): greater than 0, at most 1,000,000,000, at most 2 decimal places. **Dates**: not before 2000-01-01.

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
| PATCH | `/auth/me/` | ✅ | `full_name?`, `currency?` | updated profile (email is read-only; currency must be in `/auth/currencies/`) |
| POST | `/auth/change-password/` | ✅ | `current_password`, `new_password` | `200` `{detail, access, refresh}` — all old refresh tokens (every device) are blacklisted; use the new tokens · `400` wrong current / weak / same password |
| POST | `/auth/delete-account/` | ✅ | `password` | `204` — deletes the user and all their incomes, expenses and budgets; tokens are blacklisted · `400` wrong password |
| GET | `/auth/currencies/` | public | — | `[{code, name}]` — currencies allowed for `currency` in `PATCH /auth/me/` |
| POST | `/auth/password-reset/` | public | `email` | always `200` (doesn't reveal whether the email exists); emails a link `FRONTEND_URL/reset-password/<uid>/<token>` |
| POST | `/auth/password-reset/confirm/` | public | `uid`, `token`, `new_password` | `200` · `400` invalid/expired/used link or weak password |

**Notes**
- Emails are stored and matched in lowercase.
- Passwords go through Django's validators (min 8 chars, not common, not all numbers, not similar to email/name) and are stored hashed.
- Reset links stop working once the password changes. A successful reset also logs out every device.
- Password errors are returned on the password field (`password` / `new_password`), not as general errors.
- After a password change, access tokens already issued stay valid until they expire (max 30 min); refresh tokens stop working immediately.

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

**Validation:** `amount` > 0 (max 2 decimals); `date` must be a real date and not in the future (the server allows 1 day of slack for timezones ahead of UTC); choice fields must be one of the values above; `description` ≤ 255 chars.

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

## Dashboard
| Method | Path | Description |
|---|---|---|
| GET | `/dashboard/summary/` | Everything the dashboard shows, calculated from the user's records on every request |

Response:
```json
{
  "total_income": "2500.00",          // all time
  "total_expenses": "420.50",
  "balance": "2079.50",               // income - expenses, all time
  "this_month": { "month": "2026-11", "income": "2500.00", "expenses": "420.50", "savings": "2079.50" },
  "recent_transactions": [            // newest 5, incomes and expenses mixed
    { "id": 3, "type": "expense", "label": "Bills", "amount": "300.00", "date": "2026-11-24", "description": "" }
  ],
  "category_breakdown": [             // this month's expenses per category, biggest first
    { "category": "bills", "label": "Bills", "total": "300.00" }
  ],
  "monthly_trend": [                  // last 6 months incl. this one, oldest first; empty months are 0
    { "month": "2026-06", "label": "Jun 2026", "income": "0.00", "expenses": "0.00", "savings": "0.00" }
  ]
}
```

## Budgets (`/budgets/`)
A budget is a spending limit for **one calendar month**. `category: ""` is the overall budget (all expenses); otherwise one of the expense categories. Each new month starts with no budgets (monthly reset); use `copy` to bring last month's forward.

| Method | Path | Description |
|---|---|---|
| GET | `/budgets/?month=2026-11` | List budgets (all months if `month` is omitted). Not paginated |
| POST | `/budgets/` | `{month: "YYYY-MM", category: "" \| "<category>", amount}` → `201` |
| GET / PATCH / PUT / DELETE | `/budgets/<id>/` | Retrieve / update / delete |
| GET | `/budgets/status/?month=2026-11` | Spending vs budget (default: current month) |
| POST | `/budgets/copy/` | `{from_month, to_month}` → `{copied, skipped}`; budgets already in `to_month` are kept |

**Validation:** amount > 0; month must be `YYYY-MM`; category must be `""` or a valid expense category; only one budget per month + category (`400` with a `category` error otherwise).

**Status response**
```json
{
  "month": "2026-11",
  "warning_percent": 80,
  "budgets": [
    { "id": 4, "category": "food", "category_display": "Food", "amount": "100.00",
      "spent": "125.00", "remaining": "-25.00", "percent": 125.0, "state": "exceeded" }
  ]
}
```
`state`: `ok` (< 80%), `warning` (80–100%), `exceeded` (> 100%). The overall budget's `spent` is all expenses in the month.

## Reports
| Method | Path | Description |
|---|---|---|
| GET | `/reports/?period=monthly&date_from=2026-06-01&date_to=2026-11-25` | Income vs expenses grouped by day / week / month |

**Query parameters:** `period` = `daily` · `weekly` (weeks start Monday) · `monthly` (default); `date_from` / `date_to` as `YYYY-MM-DD` (default: first day of the month 5 months ago → today). At most 400 periods (`400` error otherwise, e.g. a daily report over several years). `date_from` must not be after `date_to`.

Response:
```json
{
  "period": "weekly", "date_from": "2026-11-01", "date_to": "2026-11-25",
  "totals": { "income": "2000.00", "expenses": "75.00", "savings": "1925.00",
              "savings_rate": 96.2,            // % of income saved; null when there is no income
              "average_expenses": "15.00" },   // per day/week/month in the range
  "series": [                                   // every period in the range, empty ones are 0
    { "start": "2026-10-26", "label": "26 Oct", "full_label": "Week of 26 Oct 2026",
      "income": "2000.00", "expenses": "0.00", "savings": "2000.00", "cumulative_savings": "2000.00" }
  ],
  "categories":     [ { "category": "food", "label": "Food", "total": "75.00", "percent": 100.0 } ],
  "income_sources": [ { "source": "salary", "label": "Salary", "total": "2000.00", "percent": 100.0 } ]
}
```
Only transactions inside `date_from`–`date_to` are counted, even when the first/last week extends past them.
