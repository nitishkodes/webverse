from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import get_object_or_404

from .models import UsageDailyEntry
from .serializers import (
    UsageDailyEntryCreateSerializer,
    UsageDailyEntrySerializer,
    UsageDailyEntryUpdateSerializer,
)


class UsageListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = UsageDailyEntry.objects.filter(user=request.user)
        mode = request.query_params.get("mode")
        month = request.query_params.get("month")  # e.g. 2026-12
        if mode:
            qs = qs.filter(mode=mode)
        if month:
            try:
                year, mo = month.split("-")
                qs = qs.filter(entry_date__year=int(year), entry_date__month=int(mo))
            except (ValueError, AttributeError):
                pass
        serializer = UsageDailyEntrySerializer(qs, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = UsageDailyEntryCreateSerializer(
            data=request.data, context={"request": request}
        )
        if serializer.is_valid():
            entry = serializer.save()
            return Response(UsageDailyEntrySerializer(entry).data, status=status.HTTP_201_CREATED)
        return Response(
            {"detail": "Invalid data.", "errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )


class UsageDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self, pk):
        return get_object_or_404(UsageDailyEntry, pk=pk, user=self.request.user)

    def patch(self, request, pk):
        entry = self.get_object(pk)
        serializer = UsageDailyEntryUpdateSerializer(data=request.data)
        if serializer.is_valid():
            updated = serializer.update(entry, serializer.validated_data)
            return Response(UsageDailyEntrySerializer(updated).data)
        return Response(
            {"detail": "Invalid data.", "errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )
