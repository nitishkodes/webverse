from django.urls import path
from .views import SavingsGoalView, SavingsHistoryView

urlpatterns = [
    path("goal/", SavingsGoalView.as_view(), name="savings-goal"),
    path("history/", SavingsHistoryView.as_view(), name="savings-history"),
]
