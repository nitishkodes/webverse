from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ConsumptionReading
from .serializers import ConsumptionReadingCreateSerializer, ConsumptionReadingSerializer


class ConsumptionListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = ConsumptionReading.objects.filter(user=self.request.user)
        mode = self.request.query_params.get("mode")
        if mode:
            qs = qs.filter(mode=mode)
        limit = self.request.query_params.get("limit")
        if limit:
            try:
                qs = qs[:int(limit)]
            except (ValueError, TypeError):
                pass
        return qs

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ConsumptionReadingCreateSerializer
        return ConsumptionReadingSerializer

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        serializer = ConsumptionReadingSerializer(qs, many=True)
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        serializer = ConsumptionReadingCreateSerializer(
            data=request.data, context={"request": request}
        )
        if serializer.is_valid():
            reading = serializer.save()
            return Response(ConsumptionReadingSerializer(reading).data, status=201)
        return Response(
            {"detail": "Invalid data.", "errors": serializer.errors}, status=400
        )


class ConsumptionDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ConsumptionReadingSerializer

    def get_queryset(self):
        return ConsumptionReading.objects.filter(user=self.request.user)


class ConsumptionSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        mode = request.query_params.get("mode", "water")
        unit = "L" if mode == "water" else "kWh"
        qs = ConsumptionReading.objects.filter(user=request.user, mode=mode).order_by("-iso_date")

        latest = qs.first()
        today_val = float(latest.usage_value) if latest else 0
        week_sum = sum(float(r.usage_value) for r in qs[:7])
        month_val = float(latest.reading_value) if latest else 0
        change = latest.change_pct if latest else "0.0%"

        return Response(
            {
                "today": f"{today_val:g} {unit}",
                "week": f"{week_sum:g} {unit}",
                "month": f"{month_val:g} {unit}",
                "change_pct": change,
            }
        )
