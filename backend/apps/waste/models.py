import uuid
from django.db import models
from django.conf import settings


class WasteReport(models.Model):
    WASTE_TYPES = [
        ("wet", "Wet"),
        ("dry", "Dry"),
        ("plastic", "Plastic"),
        ("e-waste", "E-Waste"),
        ("hazardous", "Hazardous"),
    ]
    STATUS_CHOICES = [
        ("Reported", "Reported"),
        ("Assigned", "Assigned"),
        ("Collected", "Collected"),
    ]
    STATUS_ORDER = ["Reported", "Assigned", "Collected"]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="waste_reports"
    )
    building_name = models.CharField(max_length=100, blank=True)
    title = models.CharField(max_length=200)
    waste_type = models.CharField(max_length=20, choices=WASTE_TYPES)
    waste_type_label = models.CharField(max_length=30)
    description = models.TextField()
    address = models.CharField(max_length=255)
    coordinates = models.CharField(max_length=100, blank=True)
    zone_label = models.CharField(max_length=50, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Reported")
    thumbnail = models.ImageField(upload_to="waste_thumbnails/", null=True, blank=True)
    thumbnail_url = models.URLField(max_length=500, blank=True)  # for seeded external URLs
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} [{self.status}]"

    def get_thumbnail(self):
        if self.thumbnail:
            return self.thumbnail.url
        return self.thumbnail_url or ""

    def cycle_status(self):
        order = self.STATUS_ORDER
        idx = order.index(self.status)
        self.status = order[(idx + 1) % len(order)]
        self.save(update_fields=["status", "updated_at"])
