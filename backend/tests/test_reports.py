from datetime import date

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from transactions.models import Expense, Income

User = get_user_model()
URL = "/api/reports/"


@pytest.fixture
def alice(db):
    return User.objects.create_user(email="alice@example.com", password="Str0ng-pass-123")


@pytest.fixture
def api(alice):
    client = APIClient()
    client.force_authenticate(alice)
    return client


@pytest.fixture
def sample(alice, db):
    bob = User.objects.create_user(email="bob@example.com", password="Str0ng-pass-123")
    Income.objects.create(user=alice, source="salary", amount=1000, date=date(2026, 9, 1))
    Income.objects.create(user=alice, source="salary", amount=1000, date=date(2026, 10, 1))
    Income.objects.create(user=alice, source="freelancing", amount=500, date=date(2026, 10, 15))
    Expense.objects.create(user=alice, category="food", amount=300, date=date(2026, 9, 10))
    Expense.objects.create(user=alice, category="bills", amount=200, date=date(2026, 10, 2))
    Expense.objects.create(user=alice, category="food", amount=100, date=date(2026, 10, 2))
    Expense.objects.create(user=alice, category="food", amount=50, date=date(2026, 10, 6))  # Tuesday of next week
    Expense.objects.create(user=alice, category="food", amount=777, date=date(2026, 12, 1))  # outside range
    Income.objects.create(user=bob, source="salary", amount=99999, date=date(2026, 10, 1))  # other user
    Expense.objects.create(user=bob, category="food", amount=9999, date=date(2026, 10, 1))  # other user


def get(api, **params):
    return api.get(URL, params)


def test_requires_login(db):
    assert APIClient().get(URL).status_code == 401


def test_monthly_report(api, sample):
    res = get(api, period="monthly", date_from="2026-09-01", date_to="2026-10-31")
    assert res.status_code == 200
    data = res.data

    assert data["totals"] == {
        "income": "2500.00",
        "expenses": "650.00",
        "savings": "1850.00",
        "savings_rate": 74.0,
        "average_expenses": "325.00",
    }
    assert [s["full_label"] for s in data["series"]] == ["September 2026", "October 2026"]
    sep, oct_ = data["series"]
    assert (sep["income"], sep["expenses"], sep["savings"], sep["cumulative_savings"]) == ("1000.00", "300.00", "700.00", "700.00")
    assert (oct_["income"], oct_["expenses"], oct_["savings"], oct_["cumulative_savings"]) == ("1500.00", "350.00", "1150.00", "1850.00")

    assert data["categories"] == [
        {"category": "food", "label": "Food", "total": "450.00", "percent": 69.2},
        {"category": "bills", "label": "Bills", "total": "200.00", "percent": 30.8},
    ]
    assert [s["source"] for s in data["income_sources"]] == ["salary", "freelancing"]


def test_daily_report_fills_empty_days(api, sample):
    data = get(api, period="daily", date_from="2026-10-01", date_to="2026-10-07").data
    assert len(data["series"]) == 7
    by_day = {str(s["start"]): s for s in data["series"]}
    assert by_day["2026-10-02"]["expenses"] == "300.00"
    assert by_day["2026-10-03"]["expenses"] == "0.00"
    assert by_day["2026-10-01"]["label"] == "1 Oct"


def test_weekly_report_groups_by_monday(api, sample):
    data = get(api, period="weekly", date_from="2026-10-01", date_to="2026-10-11").data
    # 1 Oct 2026 is a Thursday -> first week starts Monday 28 Sep
    assert [str(s["start"]) for s in data["series"]] == ["2026-09-28", "2026-10-05"]
    assert data["series"][0]["expenses"] == "300.00"
    assert data["series"][1]["expenses"] == "50.00"
    assert data["series"][0]["full_label"] == "Week of 28 Sep 2026"


def test_empty_range(api, sample):
    data = get(api, period="monthly", date_from="2025-01-01", date_to="2025-02-28").data
    assert data["totals"]["income"] == "0.00"
    assert data["totals"]["savings_rate"] is None
    assert data["categories"] == []
    assert len(data["series"]) == 2


def test_defaults_to_last_six_months(api):
    data = api.get(URL).data
    assert data["period"] == "monthly"
    assert len(data["series"]) == 6


@pytest.mark.parametrize(
    "params",
    [
        {"period": "yearly"},
        {"date_from": "2026-13-01"},
        {"date_from": "2026-10-10", "date_to": "2026-10-01"},
        {"period": "daily", "date_from": "2020-01-01", "date_to": "2026-01-01"},  # too many days
    ],
)
def test_invalid_params(api, params):
    assert api.get(URL, params).status_code == 400
