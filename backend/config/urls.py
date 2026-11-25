from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health(request):
    """Simple unauthenticated health check used by the frontend and Render."""
    return JsonResponse({"status": "ok"})


def api_not_found(request, exception=None):
    """JSON 404 for unknown /api/ URLs (only used when DEBUG=False)."""
    if request.path.startswith("/api/"):
        return JsonResponse({"detail": "Not found."}, status=404)
    from django.views.defaults import page_not_found

    return page_not_found(request, exception)


handler404 = api_not_found

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health, name="health"),
    path("api/auth/", include("accounts.urls")),
    path("api/", include("transactions.urls")),
    path("api/", include("reports.urls")),
    path("api/", include("budgets.urls")),
]
