import uuid
from django.db import models
from django.conf import settings


class UsageDailyEntry(models.Model):
    MODE_CHOICES = [("water", "Water"), ("electricity", "Electricity")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="usage_entries"
    )
    mode = models.CharField(max_length=15, choices=MODE_CHOICES)
    entry_date = models.DateField()
    meter_reading = models.DecimalField(max_digits=12, decimal_places=2)
    daily_usage = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-entry_date"]
        unique_together = [("user", "mode", "entry_date")]

    def __str__(self):
        unit = "L" if self.mode == "water" else "kWh"
        return f"{self.user.email} | {self.mode} | {self.entry_date} | {self.daily_usage} {unit}"

    @property
    def date_label(self):
        months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
        return f"{months[self.entry_date.month - 1]} {self.entry_date.day}, {self.entry_date.year}"

    @property
    def short_label(self):
        months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"]
        return f"{months[self.entry_date.month - 1]} {self.entry_date.day}"
