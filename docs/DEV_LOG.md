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

## 2026-11-24 — Phase 4: Income & Expense management

**Built**
- Backend (`transactions`): `Income` and `Expense` models (choices for source/category/payment method, `Decimal(12,2)` amounts, index on user+date), serializers with validation, user-scoped viewsets with search, filters (type, payment method, date range, amount range), ordering, pagination and a filtered `total`. Registered in Django admin. 16 new tests (29 total).
- Frontend: one shared `TransactionsPage` used by Income and Expenses (config decides labels/fields): filter bar with debounced search, table on desktop / list on phones, record count + total, Previous/Next pagination, add/edit modal (react-hook-form + zod), delete confirmation.
- UI restyle (requested): plainer "hand-made" look — system font, blue primary, 1px gray borders, small radius, no shadows/icon tiles, dark sidebar, "Menu" button navigation on mobile instead of the bottom tab bar. Removed `lucide-react` and Google Fonts.

**Decisions**
- Future dates are rejected (you record money that has already moved).
- `total` comes from the database for all filtered records, so it's correct across pages.
- The `user` is always taken from the token; sending a `user` field is ignored.

**Verified**
- `pytest`: 29 passed (CRUD, other-user 404s, amount/category/date validation, filters, search, total). Frontend builds and lints.

**Next:** Phase 5 — Dashboard (summary endpoint + charts).

## 2026-11-24 — Phase 5: Dashboard

**Built**
- Backend (`reports`): `GET /api/dashboard/summary/` — all-time totals and balance, this month's income/expenses/savings, 5 most recent transactions (incomes + expenses mixed), this month's spending by category, and a 6-month income vs expense trend (empty months filled with 0). Everything is aggregated in the database on each request. 7 new tests (36 total), including "edit/delete changes the totals" and "other users' data is never counted".
- Frontend: Recharts. `MonthlyTrendChart` (grouped bars, income vs expenses, legend + hover tooltip) and `CategoryChart` (horizontal bars, biggest first, with a small table of amount and % underneath). Dashboard page now shows real stat cards, both charts, and the recent transactions list with links to the Income/Expenses pages.

**Decisions**
- Chart colors: income = blue, expenses = orange in every chart (checked with a colour-blind/contrast validator in light and dark mode). Green/red stay for amounts in text.
- Category breakdown uses horizontal bars instead of a pie chart: easier to compare and the labels always fit.
- Fixed a timezone bug from Phase 4: the server runs in UTC, so users ahead of UTC (e.g. Nepal, UTC+5:45) could get "date in the future" for today's date just after midnight. The API now allows 1 day of slack; the form still blocks future dates using the user's own clock.

**Verified**
- `pytest`: 36 passed. Manual API check with sample data against the dev server. Frontend builds; not yet checked in a real browser.

**Next:** Phase 6 — Budgets.

## 2026-11-24 — Phase 6: Budgets

**Built**
- Backend (`budgets`): `Budget` model (user, month = 1st of month, category or "" for overall, amount; unique per user+month+category). CRUD API with `YYYY-MM` months, `status` endpoint (spent / remaining / percent / state per budget), and `copy` endpoint to bring budgets from one month to another. Admin registered. 15 new tests (51 total).
- Frontend: Budgets page with month picker (Prev / Next / month input / "This month"), overall budget + category budgets with progress bars that show state as text as well as colour (OK / Warning / Over budget), add/edit/delete, and "Copy from <previous month>" when a month has no budgets.
- Warnings: dashboard shows red/yellow boxes for budgets that are over or close to the limit this month; saving an expense shows a toast if its category or the overall budget for that month is now at warning/exceeded.

**Decisions**
- Monthly reset is by design: budgets are stored per month, so there's no scheduled job. The copy button avoids re-typing them every month.
- Thresholds: warning from 80%, exceeded above 100% (spending exactly the budget is a warning, not over).
- Overall budget is stored as category "" rather than NULL so the database unique constraint works.

**Verified**
- `pytest`: 51 passed (CRUD, duplicates, validation, status numbers/states, month reset, other users excluded, copy). Frontend builds.

**Next:** Phase 7 — Reports & analytics.

## 2026-11-25 — Phase 7: Reports & analytics

**Built**
- Backend: `GET /api/reports/` with `period` (daily / weekly / monthly) and a date range. Returns totals (income, expenses, savings, savings rate, average spending per period), a series with every period filled in (income, expenses, savings, running total saved), spending by category and income by source with percentages. 10 new tests (61 total).
- Frontend: Reports page with quick ranges (This month / Last 3 months / Last 6 months / This year — each picks a sensible grouping), From/To dates, Daily/Weekly/Monthly switch, 4 stat cards, Income vs Expenses bar chart, "Total saved over time" line chart, category chart + table, income-by-source table, a details table with totals, and CSV download.
- Charts: renamed `MonthlyTrendChart` → `IncomeExpenseChart` so the dashboard and reports share it; added `SavingsChart` (violet line with a dashed zero line).

