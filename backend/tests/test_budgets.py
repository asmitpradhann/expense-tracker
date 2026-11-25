from datetime import date

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from budgets.models import Budget
from reports.views import month_start
from transactions.models import Expense

User = get_user_model()
NOV = date(2026, 11, 1)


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


def spend(user, category, amount, day):
    Expense.objects.create(user=user, category=category, amount=amount, date=day)


# --- CRUD + validation ---

def test_create_overall_and_category_budgets(api, alice):
    res = api.post("/api/budgets/", {"month": "2026-11", "category": "", "amount": "1000"}, format="json")
    assert res.status_code == 201
    assert res.data["month"] == "2026-11"
    assert res.data["category_display"] == "Overall"

    res = api.post("/api/budgets/", {"month": "2026-11", "category": "food", "amount": "300"}, format="json")
    assert res.status_code == 201
    assert res.data["category_display"] == "Food"
    assert Budget.objects.get(pk=res.data["id"]).month == NOV


def test_duplicate_budget_rejected(api):
    api.post("/api/budgets/", {"month": "2026-11", "category": "food", "amount": "300"}, format="json")
    res = api.post("/api/budgets/", {"month": "2026-11", "category": "food", "amount": "500"}, format="json")
    assert res.status_code == 400
    assert "category" in res.data
    # same category in another month is fine
    res = api.post("/api/budgets/", {"month": "2026-12", "category": "food", "amount": "500"}, format="json")
    assert res.status_code == 201


@pytest.mark.parametrize(
    "payload",
    [
        {"month": "2026-11", "category": "food", "amount": "0"},
        {"month": "2026-11", "category": "food", "amount": "-10"},
        {"month": "2026-13", "category": "food", "amount": "10"},
        {"month": "November", "category": "food", "amount": "10"},
        {"month": "2026-11", "category": "cars", "amount": "10"},
    ],
)
def test_invalid_budget_rejected(api, payload):
    assert api.post("/api/budgets/", payload, format="json").status_code == 400


def test_update_budget_amount(api, alice):
    budget = Budget.objects.create(user=alice, month=NOV, category="food", amount=100)
    res = api.patch(f"/api/budgets/{budget.id}/", {"amount": "250"}, format="json")
    assert res.status_code == 200
    budget.refresh_from_db()
    assert str(budget.amount) == "250.00"


def test_list_filtered_by_month_and_only_own(api, alice, bob):
    Budget.objects.create(user=alice, month=NOV, category="food", amount=100)
    Budget.objects.create(user=alice, month=date(2026, 10, 1), category="food", amount=100)
    other = Budget.objects.create(user=bob, month=NOV, category="food", amount=100)

    assert len(api.get("/api/budgets/").data) == 2
    assert len(api.get("/api/budgets/", {"month": "2026-11"}).data) == 1
    assert api.get(f"/api/budgets/{other.id}/").status_code == 404
    assert api.delete(f"/api/budgets/{other.id}/").status_code == 404


# --- status ---

def test_status_states_and_numbers(api, alice, bob):
    Budget.objects.create(user=alice, month=NOV, category="", amount=1000)       # overall
    Budget.objects.create(user=alice, month=NOV, category="food", amount=100)    # will be exceeded
    Budget.objects.create(user=alice, month=NOV, category="bills", amount=500)   # will be warning (80%)
    Budget.objects.create(user=alice, month=NOV, category="health", amount=200)  # nothing spent

    spend(alice, "food", 60, date(2026, 11, 3))
    spend(alice, "food", 65, date(2026, 11, 20))
    spend(alice, "bills", 400, date(2026, 11, 30))
    spend(alice, "food", 999, date(2026, 10, 31))   # other month: not counted
    spend(alice, "food", 999, date(2026, 12, 1))    # other month: not counted
    spend(bob, "food", 999, date(2026, 11, 10))     # other user: not counted

    data = api.get("/api/budgets/status/", {"month": "2026-11"}).data
    assert data["month"] == "2026-11"
    by_cat = {b["category"]: b for b in data["budgets"]}

    assert by_cat[""]["spent"] == "525.00"
    assert by_cat[""]["state"] == "ok"
    assert by_cat["food"] == {
        **by_cat["food"],
        "spent": "125.00",
        "remaining": "-25.00",
        "percent": 125.0,
        "state": "exceeded",
    }
    assert by_cat["bills"]["percent"] == 80.0
    assert by_cat["bills"]["state"] == "warning"
    assert by_cat["health"]["spent"] == "0.00"
    assert by_cat["health"]["state"] == "ok"


def test_budgets_reset_each_month(api, alice):
    """A budget only applies to its own month; next month starts with no budgets."""
    Budget.objects.create(user=alice, month=NOV, category="food", amount=100)
    spend(alice, "food", 90, date(2026, 11, 5))
    assert api.get("/api/budgets/status/", {"month": "2026-11"}).data["budgets"][0]["state"] == "warning"
    assert api.get("/api/budgets/status/", {"month": "2026-12"}).data["budgets"] == []


def test_status_defaults_to_current_month(api, alice):
    this_month = month_start(timezone.localdate())
    Budget.objects.create(user=alice, month=this_month, category="", amount=100)
    data = api.get("/api/budgets/status/").data
    assert data["month"] == this_month.strftime("%Y-%m")
    assert len(data["budgets"]) == 1


def test_status_bad_month(api):
    assert api.get("/api/budgets/status/", {"month": "2026-99"}).status_code == 400


# --- copy ---

def test_copy_budgets_to_next_month(api, alice, bob):
    Budget.objects.create(user=alice, month=NOV, category="", amount=1000)
    Budget.objects.create(user=alice, month=NOV, category="food", amount=300)
    Budget.objects.create(user=alice, month=date(2026, 12, 1), category="food", amount=999)  # already set
    Budget.objects.create(user=bob, month=NOV, category="bills", amount=50)  # not alice's

    res = api.post("/api/budgets/copy/", {"from_month": "2026-11", "to_month": "2026-12"}, format="json")
    assert res.status_code == 201
    assert res.data == {"copied": 1, "skipped": 1}

    dec = {b.category: b.amount for b in Budget.objects.filter(user=alice, month=date(2026, 12, 1))}
    assert dec == {"": 1000, "food": 999}  # existing December food budget kept


def test_copy_validation(api):
    assert api.post("/api/budgets/copy/", {"from_month": "2026-11", "to_month": "2026-11"}, format="json").status_code == 400
    assert api.post("/api/budgets/copy/", {"from_month": "bad", "to_month": "2026-11"}, format="json").status_code == 400


def test_budget_limits(api):
    res = api.post("/api/budgets/", {"month": "1999-12", "category": "", "amount": "10"}, format="json")
    assert res.status_code == 400
    res = api.post("/api/budgets/", {"month": "2026-11", "category": "", "amount": "10.999"}, format="json")
    assert res.data["amount"] == ["Use at most 2 decimal places."]
