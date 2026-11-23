# Architecture

```
React SPA (Vite, Tailwind, Recharts, React Router, Axios)
        │  JSON over HTTPS · Authorization: Bearer <JWT access token>
        ▼
Django + Django REST Framework  (/api/…)  · SimpleJWT (access + refresh, rotation + blacklist)
        │
        ▼
PostgreSQL
```

## Backend apps
| App | Responsibility |
|---|---|
| `accounts` | Custom `User` (email login, full name, preferred currency), auth endpoints, password reset, profile |
| `transactions` | `Income` and `Expense` models, CRUD, filtering and search |
| `budgets` | `Budget` model (month + optional category) and budget status |
| `reports` | Dashboard summary and analytics endpoints (aggregation only, no models) |

## Data model
| Model | Fields |
|---|---|
| User | email (unique, login), full_name, currency, is_active, is_staff, date_joined |
| Income | user, source, amount `Decimal(12,2)`, date, description |
| Expense | user, category, amount, date, payment_method, description |
| Budget | user, month (1st day of month), category (null = overall budget), amount — unique per (user, month, category) |

## Key design decisions
- **Data isolation:** every viewset's queryset is filtered by `request.user`; requests for another user's record return 404.
- **Live totals:** totals use database aggregation (`Sum`, `TruncMonth`, …) on every request, so edits/deletes are reflected immediately.
- **Monthly reset:** budgets are stored per month, so there is no scheduled reset job.
- **Config:** all secrets and environment-specific settings come from environment variables (`django-environ`).
- **Email:** console backend in development (reset links print in the server terminal); SMTP in production.

## Frontend structure
```
src/
├── api/         axios instance (+ JWT interceptors)
├── context/     Auth, Theme, Currency
├── components/  layout/ (AppLayout, AuthLayout, Sidebar, MobileNav, ThemeToggle, navItems) · ui/ (Button, Card, StatCard, Input/Select, Modal, EmptyState, PageHeader) · charts (Phase 5)
├── pages/       Login, Register, Forgot/Reset, Dashboard, Income, Expenses, Budgets, Reports, Settings
└── utils/       currency and date formatting
```