**Decisions**
- Weeks start on Monday (database `TruncWeek`).
- Limit of 400 periods per report so a daily report over many years can't produce a huge response.
- Savings rate is shown as "-" when there is no income (can't divide by zero).

**Verified**
- `pytest`: 61 passed. Live check against the dev server (weekly report + "range too long" error). Frontend builds; not checked in a real browser yet.

**Next:** Phase 8 — Settings (profile, change password, currency, delete account).

## 2026-11-25 — Phase 8: Settings

**Built**
- Backend (`accounts`): `change-password` (checks current password, logs out all other devices, returns new tokens for this one), `delete-account` (needs password; deletes the user and all their data), `currencies` list (15 currencies) and currency validation on `PATCH /auth/me/`. Password reset now also logs out every device. 12 new tests (73 total).
- Frontend: Settings page with Profile (name, read-only email, currency dropdown with a live example — changing it updates amounts on every page), Change Password, Appearance (dark mode checkbox), and a red Delete Account section (modal needs password + typing DELETE).

**Bugs found and fixed**
- Password-strength errors came back as general `non_field_errors` on register / reset / change password, so forms couldn't show them under the password box. They are now attached to the password field.
- After deleting an account, an old refresh token made `/auth/refresh/` crash with a 500 (user not found). Tokens are now blacklisted before the user is deleted, so it returns 401.

**Decisions**
- Delete account uses `POST` with the password in the body (simpler than a DELETE request with a body).
- Already-issued access tokens stay valid up to 30 minutes after a password change; refresh tokens stop working immediately.

**Verified**
- `pytest`: 73 passed. Frontend builds; not yet checked in a real browser.

**Next:** Phase 9 — Validation & error handling pass.

## 2026-11-25 — Phase 9: Validation & error handling

**Built**
- Backend: custom DRF exception handler — unexpected errors return JSON 500 with a generic message (details only in the server log), database conflicts return 409, rate-limit errors get a friendly "Too many attempts. Please wait N seconds" message; JSON 404 for unknown `/api/` URLs; console logging config.
- Rate limits with `ScopedRateThrottle`: login 10/min, register 10/hour, password reset 5/hour (per IP). `NUM_PROXIES` setting for Render.
- Shared `AmountField` (incomes, expenses, budgets): > 0, ≤ 1,000,000,000, ≤ 2 decimals, friendly messages. Dates/months must be 2000 or later.
- Frontend: same amount/date rules in the zod forms (shared `amountField`), description `maxLength`, date input `min`. `ErrorBoundary` (whole app + per page, resets when you change page) shows "Something went wrong" instead of a blank screen. `OfflineBanner` when the browser loses connection. Axios 15 s timeout. `parseApiError` handles timeouts, no connection, non-JSON 5xx, 403, 404.
- `tests/conftest.py` clears the cache before each test so rate-limit counters don't leak between tests. 14 new tests (87 total).

**Already in place (checked)**
- Double submits: every submit/delete button is disabled while its request is running.
- Users can only reach their own data (404 otherwise) — covered by tests since Phase 4.

**Verified**
- `pytest`: 87 passed. Frontend builds; not yet checked in a real browser.

**Next:** Phase 10 — Testing (frontend tests with Vitest + React Testing Library, Postman collection, full manual run-through).

## 2026-11-25 — Phase 10: Testing

**Built**
- Frontend testing: Vitest 5 + React Testing Library + jsdom (`npm test`). 43 tests: formatting helpers, amount/password rules, `parseApiError`, Login page, route guards, TransactionForm.
- Backend: measured coverage with `pytest-cov` (97% → 99%). Added `test_edge_cases.py` for the gaps it showed: user manager (missing email, superuser), logging out someone else's token, invalid logout token, 409 on database conflict, `__str__` methods. Removed a leftover empty `accounts/tests.py`. 94 backend tests.
- Postman collection (`docs/postman/`) with 33 requests; Register/Login/Refresh save tokens into collection variables automatically.
- `docs/TESTING.md`: how to run everything, what each test file covers, and a manual browser checklist.

**Verified**
- pytest: 94 passed, 99% coverage. Vitest: 43 passed. Frontend builds.
- Replayed the Postman collection against the dev server with a small script (Newman couldn't be downloaded here): all 28 requests returned the expected status; the 5 one-off requests (change password, reset confirm, logout, delete account, forgot password) are covered by pytest instead.

**Still to do by hand**
- Run through the manual checklist in a real browser (layout, charts, mobile view, dark mode) — not possible from this environment.

**Next:** Phase 11 — Deployment (Render + Vercel).

## 2026-11-25 — Small UI tweaks (after Phase 10)

**Changed**
- Light/dark switch is now a sun/moon icon button (sidebar, login pages, mobile top bar next to "Menu", Settings → Appearance).
- Change Password in Settings is collapsed by default ("▸ Show" / "▾ Hide"), with Cancel; closes itself after a successful change. 2 new tests (45 Vitest total).

**Status:** code is ready for deployment. Manual browser checklist (`docs/TESTING.md`) still not done by the user.

**Next:** Phase 11 — Deployment: gunicorn + whitenoise + dj-database-url, prod security settings, `render.yaml`, `NUM_PROXIES=1`, SMTP (Gmail App Password), CORS/CSRF from env; `vercel.json` SPA rewrite + `VITE_API_URL`; `docs/DEPLOYMENT.md`; user creates Render/Vercel accounts, sets env vars, creates superuser on Render.
