import pytest
from rest_framework.test import APIClient


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def building(db):
    from apps.accounts.models import Building
    return Building.objects.create(code="NT-420", name="North Tower", address="420 Harrison St")


@pytest.fixture
def another_building(db):
    from apps.accounts.models import Building
    return Building.objects.create(code="SA-118", name="South Annex", address="118 South Ave")


@pytest.fixture
def user(db, building):
    from apps.accounts.models import User
    return User.objects.create_user(
        email="maya@test.com",
        password="TestPass123!",
        full_name="Maya Chen",
        phone="+1555000001",
        building=building,
        unit_number="A-04",
    )


@pytest.fixture
def other_user(db, building):
    from apps.accounts.models import User
    return User.objects.create_user(
        email="other@test.com",
        password="TestPass123!",
        full_name="Other User",
        building=building,
        unit_number="B-01",
    )


@pytest.fixture
def auth_client(api_client, user):
    from rest_framework_simplejwt.tokens import RefreshToken
    refresh = RefreshToken.for_user(user)
    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
    return api_client


@pytest.fixture
def other_auth_client(other_user):
    from rest_framework_simplejwt.tokens import RefreshToken
    from rest_framework.test import APIClient
    client = APIClient()
    refresh = RefreshToken.for_user(other_user)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
    return client


@pytest.fixture
def waste_report(db, user):
    from apps.waste.models import WasteReport
    return WasteReport.objects.create(
        user=user,
        title="Dock A · Plastic",
        waste_type="plastic",
        waste_type_label="Plastic",
        description="Test waste",
        address="420 Harrison St · Dock A",
        building_name="North Tower",
        coordinates="37.786° N, 122.393° W",
        zone_label="DOCK A",
        status="Reported",
    )


@pytest.fixture
def consumption_reading(db, user):
    from apps.consumption.models import ConsumptionReading
    from decimal import Decimal
    return ConsumptionReading.objects.create(
        user=user,
        mode="water",
        iso_date="2026-12-08",
        reading_value=Decimal("14280"),
        usage_value=Decimal("410"),
        unit="L",
        change_pct="-5.7%",
        note="Sub-meter W-01",
    )


@pytest.fixture
def usage_entry(db, user):
    from apps.usage.models import UsageDailyEntry
    from decimal import Decimal
    return UsageDailyEntry.objects.create(
        user=user,
        mode="water",
        entry_date="2026-12-08",
        meter_reading=Decimal("3420"),
        daily_usage=Decimal("380"),
        note="Standard weekday",
    )


@pytest.fixture
def savings_goal(db, user):
    from apps.savings.models import SavingsGoal
    return SavingsGoal.objects.create(
        user=user,
        target_dollars=1600,
        current_saved_dollars=1190,
        total_water_saved_l=18450,
        total_electricity_saved_kwh=2640,
    )
