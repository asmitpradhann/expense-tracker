from datetime import date, timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from reports.views import month_start
from transactions.models import Expense, Income

User = get_user_model()
URL = "/api/dashboard/summary/"


@pytest.fixture
def alice(db):
    return User.objects.create_user(email="alice@example.com", password="Str0ng-pass-123")


@pytest.fixture
def api(alice):
    client = APIClient()
    client.force_authenticate(alice)
    return client


def test_month_start_handles_year_boundaries():
    assert month_start(date(2026, 1, 15), 1) == date(2025, 12, 1)
    assert month_start(date(2026, 3, 31), 5) == date(2025, 10, 1)
    assert month_start(date(2026, 12, 5), -1) == date(2027, 1, 1)


def test_requires_login(db):
    assert APIClient().get(URL).status_code == 401


def test_empty_dashboard_returns_zeros(api):
    data = api.get(URL).data
    assert data["total_income"] == "0.00"
    assert data["balance"] == "0.00"
    assert data["this_month"]["savings"] == "0.00"
    assert data["recent_transactions"] == []
    assert data["category_breakdown"] == []
    assert len(data["monthly_trend"]) == 6
    assert all(m["income"] == "0.00" for m in data["monthly_trend"])


def test_totals_breakdown_and_trend(api, alice):
    today = timezone.localdate()
    last_month = month_start(today, 1)

    Income.objects.create(user=alice, source="salary", amount=1000, date=today)
    Income.objects.create(user=alice, source="freelancing", amount=500, date=last_month)
    Expense.objects.create(user=alice, category="food", amount=100, date=today)
    Expense.objects.create(user=alice, category="food", amount=50, date=today)
    Expense.objects.create(user=alice, category="bills", amount=200, date=today)
    Expense.objects.create(user=alice, category="transport", amount=30, date=last_month)

    data = api.get(URL).data

    # all time
    assert data["total_income"] == "1500.00"
    assert data["total_expenses"] == "380.00"
    assert data["balance"] == "1120.00"

    # this month only
    assert data["this_month"] == {
        "month": today.strftime("%Y-%m"),
        "income": "1000.00",
        "expenses": "350.00",
        "savings": "650.00",
    }

    # this month's categories, biggest first; last month's transport is not included
    assert data["category_breakdown"] == [
        {"category": "bills", "label": "Bills", "total": "200.00"},
        {"category": "food", "label": "Food", "total": "150.00"},
    ]

    trend = {m["month"]: m for m in data["monthly_trend"]}
    assert trend[today.strftime("%Y-%m")]["expenses"] == "350.00"
    assert trend[last_month.strftime("%Y-%m")] == {
        "month": last_month.strftime("%Y-%m"),
        "label": last_month.strftime("%b %Y"),
        "income": "500.00",
        "expenses": "30.00",
        "savings": "470.00",
    }
    assert data["monthly_trend"][-1]["month"] == today.strftime("%Y-%m")  # oldest -> newest


def test_recent_transactions_are_mixed_and_newest_first(api, alice):
    today = timezone.localdate()
    for days_ago in range(4):
        Expense.objects.create(user=alice, category="food", amount=10, date=today - timedelta(days=days_ago * 2))
        Income.objects.create(user=alice, source="other", amount=20, date=today - timedelta(days=days_ago * 2 + 1))

    recent = api.get(URL).data["recent_transactions"]
    assert len(recent) == 5
    assert [r["type"] for r in recent] == ["expense", "income", "expense", "income", "expense"]
    assert recent[0]["date"] == today


def test_editing_and_deleting_updates_totals(api, alice):
    exp = Expense.objects.create(user=alice, category="food", amount=100, date=timezone.localdate())
    assert api.get(URL).data["total_expenses"] == "100.00"

    api.patch(f"/api/expenses/{exp.id}/", {"amount": "40"}, format="json")
    assert api.get(URL).data["total_expenses"] == "40.00"

    api.delete(f"/api/expenses/{exp.id}/")
    assert api.get(URL).data["total_expenses"] == "0.00"


def test_other_users_data_not_counted(api, db):
    bob = User.objects.create_user(email="bob@example.com", password="Str0ng-pass-123")
    Income.objects.create(user=bob, source="salary", amount=9999, date=timezone.localdate())
    Expense.objects.create(user=bob, category="food", amount=999, date=timezone.localdate())

    data = api.get(URL).data
    assert data["total_income"] == "0.00"
    assert data["recent_transactions"] == []
    assert data["category_breakdown"] == []
