from django.urls import path
from .views import UsageDetailView, UsageListCreateView

urlpatterns = [
    path("", UsageListCreateView.as_view(), name="usage-list"),
    path("<uuid:pk>/", UsageDetailView.as_view(), name="usage-detail"),
]
