import uuid
from django.db import models
from django.conf import settings

class SavingsGoal(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="savings_goal")
    target_dollars = models.DecimalField(max_digits=10, decimal_places=2, default=1000)
    current_saved_dollars = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_water_saved_l = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_electricity_saved_kwh = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    def __str__(self):
        return f"{self.user.email} - Goal: ${self.target_dollars}"

class MonthlySavingsSummary(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="savings_histories")
    year = models.PositiveIntegerField()
    month = models.PositiveIntegerField()
    water_saved_l = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    electricity_saved_kwh = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    cost_saved_usd = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    change_pct = models.CharField(max_length=10, default="0.0%")

    class Meta:
        ordering = ["-year", "-month"]
        unique_together = [("user", "year", "month")]

    @property
    def month_label(self):
        months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ]
        return f"{months[self.month - 1]} {self.year}"
