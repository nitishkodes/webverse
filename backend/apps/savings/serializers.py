from rest_framework import serializers
from .models import SavingsGoal, MonthlySavingsSummary

class SavingsGoalSerializer(serializers.ModelSerializer):
    target_dollars = serializers.IntegerField()

    class Meta:
        model = SavingsGoal
        fields = ["target_dollars", "current_saved_dollars", "total_water_saved_l", "total_electricity_saved_kwh"]

class MonthlySavingsSummarySerializer(serializers.ModelSerializer):
    month_label = serializers.CharField(read_only=True)

    class Meta:
        model = MonthlySavingsSummary
        fields = ["month_label", "year", "month", "water_saved_l", "electricity_saved_kwh", "cost_saved_usd", "change_pct"]
