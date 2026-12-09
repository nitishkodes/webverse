from rest_framework import serializers
from .models import WasteReport

WASTE_TYPE_LABELS = {
    "wet": "Wet",
    "dry": "Dry",
    "plastic": "Plastic",
    "e-waste": "E-Waste",
    "hazardous": "Hazardous",
}


class WasteReportSerializer(serializers.ModelSerializer):
    thumbnail = serializers.SerializerMethodField()

    class Meta:
        model = WasteReport
        fields = [
            "id", "title", "waste_type", "waste_type_label", "description",
            "address", "building_name", "coordinates", "zone_label", "status",
            "thumbnail", "created_at",
        ]
        read_only_fields = ["id", "title", "building_name", "created_at"]

    def get_thumbnail(self, obj):
        return obj.get_thumbnail()


class WasteReportCreateSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(required=False, write_only=True)
    status = serializers.CharField(read_only=True)

    class Meta:
        model = WasteReport
        fields = [
            "waste_type", "description", "address",
            "coordinates", "zone_label", "image", "status",
        ]

    def validate_waste_type(self, value):
        if value not in WASTE_TYPE_LABELS:
            raise serializers.ValidationError("Invalid waste type.")
        return value

    def create(self, validated_data):
        image = validated_data.pop("image", None)
        waste_type = validated_data["waste_type"]
        waste_type_label = WASTE_TYPE_LABELS[waste_type]
        user = self.context["request"].user
        zone = validated_data.get("zone_label", "")
        address = validated_data.get("address", "")
        short_loc = address.split("·")[-1].strip() if "·" in address else zone or "Zone A"
        title = f"{short_loc} · {waste_type_label}"
        building_name = user.building_name if user.building else ""
        report = WasteReport(
            user=user,
            title=title,
            waste_type_label=waste_type_label,
            building_name=building_name,
            **validated_data,
        )
        if image:
            report.thumbnail = image
        report.save()
        return report


class WasteStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=["Reported", "Assigned", "Collected"])
