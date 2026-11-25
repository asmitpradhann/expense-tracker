from datetime import date

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from budgets.models import Budget
from transactions.models import Expense, Income

User = get_user_model()
PASSWORD = "Str0ng-pass-123"
NEW_PASSWORD = "Even-str0nger-456"


@pytest.fixture
def user(db):
    return User.objects.create_user(email="asha@example.com", password=PASSWORD, full_name="Asha")


def login(email="asha@example.com", password=PASSWORD):
    """Log in through the API like a real device would; returns (client, tokens)."""
    client = APIClient()
    res = client.post("/api/auth/login/", {"email": email, "password": password}, format="json")
    assert res.status_code == 200, res.data
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
    return client, res.data


# --- profile / currency ---

def test_currency_list_is_public(db):
    res = APIClient().get("/api/auth/currencies/")
    assert res.status_code == 200
    assert {"code": "NPR", "name": "Nepalese Rupee"} in res.data


def test_update_currency_and_name(user):
    client, _ = login()
    res = client.patch("/api/auth/me/", {"currency": "npr", "full_name": "  Asha K  "}, format="json")
    assert res.status_code == 200
    assert res.data["currency"] == "NPR"
    assert res.data["full_name"] == "Asha K"


def test_unknown_currency_rejected(user):
    client, _ = login()
    res = client.patch("/api/auth/me/", {"currency": "XYZ"}, format="json")
    assert res.status_code == 400
    assert "currency" in res.data


# --- change password ---

def test_change_password(user):
    client, old_tokens = login()
    other_device, other_tokens = login()

    res = client.post(
        "/api/auth/change-password/",
        {"current_password": PASSWORD, "new_password": NEW_PASSWORD},
        format="json",
    )
    assert res.status_code == 200
    assert {"access", "refresh"} <= res.data.keys()

    # new password works, old one doesn't
    login(password=NEW_PASSWORD)
    assert APIClient().post("/api/auth/login/", {"email": user.email, "password": PASSWORD}, format="json").status_code == 401

    # old refresh tokens (this device and the other device) can no longer be used
    for refresh in (old_tokens["refresh"], other_tokens["refresh"]):
        assert APIClient().post("/api/auth/refresh/", {"refresh": refresh}, format="json").status_code == 401

    # the new refresh token returned to this device still works
    assert APIClient().post("/api/auth/refresh/", {"refresh": res.data["refresh"]}, format="json").status_code == 200


def test_change_password_wrong_current(user):
    client, _ = login()
    res = client.post(
        "/api/auth/change-password/",
        {"current_password": "wrong-password", "new_password": NEW_PASSWORD},
        format="json",
    )
    assert res.status_code == 400
    assert "current_password" in res.data


@pytest.mark.parametrize("new_password", [PASSWORD, "12345678", "short"])
def test_change_password_rejects_same_or_weak(user, new_password):
    client, _ = login()
    res = client.post(
        "/api/auth/change-password/",
        {"current_password": PASSWORD, "new_password": new_password},
        format="json",
    )
    assert res.status_code == 400
    assert "new_password" in res.data


def test_password_reset_logs_out_all_devices(user, mailoutbox):
    import re

    _, tokens = login()
    APIClient().post("/api/auth/password-reset/", {"email": user.email}, format="json")
    uid, token = re.search(r"/reset-password/([^/]+)/(\S+)", mailoutbox[0].body).groups()
    APIClient().post(
        "/api/auth/password-reset/confirm/",
        {"uid": uid, "token": token, "new_password": NEW_PASSWORD},
        format="json",
    )
    assert APIClient().post("/api/auth/refresh/", {"refresh": tokens["refresh"]}, format="json").status_code == 401


# --- delete account ---

def test_delete_account_removes_all_data(user):
    other = User.objects.create_user(email="other@example.com", password=PASSWORD)
    Income.objects.create(user=user, source="salary", amount=100, date=date(2026, 11, 1))
    Expense.objects.create(user=user, category="food", amount=10, date=date(2026, 11, 1))
    Budget.objects.create(user=user, month=date(2026, 11, 1), category="", amount=500)
    Expense.objects.create(user=other, category="food", amount=10, date=date(2026, 11, 1))

    client, tokens = login()
    res = client.post("/api/auth/delete-account/", {"password": PASSWORD}, format="json")
    assert res.status_code == 204

    assert not User.objects.filter(email="asha@example.com").exists()
    assert Income.objects.count() == 0
    assert Budget.objects.count() == 0
    assert Expense.objects.count() == 1  # only the other user's expense is left
    assert APIClient().post("/api/auth/refresh/", {"refresh": tokens["refresh"]}, format="json").status_code == 401


def test_delete_account_needs_correct_password(user):
    client, _ = login()
    res = client.post("/api/auth/delete-account/", {"password": "wrong"}, format="json")
    assert res.status_code == 400
    assert User.objects.filter(pk=user.pk).exists()


def test_delete_account_requires_login(db):
    assert APIClient().post("/api/auth/delete-account/", {"password": "x"}, format="json").status_code == 401
