from django.contrib import admin
from django.http import JsonResponse
from django.urls import path


def health(request):
    """Simple unauthenticated health check used by the frontend and Render."""
    return JsonResponse({"status": "ok"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health, name="health"),
    # App routes (auth, incomes, expenses, budgets, reports) are added in later phases.
]
