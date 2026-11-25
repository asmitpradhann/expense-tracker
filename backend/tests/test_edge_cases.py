"""Edge cases found while checking test coverage (Phase 10)."""

from datetime import date

import pytest
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from rest_framework.test import APIClient

from budgets.models import Budget
from transactions.models import Expense, Income

User = get_user_model()
PASSWORD = "Str0ng-pass-123"


@pytest.fixture
def asha(db):
    return User.objects.create_user(email="asha@example.com", password=PASSWORD)


def tokens_for(email):
    res = APIClient().post("/api/auth/login/", {"email": email, "password": PASSWORD}, format="json")
    return res.data


# --- user manager ---

@pytest.mark.django_db
def test_create_user_requires_email():
    with pytest.raises(ValueError):
        User.objects.create_user(email="", password=PASSWORD)


@pytest.mark.django_db
def test_create_superuser_sets_flags():
    admin = User.objects.create_superuser(email="Admin@Example.com", password=PASSWORD)
    assert admin.is_staff and admin.is_superuser
    assert admin.email == "admin@example.com"


@pytest.mark.django_db
def test_create_superuser_rejects_is_staff_false():
    with pytest.raises(ValueError):
        User.objects.create_superuser(email="a@example.com", password=PASSWORD, is_staff=False)


# --- logout edge cases ---

def test_cannot_log_out_another_users_token(asha):
    User.objects.create_user(email="bob@example.com", password=PASSWORD)
    bob_tokens = tokens_for("bob@example.com")
    client = APIClient()
    client.force_authenticate(asha)
    res = client.post("/api/auth/logout/", {"refresh": bob_tokens["refresh"]}, format="json")
    assert res.status_code == 400
    # Bob's token still works
    assert APIClient().post("/api/auth/refresh/", {"refresh": bob_tokens["refresh"]}, format="json").status_code == 200


def test_logout_with_invalid_token_still_succeeds(asha):
    client = APIClient()
    client.force_authenticate(asha)
    assert client.post("/api/auth/logout/", {"refresh": "garbage"}, format="json").status_code == 205


# --- database conflict -> 409 ---

def test_database_conflict_returns_409(asha, monkeypatch):
    def conflict(*args, **kwargs):
        raise IntegrityError("duplicate key")

    monkeypatch.setattr("budgets.serializers.BudgetSerializer.save", conflict)
    client = APIClient()
    client.force_authenticate(asha)
    res = client.post("/api/budgets/", {"month": "2026-11", "category": "", "amount": "10"}, format="json")
    assert res.status_code == 409
    assert "conflicts" in res.data["detail"]


# --- readable names in the admin ---

def test_str_methods(asha):
    assert str(asha) == "asha@example.com"
    assert str(Income(user=asha, source="salary", amount=5, date=date(2026, 11, 1))) == "Salary 5 on 2026-11-01"
    assert str(Expense(user=asha, category="food", amount=5, date=date(2026, 11, 1))) == "Food 5 on 2026-11-01"
    assert str(Budget(user=asha, month=date(2026, 11, 1), category="", amount=5)) == "Overall budget 5 for 2026-11"
    assert str(Budget(user=asha, month=date(2026, 11, 1), category="food", amount=5)) == "Food budget 5 for 2026-11"
