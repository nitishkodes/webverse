from django.contrib import admin
from .models import WasteReport

@admin.register(WasteReport)
class WasteReportAdmin(admin.ModelAdmin):
    list_display = ["title", "waste_type", "status", "user", "building_name", "created_at"]
    list_filter = ["waste_type", "status"]
    search_fields = ["title", "description", "user__email"]
    readonly_fields = ["id", "created_at", "updated_at"]
