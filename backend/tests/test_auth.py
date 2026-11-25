import re

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()
PASSWORD = "Str0ng-pass-123"


@pytest.fixture
def api():
    return APIClient()


@pytest.fixture
def user(db):
    return User.objects.create_user(email="asha@example.com", password=PASSWORD, full_name="Asha")


def login(api, email="asha@example.com", password=PASSWORD):
    return api.post("/api/auth/login/", {"email": email, "password": password}, format="json")


# --- Registration ---

@pytest.mark.django_db
def test_register_creates_user_and_returns_tokens(api):
    res = api.post(
        "/api/auth/register/",
        {"email": "New@Example.com", "full_name": "New User", "password": PASSWORD},
        format="json",
    )
    assert res.status_code == 201
    assert res.data["user"]["email"] == "new@example.com"
    assert {"access", "refresh"} <= res.data.keys()
    stored = User.objects.get(email="new@example.com")
    assert stored.password != PASSWORD  # hashed, not plain text
    assert stored.check_password(PASSWORD)


def test_register_rejects_duplicate_email(api, user):
    res = api.post("/api/auth/register/", {"email": "ASHA@example.com", "password": PASSWORD}, format="json")
    assert res.status_code == 400
    assert "email" in res.data


@pytest.mark.django_db
def test_register_rejects_weak_password(api):
    res = api.post("/api/auth/register/", {"email": "weak@example.com", "password": "12345678"}, format="json")
    assert res.status_code == 400
    assert "password" in res.data  # error is attached to the field, so the form can show it there


# --- Login / me / refresh / logout ---

def test_login_is_case_insensitive_and_me_returns_profile(api, user):
    res = login(api, email="ASHA@Example.com")
    assert res.status_code == 200
    api.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
    me = api.get("/api/auth/me/")
    assert me.status_code == 200
    assert me.data["email"] == "asha@example.com"


def test_login_wrong_password_fails(api, user):
    assert login(api, password="wrong-password").status_code == 401


@pytest.mark.django_db
def test_me_requires_authentication(api):
    assert api.get("/api/auth/me/").status_code == 401


def test_me_patch_updates_profile_but_not_email(api, user):
    api.force_authenticate(user)
    res = api.patch("/api/auth/me/", {"full_name": "Asha K", "currency": "NPR", "email": "x@x.com"}, format="json")
    assert res.status_code == 200
    user.refresh_from_db()
    assert (user.full_name, user.currency, user.email) == ("Asha K", "NPR", "asha@example.com")


def test_refresh_returns_new_access_token(api, user):
    tokens = login(api).data
    res = api.post("/api/auth/refresh/", {"refresh": tokens["refresh"]}, format="json")
    assert res.status_code == 200
    assert "access" in res.data


def test_logout_blacklists_refresh_token(api, user):
    tokens = login(api).data
    api.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
    assert api.post("/api/auth/logout/", {"refresh": tokens["refresh"]}, format="json").status_code == 205
    res = api.post("/api/auth/refresh/", {"refresh": tokens["refresh"]}, format="json")
    assert res.status_code == 401


# --- Password reset ---

def test_password_reset_flow(api, user, mailoutbox):
    res = api.post("/api/auth/password-reset/", {"email": "asha@example.com"}, format="json")
    assert res.status_code == 200
    assert len(mailoutbox) == 1
    uid, token = re.search(r"/reset-password/([^/]+)/(\S+)", mailoutbox[0].body).groups()

    res = api.post(
        "/api/auth/password-reset/confirm/",
        {"uid": uid, "token": token, "new_password": "Brand-new-pass-456"},
        format="json",
    )
    assert res.status_code == 200
    assert login(api, password="Brand-new-pass-456").status_code == 200
    assert login(api).status_code == 401

    # The same link cannot be used twice (token is tied to the old password hash).
    res = api.post(
        "/api/auth/password-reset/confirm/",
        {"uid": uid, "token": token, "new_password": "Another-pass-789"},
        format="json",
    )
    assert res.status_code == 400


@pytest.mark.django_db
def test_password_reset_unknown_email_gives_same_response(api, mailoutbox):
    res = api.post("/api/auth/password-reset/", {"email": "nobody@example.com"}, format="json")
    assert res.status_code == 200
    assert len(mailoutbox) == 0


def test_password_reset_confirm_rejects_bad_token(api, user):
    res = api.post(
        "/api/auth/password-reset/confirm/",
        {"uid": "MQ", "token": "bad-token", "new_password": "Brand-new-pass-456"},
        format="json",
    )
    assert res.status_code == 400
