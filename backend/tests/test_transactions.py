from datetime import date, timedelta

from django.utils import timezone

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from transactions.models import Expense, Income

User = get_user_model()


@pytest.fixture
def alice(db):
    return User.objects.create_user(email="alice@example.com", password="Str0ng-pass-123")


@pytest.fixture
def bob(db):
    return User.objects.create_user(email="bob@example.com", password="Str0ng-pass-123")


@pytest.fixture
def api(alice):
    client = APIClient()
    client.force_authenticate(alice)
    return client


def expense_payload(**overrides):
    data = {
        "category": "food",
        "amount": "12.50",
        "date": str(timezone.localdate()),
        "payment_method": "cash",
        "description": "Lunch",
    }
    data.update(overrides)
    return data


# --- CRUD ---

def test_create_expense_belongs_to_current_user(api, alice):
    res = api.post("/api/expenses/", expense_payload(), format="json")
    assert res.status_code == 201
    assert res.data["category_display"] == "Food"
    assert Expense.objects.get(pk=res.data["id"]).user == alice


def test_create_income(api, alice):
    res = api.post(
        "/api/incomes/",
        {"source": "salary", "amount": "3000", "date": str(timezone.localdate())},
        format="json",
    )
    assert res.status_code == 201
    assert res.data["source_display"] == "Salary"
    assert Income.objects.filter(user=alice).count() == 1


def test_update_and_delete_expense(api, alice):
    exp = Expense.objects.create(user=alice, category="food", amount=10, date=timezone.localdate())
    res = api.patch(f"/api/expenses/{exp.id}/", {"amount": "25.00"}, format="json")
    assert res.status_code == 200
    exp.refresh_from_db()
    assert str(exp.amount) == "25.00"

    assert api.delete(f"/api/expenses/{exp.id}/").status_code == 204
    assert not Expense.objects.filter(pk=exp.id).exists()


def test_requires_login(db):
    assert APIClient().get("/api/expenses/").status_code == 401


# --- Users only see their own records ---

def test_user_cannot_see_or_change_other_users_records(api, bob):
    other = Expense.objects.create(user=bob, category="food", amount=99, date=timezone.localdate())
    other_income = Income.objects.create(user=bob, source="salary", amount=500, date=timezone.localdate())

    assert api.get("/api/expenses/").data["count"] == 0
    assert api.get("/api/incomes/").data["count"] == 0
    assert api.get(f"/api/expenses/{other.id}/").status_code == 404
    assert api.patch(f"/api/expenses/{other.id}/", {"amount": "1"}, format="json").status_code == 404
    assert api.delete(f"/api/expenses/{other.id}/").status_code == 404
    assert api.delete(f"/api/incomes/{other_income.id}/").status_code == 404
    assert Expense.objects.filter(pk=other.id).exists()


# --- Validation ---

@pytest.mark.parametrize("amount", ["0", "-5", "abc"])
def test_amount_must_be_positive_number(api, amount):
    res = api.post("/api/expenses/", expense_payload(amount=amount), format="json")
    assert res.status_code == 400
    assert "amount" in res.data


def test_invalid_category_rejected(api):
    res = api.post("/api/expenses/", expense_payload(category="cars"), format="json")
    assert res.status_code == 400
    assert "category" in res.data


def test_invalid_income_source_rejected(api):
    res = api.post("/api/incomes/", {"source": "lottery", "amount": "5", "date": str(timezone.localdate())}, format="json")
    assert res.status_code == 400


@pytest.mark.parametrize("bad_date", ["2026-02-30", "not-a-date", ""])
def test_invalid_date_rejected(api, bad_date):
    res = api.post("/api/expenses/", expense_payload(date=bad_date), format="json")
    assert res.status_code == 400
    assert "date" in res.data


def test_future_date_rejected(api):
    # one day of slack is allowed for timezones ahead of UTC, so use 2 days ahead
    future = str(timezone.localdate() + timedelta(days=2))
    res = api.post("/api/expenses/", expense_payload(date=future), format="json")
    assert res.status_code == 400
    assert "date" in res.data


def test_user_field_cannot_be_overridden(api, alice, bob):
    res = api.post("/api/expenses/", expense_payload(user=bob.id), format="json")
    assert res.status_code == 201
    assert Expense.objects.get(pk=res.data["id"]).user == alice


# --- Filters, search, total ---

def test_filters_search_and_total(api, alice, bob):
    today = timezone.localdate()
    Expense.objects.create(user=alice, category="food", amount=10, date=today, description="Pizza night")
    Expense.objects.create(user=alice, category="food", amount=5, date=today - timedelta(days=40))
    Expense.objects.create(user=alice, category="transport", amount=20, date=today, payment_method="card")
    Expense.objects.create(user=bob, category="food", amount=1000, date=today)  # must never be counted

    res = api.get("/api/expenses/")
    assert res.data["count"] == 3
    assert res.data["total"] == "35.00"

    res = api.get("/api/expenses/", {"category": "food"})
    assert res.data["count"] == 2
    assert res.data["total"] == "15.00"

    res = api.get("/api/expenses/", {"date_from": str(today - timedelta(days=7))})
    assert res.data["count"] == 2

    res = api.get("/api/expenses/", {"payment_method": "card"})
    assert res.data["count"] == 1

    res = api.get("/api/expenses/", {"search": "pizza"})
    assert res.data["count"] == 1

    res = api.get("/api/expenses/", {"min_amount": "10", "ordering": "amount"})
    assert [r["amount"] for r in res.data["results"]] == ["10.00", "20.00"]


# --- Phase 9: stricter limits ---

@pytest.mark.parametrize(
    "amount, message",
    [
        ("12.345", "Use at most 2 decimal places."),
        ("1000000000.01", "Amount is too large (max 1,000,000,000)."),
        ("99999999999999", "Amount is too large (max 1,000,000,000)."),
        ("abc", "Enter a valid amount, e.g. 12.50."),
    ],
)
def test_amount_limits_have_friendly_messages(api, amount, message):
    res = api.post("/api/expenses/", expense_payload(amount=amount), format="json")
    assert res.status_code == 400
    assert res.data["amount"] == [message]


def test_largest_amount_allowed(api):
    assert api.post("/api/expenses/", expense_payload(amount="1000000000"), format="json").status_code == 201


def test_date_before_2000_rejected(api):
    res = api.post("/api/incomes/", {"source": "salary", "amount": "5", "date": "1999-12-31"}, format="json")
    assert res.status_code == 400
    assert res.data["date"] == ["Date must be in the year 2000 or later."]


def test_description_too_long_rejected(api):
    res = api.post("/api/expenses/", expense_payload(description="x" * 256), format="json")
    assert res.status_code == 400
    assert "description" in res.data
