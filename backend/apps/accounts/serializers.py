from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import Building, User


class BuildingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Building
        fields = ["id", "code", "name", "address"]


class UserSerializer(serializers.ModelSerializer):
    building_code = serializers.CharField(read_only=True)
    building_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "email", "full_name", "phone",
            "building_code", "building_name", "unit_number",
            "is_staff", "created_at",
        ]
        read_only_fields = ["id", "email", "is_staff", "created_at"]


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=30, allow_blank=True, default="")
    building_code = serializers.CharField(max_length=20)
    unit_number = serializers.CharField(max_length=20, allow_blank=True, default="")
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value.lower()

    def validate_building_code(self, value):
        try:
            return Building.objects.get(code=value)
        except Building.DoesNotExist:
            raise serializers.ValidationError(f"Building '{value}' not found.")

    def validate(self, data):
        if data["password"] != data["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        building = validated_data.pop("building_code")  # already the Building instance
        return User.objects.create_user(
            building=building,
            **validated_data,
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        user = authenticate(username=data["email"], password=data["password"])
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("Account is inactive.")
        data["user"] = user
        return data


class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["full_name", "phone", "unit_number"]
