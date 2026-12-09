from decimal import Decimal
from rest_framework import serializers
from .models import UsageDailyEntry


class UsageDailyEntrySerializer(serializers.ModelSerializer):
    date_label = serializers.CharField(read_only=True)
    short_label = serializers.CharField(read_only=True)
    unit = serializers.SerializerMethodField()

    class Meta:
        model = UsageDailyEntry
        fields = [
            "id", "mode", "entry_date", "date_label", "short_label",
            "meter_reading", "daily_usage", "note", "unit",
        ]
        read_only_fields = ["id", "daily_usage"]

    def get_unit(self, obj):
        return "L" if obj.mode == "water" else "kWh"


class UsageDailyEntryCreateSerializer(serializers.Serializer):
    mode = serializers.ChoiceField(choices=["water", "electricity"])
    entry_date = serializers.DateField()
    meter_reading = serializers.DecimalField(max_digits=12, decimal_places=2)
    note = serializers.CharField(max_length=255, allow_blank=True, default="")

    def validate_meter_reading(self, value):
        if value <= 0:
            raise serializers.ValidationError("Meter reading must be positive.")
        return value

    def _compute_daily_usage(self, user, mode, entry_date, meter_reading):
        prev = (
            UsageDailyEntry.objects.filter(user=user, mode=mode, entry_date__lt=entry_date)
            .order_by("-entry_date")
            .first()
        )
        if prev:
            diff = float(meter_reading) - float(prev.meter_reading)
            return Decimal(str(max(1, round(diff, 2))))
        return meter_reading

    def create(self, validated_data):
        user = self.context["request"].user
        daily_usage = self._compute_daily_usage(
            user, validated_data["mode"], validated_data["entry_date"], validated_data["meter_reading"]
        )
        entry, _ = UsageDailyEntry.objects.update_or_create(
            user=user,
            mode=validated_data["mode"],
            entry_date=validated_data["entry_date"],
            defaults={
                "meter_reading": validated_data["meter_reading"],
                "daily_usage": daily_usage,
                "note": validated_data.get("note", ""),
            },
        )
        return entry


class UsageDailyEntryUpdateSerializer(serializers.Serializer):
    meter_reading = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    note = serializers.CharField(max_length=255, allow_blank=True, required=False)

    def update(self, instance, validated_data):
        if "meter_reading" in validated_data:
            instance.meter_reading = validated_data["meter_reading"]
            # Recompute daily_usage
            prev = (
                UsageDailyEntry.objects.filter(
                    user=instance.user, mode=instance.mode, entry_date__lt=instance.entry_date
                )
                .order_by("-entry_date")
                .first()
            )
            if prev:
                diff = float(instance.meter_reading) - float(prev.meter_reading)
                instance.daily_usage = Decimal(str(max(1, round(diff, 2))))
            else:
                instance.daily_usage = instance.meter_reading
        if "note" in validated_data:
            instance.note = validated_data["note"]
        instance.save()
        return instance
