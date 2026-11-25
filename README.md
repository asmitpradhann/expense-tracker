# Personal Expense Tracker

A responsive web app for tracking income, expenses, budgets and savings, with dashboards and reports.

**Stack:** React (Vite) + Tailwind CSS + Recharts · Django REST Framework + JWT · PostgreSQL · Vercel + Render

## Project structure
```
expense-tracker/
├── backend/    Django REST API (apps: accounts, transactions, budgets, reports)
├── frontend/   React single-page app
└── docs/       Requirements, architecture, API reference, development log
```

## Local setup

### 1. Database (PostgreSQL)
```bash
brew services start postgresql@14
createdb expense_tracker
```

### 2. Backend
```bash
cd backend
python3 -m venv .venv            # first time only
source .venv/bin/activate        # every new terminal
pip install -r requirements.txt
cp .env.example .env             # then set SECRET_KEY and DATABASE_URL
python manage.py migrate
python manage.py createsuperuser # optional, for /admin
python manage.py runserver       # http://localhost:8000
pytest                           # run backend tests (see docs/TESTING.md)
```

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env             # VITE_API_URL=http://localhost:8000/api
npm run dev                      # http://localhost:5173
npm test                         # run frontend tests
```

## Documentation
- [Requirements](docs/REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API reference](docs/API.md)
- [Testing guide + manual checklist](docs/TESTING.md)
- [Postman collection](docs/postman/expense-tracker.postman_collection.json)
- [Development log](docs/DEV_LOG.md)
