# Testing

## 1. Automated tests

### Backend (pytest) — 94 tests, 99% coverage
```bash
cd backend
source .venv/bin/activate
pytest                      # run everything (~20 s)
pytest -v                   # list every test
pytest tests/test_budgets.py
pytest --cov=accounts --cov=transactions --cov=budgets --cov=reports --cov=config --cov-report=term-missing
```
Tests use a temporary database (`test_expense_tracker`) — your real data is never touched.

| File | What it checks |
|---|---|
| `test_auth.py` | register, login, refresh, logout, profile, forgot/reset password |
| `test_transactions.py` | income/expense CRUD, **users only see their own records**, amount/date/category validation, filters, search, totals |
| `test_dashboard.py` | dashboard totals, this month, recent list, category breakdown, 6-month trend, totals change after edit/delete |
| `test_budgets.py` | budget CRUD, duplicates, status (ok/warning/exceeded), **monthly reset**, copy |
| `test_reports.py` | daily/weekly/monthly grouping, empty periods, savings, breakdowns, bad parameters |
| `test_settings.py` | currency, change password (logs out other devices), delete account (removes all data) |
| `test_errors.py` | rate limits, JSON 500/404, field error format |
| `test_edge_cases.py` | user manager, logout edge cases, 409 conflict, `__str__` |

### Frontend (Vitest + React Testing Library) — 43 tests
```bash
cd frontend
npm test            # run once
npm run test:watch  # re-run on save
```
| File | What it checks |
|---|---|
| `utils/format.test.js` | money/date/month formatting (incl. timezone-safe dates) |
| `utils/validation.test.js` | amount and password rules |
| `api/parseApiError.test.js` | turning API errors into messages (400, 403, 429, 5xx, offline, timeout) |
| `pages/auth/Login.test.jsx` | empty form, invalid email, wrong password, successful login → dashboard |
| `components/auth/RouteGuards.test.jsx` | logged-out users go to /login, loading state, logged-in users skip /login |
| `components/transactions/TransactionForm.test.jsx` | required fields, 2-decimal rule, values sent on save, server errors under the right field, edit mode |

Component tests run in **jsdom** (a fake browser). They don't check how things *look* — use the manual checklist for that.

## 2. API testing with Postman
Import `docs/postman/expense-tracker.postman_collection.json` into Postman.
1. Start the backend (`python manage.py runserver`).
2. Run **Auth → Register** (or **Login**) — the tokens are saved into collection variables automatically.
3. Run any other request. If you get `401`, run **Auth → Refresh token**.

Change the `baseUrl` variable to test the deployed API.

## 3. Manual checklist (real browser)
Run `runserver` + `npm run dev`, open http://localhost:5173. Check each item on desktop **and** with the window narrowed to phone width, in light **and** dark mode.

**Auth**
- [ ] Visiting `/dashboard` while logged out goes to `/login`
- [ ] Register with a weak password → error under the password field
- [ ] Register → lands on the dashboard with a welcome toast
- [ ] Log out → log in again (try the email in CAPITALS)
- [ ] Reload the page → still logged in
- [ ] Forgot password → link appears in the Django terminal → reset works → old password no longer works

**Income & Expenses**
- [ ] Add, edit, delete an expense and an income
- [ ] Amount `12.345`, `0`, or a future date → error under the field
- [ ] Search, category, payment method and date filters; "Clear filters"
- [ ] More than 20 records → Previous/Next pages; total covers all pages
- [ ] Phone width shows a list instead of a table

**Dashboard**
- [ ] Totals match the Income/Expenses pages
- [ ] Editing/deleting a transaction changes the dashboard numbers
- [ ] Charts show tooltips on hover; legend visible; readable in dark mode

**Budgets**
- [ ] Add an overall and a Food budget; progress bars and "left/over" text
- [ ] Expense taking Food to ≥ 80% → warning toast; > 100% → "over budget" toast and red box on dashboard
- [ ] Next month has no budgets → "Copy from …" works

**Reports**
- [ ] Each quick range; Daily/Weekly/Monthly switch; custom dates
- [ ] Daily over several years → "range too long" message
- [ ] Download CSV opens correctly in a spreadsheet

**Settings**
- [ ] Change currency → amounts on every page use it
- [ ] Change password → still logged in; old password rejected at login
- [ ] Dark mode checkbox
- [ ] Delete account needs password + "DELETE"; afterwards you're on the login page and can't log in

**Errors**
- [ ] Stop the Django server → pages show "Cannot reach the server"
- [ ] Turn off Wi-Fi → yellow offline bar
- [ ] 11 wrong logins in a minute → "Too many attempts" message
