from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import SavingsGoal, MonthlySavingsSummary
from .serializers import SavingsGoalSerializer, MonthlySavingsSummarySerializer

class SavingsGoalView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        goal, created = SavingsGoal.objects.get_or_create(user=request.user)
        return Response(SavingsGoalSerializer(goal).data)

    def put(self, request):
        goal, _ = SavingsGoal.objects.get_or_create(user=request.user)
        target = float(request.data.get("target_dollars", 0))
        if target < 100:
            return Response({"detail": "Minimum target is $100"}, status=status.HTTP_400_BAD_REQUEST)

        goal.target_dollars = target
        goal.save()
        return Response(SavingsGoalSerializer(goal).data)

class SavingsHistoryView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MonthlySavingsSummarySerializer
    pagination_class = None  # return plain list, not paginated envelope

    def get_queryset(self):
        return MonthlySavingsSummary.objects.filter(user=self.request.user)
