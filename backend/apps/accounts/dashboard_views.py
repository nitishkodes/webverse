from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.waste.models import WasteReport
from apps.consumption.models import ConsumptionReading
from apps.savings.models import SavingsGoal

import datetime


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        today = datetime.date.today()

        # --- Water this month ---
        water_qs = ConsumptionReading.objects.filter(
            user=user, mode="water",
            iso_date__year=today.year, iso_date__month=today.month,
        ).order_by("-iso_date")
        water_latest = water_qs.first()
        water_this_month = float(water_latest.usage_value) if water_latest else 0.0

        # --- Electricity this month ---
        elec_qs = ConsumptionReading.objects.filter(
            user=user, mode="electricity",
            iso_date__year=today.year, iso_date__month=today.month,
        ).order_by("-iso_date")
        elec_latest = elec_qs.first()
        elec_this_month = float(elec_latest.usage_value) if elec_latest else 0.0

        # --- Electricity 7-day trend ---
        week_ago = today - datetime.timedelta(days=6)
        elec_7d = list(
            ConsumptionReading.objects.filter(
                user=user, mode="electricity",
                iso_date__gte=week_ago,
            ).order_by("iso_date").values("iso_date", "usage_value")
        )
        elec_trend_7d = [
            {"date": str(r["iso_date"]), "value": float(r["usage_value"])}
            for r in elec_7d
        ]

        # --- Waste reports ---
        total_waste_reports = WasteReport.objects.filter(user=user).count()

        # --- Recent activity (last 5 items across waste + consumption) ---
        recent_waste = list(
            WasteReport.objects.filter(user=user)
            .order_by("-created_at")
            .values("id", "title", "status", "created_at")[:5]
        )
        for item in recent_waste:
            item["kind"] = "waste"
            item["id"] = str(item["id"])

        recent_consumption = list(
            ConsumptionReading.objects.filter(user=user)
            .order_by("-iso_date", "-created_at")
            .values("id", "mode", "usage_value", "unit", "iso_date")[:5]
        )
        for item in recent_consumption:
            item["kind"] = "consumption"
            item["id"] = str(item["id"])
            item["title"] = f"{item['mode'].capitalize()} reading — {item['iso_date']}"

        # Merge and sort by most recent (use created_at / iso_date as a string key)
        activity_raw = []
        for w in recent_waste:
            activity_raw.append({"sort_key": str(w["created_at"]), **w})
        for c in recent_consumption:
            activity_raw.append({"sort_key": str(c["iso_date"]), **c})
        recent_activity = sorted(activity_raw, key=lambda x: x["sort_key"], reverse=True)[:5]

        # --- Savings score (0–100) ---
        try:
            goal = SavingsGoal.objects.get(user=user)
            target = float(goal.target_dollars)
            saved = float(goal.current_saved_dollars)
            savings_score = round(min(100, (saved / target) * 100)) if target > 0 else 0
        except SavingsGoal.DoesNotExist:
            savings_score = 0

        return Response({
            "water_this_month": water_this_month,
            "elec_this_month": elec_this_month,
            "total_waste_reports": total_waste_reports,
            "savings_score": savings_score,
            "recent_activity": recent_activity,
            "elec_trend_7d": elec_trend_7d,
        })
