from django.contrib import admin
from .models import ConsumptionReading

@admin.register(ConsumptionReading)
class ConsumptionReadingAdmin(admin.ModelAdmin):
    list_display = ["user", "mode", "iso_date", "reading_value", "usage_value", "unit", "change_pct"]
    list_filter = ["mode", "unit"]
    search_fields = ["user__email", "note"]
    readonly_fields = ["id", "created_at"]
