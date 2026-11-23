from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health(request):
    """Simple unauthenticated health check used by the frontend and Render."""
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health, name="health"),
    path("api/auth/", include("accounts.urls")),
    # incomes, expenses, budgets and reports routes are added in later phases.
]
