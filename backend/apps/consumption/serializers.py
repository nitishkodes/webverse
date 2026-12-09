from decimal import Decimal
from rest_framework import serializers
from .models import ConsumptionReading


class ConsumptionReadingSerializer(serializers.ModelSerializer):
    date_label = serializers.CharField(read_only=True)
    short_label = serializers.CharField(read_only=True)

    class Meta:
        model = ConsumptionReading
        fields = [
            "id", "mode", "iso_date", "date_label", "short_label",
            "reading_value", "usage_value", "unit", "change_pct", "note", "created_at",
        ]
        read_only_fields = ["id", "usage_value", "change_pct", "created_at"]


class ConsumptionReadingCreateSerializer(serializers.Serializer):
    mode = serializers.ChoiceField(choices=["water", "electricity"])
    iso_date = serializers.DateField()
    reading_value = serializers.DecimalField(max_digits=12, decimal_places=2)
    unit = serializers.ChoiceField(choices=["L", "m3", "kWh"])
    note = serializers.CharField(max_length=255, allow_blank=True, default="")

    def validate_reading_value(self, value):
        if value <= 0:
            raise serializers.ValidationError("Reading value must be positive.")
        return value

    def create(self, validated_data):
        user = self.context["request"].user
        mode = validated_data["mode"]
        unit_in = validated_data["unit"]
        raw_value = validated_data["reading_value"]

        # Convert m3 → L for water
        if mode == "water" and unit_in == "m3":
            reading_value = Decimal(str(round(float(raw_value) * 1000)))
            unit = "L"
        elif mode == "electricity":
            reading_value = raw_value
            unit = "kWh"
        else:
            reading_value = raw_value
            unit = "L"

        # Compute usage_value and change_pct from previous reading
        prev = (
            ConsumptionReading.objects.filter(user=user, mode=mode)
            .order_by("-iso_date", "-created_at")
            .first()
        )
        if prev:
            delta = float(reading_value) - float(prev.reading_value)
            usage_value = max(Decimal("1"), Decimal(str(round(delta, 2))))
            prev_usage = float(prev.usage_value)
            if prev_usage > 0:
                pct = ((float(usage_value) - prev_usage) / prev_usage) * 100
                sign = "+" if pct >= 0 else ""
                change_pct = f"{sign}{pct:.1f}%"
            else:
                change_pct = "0.0%"
        else:
            usage_value = reading_value
            change_pct = "0.0%"

        reading, _ = ConsumptionReading.objects.update_or_create(
            user=user,
            mode=mode,
            iso_date=validated_data["iso_date"],
            defaults={
                "reading_value": reading_value,
                "usage_value": usage_value,
                "unit": unit,
                "change_pct": change_pct,
                "note": validated_data.get("note", ""),
            },
        )
        return reading
