import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()


@pytest.fixture
def user(db):
    return User.objects.create_user(email="asha@example.com", password="Str0ng-pass-123")


def test_login_is_rate_limited(user):
    client = APIClient()
    for _ in range(10):
        res = client.post("/api/auth/login/", {"email": user.email, "password": "wrong-guess"}, format="json")
        assert res.status_code == 401
    res = client.post("/api/auth/login/", {"email": user.email, "password": "wrong-guess"}, format="json")
    assert res.status_code == 429
    assert res.data["detail"].startswith("Too many attempts. Please wait")


def test_password_reset_is_rate_limited(db):
    client = APIClient()
    for _ in range(5):
        assert client.post("/api/auth/password-reset/", {"email": "a@example.com"}, format="json").status_code == 200
    assert client.post("/api/auth/password-reset/", {"email": "a@example.com"}, format="json").status_code == 429


def test_normal_endpoints_are_not_rate_limited(user):
    client = APIClient()
    client.force_authenticate(user)
    for _ in range(30):
        assert client.get("/api/expenses/").status_code == 200


def test_unexpected_error_returns_json_500(user, monkeypatch):
    def broken(*args, **kwargs):
        raise RuntimeError("database exploded")

    monkeypatch.setattr("reports.views.total", broken)
    client = APIClient()
    client.force_authenticate(user)
    res = client.get("/api/dashboard/summary/")
    assert res.status_code == 500
    assert res.json() == {"detail": "Something went wrong on our side. Please try again."}
    assert "exploded" not in res.content.decode()  # internal details are not shown to users


def test_unknown_api_url_returns_json_404(db):
    res = APIClient().get("/api/does-not-exist/")
    assert res.status_code == 404
    assert res.json() == {"detail": "Not found."}


def test_validation_errors_use_field_names(user):
    client = APIClient()
    client.force_authenticate(user)
    res = client.post("/api/expenses/", {}, format="json")
    assert res.status_code == 400
    assert {"category", "amount", "date"} <= res.data.keys()
