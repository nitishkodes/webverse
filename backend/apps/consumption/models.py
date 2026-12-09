import uuid
from django.db import models
from django.conf import settings


class ConsumptionReading(models.Model):
    MODE_CHOICES = [("water", "Water"), ("electricity", "Electricity")]
    UNIT_CHOICES = [("L", "Liters"), ("kWh", "Kilowatt-hours")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="consumption_readings"
    )
    mode = models.CharField(max_length=15, choices=MODE_CHOICES)
    iso_date = models.DateField()
    reading_value = models.DecimalField(max_digits=12, decimal_places=2)
    usage_value = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=5, choices=UNIT_CHOICES)
    change_pct = models.CharField(max_length=10, blank=True)
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-iso_date", "-created_at"]
        unique_together = [("user", "mode", "iso_date")]

    def __str__(self):
        return f"{self.user.email} | {self.mode} | {self.iso_date} | {self.reading_value} {self.unit}"

    @property
    def date_label(self):
        months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
        return f"{months[self.iso_date.month - 1]} {self.iso_date.day}, {self.iso_date.year}"

    @property
    def short_label(self):
        months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
        return f"{months[self.iso_date.month - 1]} {self.iso_date.day}"
