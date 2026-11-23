# Requirements

## Goal
Help individuals record income and expenses, manage monthly budgets, and understand spending through dashboards and reports.

## Functional requirements
| Area | Requirements |
|---|---|
| Authentication | Register, log in, log out, forgot/reset password, secure password hashing; users access only their own data |
| Dashboard | Total income, total expenses, current balance, monthly savings, recent transactions, expense breakdown chart, monthly trend chart |
| Income | Add / edit / delete; source (Salary, Business, Freelancing, Other); amount, date, description |
| Expenses | Add / edit / delete; category (Food, Transport, Shopping, Bills, Education, Entertainment, Health, Other); amount, date, payment method, description; search and filter |
| Budgets | Overall monthly budget and per-category budgets; spending vs budget; warnings when approaching (≥80%) or exceeding (>100%) |
| Reports | Daily / weekly / monthly reports; income vs expense; category analysis; monthly spending; savings trend |
| Settings | Update profile, change password, preferred currency, account management (delete account), light/dark theme |

## Business rules
1. Users can only read or change their own records (enforced in the API, not only the UI).
2. Income and expense amounts must be greater than zero.
3. Transactions require a valid date and a valid category/source.
4. Editing or deleting a transaction is reflected immediately in all totals.
5. Budgets apply to one calendar month; a new month starts fresh.
6. All totals are calculated from database records — nothing hardcoded.

## Non-functional requirements
- Responsive: mobile, tablet, desktop (sidebar on desktop, mobile navigation on small screens).
- Clean, minimal, consistent design; light and dark mode.
- Secure: JWT authentication, hashed passwords, secrets in environment variables.
