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

## 2026-11-23 — Phase 2: UI shell and design system

**Built**
- `ThemeContext`: light/dark mode, saved in localStorage, defaults to the OS setting; Tailwind `dark` class on `<html>`.
- Shared UI components (`src/components/ui`): Button (variants, sizes, loading state), Card, StatCard, Input/Select (label + error, react-hook-form ready), Modal (Escape/backdrop close, bottom sheet on mobile), EmptyState, PageHeader. Toasts via react-hot-toast.
- Layout (`src/components/layout`): desktop sidebar (≥1024px), mobile/tablet top bar + bottom tab bar, AuthLayout for auth screens; nav items defined once in `navItems.js`.
- Pages: dashboard layout preview, placeholders for Income/Expenses/Budgets/Reports/Settings, static Login/Register/Forgot-password forms, 404.
- Routing: `/` → `/dashboard`; auth routes under AuthLayout, app routes under AppLayout.

**Decisions**
- Bottom tab bar (not a hamburger drawer) on mobile so every section is one tap away.
- Inter font from Google Fonts; emerald primary colour tokens defined in `index.css` (`@theme`).
- Added `lucide-react` (icons) and `clsx` (conditional class names).

**Next:** Phase 3 — Authentication (register, login, logout, JWT refresh, forgot/reset password, protected routes).

## 2026-11-24 — Phase 3: Authentication

**Built**
- Backend (`accounts`): register (returns tokens so users are logged in immediately), email login (case-insensitive), token refresh with rotation, logout (blacklists refresh token), `me` (GET/PATCH), forgot password + reset confirm using Django's token generator. 13 pytest tests.
- Frontend: `AuthContext` (restores session on reload, login/register/logout), axios interceptor that refreshes the access token once on 401 and retries, `ProtectedRoute` / `GuestRoute`, Login/Register/Forgot/Reset pages with react-hook-form + zod validation and server error mapping; logout in sidebar and mobile top bar; user name/email in sidebar.

**Decisions**
- Access token kept in memory only; refresh token in localStorage so sessions survive reloads (trade-off accepted for an SPA; access token lifetime kept short at 30 min).
- Password reset always returns the same message, so the endpoint can't be used to discover registered emails.
- Reset page is reachable while signed in or out.

**Verified**
- `pytest`: 13 passed. Manual end-to-end against the dev server: register → CORS preflight → login → `me` → reset email printed to console.

**Next:** Phase 4 — Income & Expense management.
