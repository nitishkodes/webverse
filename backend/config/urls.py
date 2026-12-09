from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

handler404 = "config.exceptions.handler404"
handler500 = "config.exceptions.handler500"


def api_root(request):
    return JsonResponse({
        "service": "EcoTrack API",
        "version": "1.0.0",
        "docs": "/api/docs/",
        "schema": "/api/schema/",
        "auth": "/api/auth/",
        "status": "ok",
    })


urlpatterns = [
    path("", api_root, name="api-root"),
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/buildings/", include("apps.accounts.building_urls")),
    path("api/waste-reports/", include("apps.waste.urls")),
    path("api/consumption/", include("apps.consumption.urls")),
    path("api/usage/", include("apps.usage.urls")),
    path("api/savings/", include("apps.savings.urls")),
    path("api/dashboard/", include("apps.accounts.dashboard_urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)