from django.urls import path
from .views import ConsumptionDetailView, ConsumptionListCreateView, ConsumptionSummaryView

urlpatterns = [
    path("", ConsumptionListCreateView.as_view(), name="consumption-list"),
    path("summary/", ConsumptionSummaryView.as_view(), name="consumption-summary"),
    path("<uuid:pk>/", ConsumptionDetailView.as_view(), name="consumption-detail"),
]
