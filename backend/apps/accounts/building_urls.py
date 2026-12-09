from django.urls import path
from .views import BuildingListView, BuildingDetailView

urlpatterns = [
    path("", BuildingListView.as_view(), name="building-list"),
    path("<str:code>/", BuildingDetailView.as_view(), name="building-detail"),
]
