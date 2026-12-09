from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsOwnerOrStaff
from .models import WasteReport
from .serializers import WasteReportCreateSerializer, WasteReportSerializer, WasteStatusSerializer


class WasteReportListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WasteReport.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.request.method == "POST":
            return WasteReportCreateSerializer
        return WasteReportSerializer

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        serializer = WasteReportSerializer(qs, many=True, context={"request": request})
        return Response(serializer.data)


class WasteReportDetailView(generics.RetrieveDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrStaff]
    serializer_class = WasteReportSerializer

    def get_queryset(self):
        # Staff can see all reports; regular users see only their own
        if self.request.user.is_staff:
            return WasteReport.objects.all()
        return WasteReport.objects.filter(user=self.request.user)


class WasteReportStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrStaff]

    def get_object(self, pk):
        try:
            obj = WasteReport.objects.get(pk=pk)
        except WasteReport.DoesNotExist:
            return None
        self.check_object_permissions(self.request, obj)
        return obj

    def patch(self, request, pk):
        obj = self.get_object(pk)
        if obj is None:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        serializer = WasteStatusSerializer(data=request.data)
        if serializer.is_valid():
            obj.status = serializer.validated_data["status"]
            obj.save(update_fields=["status", "updated_at"])
            return Response(WasteReportSerializer(obj, context={"request": request}).data)
        return Response(
            {"detail": "Invalid status.", "errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )
