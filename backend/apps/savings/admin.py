from django.contrib import admin
from .models import SavingsGoal, MonthlySavingsSummary


@admin.register(SavingsGoal)
class SavingsGoalAdmin(admin.ModelAdmin):
    list_display = ["user", "target_dollars", "current_saved_dollars",
                    "total_water_saved_l", "total_electricity_saved_kwh"]
    search_fields = ["user__email"]
    readonly_fields = ["id"]


@admin.register(MonthlySavingsSummary)
class MonthlySavingsSummaryAdmin(admin.ModelAdmin):
    list_display = ["user", "year", "month", "water_saved_l",
                    "electricity_saved_kwh", "cost_saved_usd", "change_pct"]
    list_filter = ["year", "month"]
    search_fields = ["user__email"]
    readonly_fields = ["id"]
