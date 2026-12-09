from django.urls import path
from .views import WasteReportDetailView, WasteReportListCreateView, WasteReportStatusView

urlpatterns = [
    path("", WasteReportListCreateView.as_view(), name="waste-report-list"),
    path("<uuid:pk>/", WasteReportDetailView.as_view(), name="waste-report-detail"),
    path("<uuid:pk>/status/", WasteReportStatusView.as_view(), name="waste-report-status"),
]
