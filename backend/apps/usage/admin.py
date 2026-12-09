from django.contrib import admin
from .models import UsageDailyEntry

@admin.register(UsageDailyEntry)
class UsageDailyEntryAdmin(admin.ModelAdmin):
    list_display = ["user", "mode", "entry_date", "meter_reading", "daily_usage", "note"]
    list_filter = ["mode"]
    search_fields = ["user__email", "note"]
    readonly_fields = ["id", "created_at", "updated_at"]
