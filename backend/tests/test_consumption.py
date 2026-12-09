import pytest


@pytest.mark.django_db
class TestConsumption:
    def test_list_own_readings(self, auth_client, consumption_reading):
        res = auth_client.get("/api/consumption/")
        assert res.status_code == 200
        assert len(res.data) >= 1

    def test_list_filter_by_mode(self, auth_client, consumption_reading):
        res = auth_client.get("/api/consumption/?mode=water")
        assert res.status_code == 200
        for item in res.data:
            assert item["mode"] == "water"

    def test_list_anonymous(self, api_client):
        res = api_client.get("/api/consumption/")
        assert res.status_code == 401

    def test_add_reading(self, auth_client):
        res = auth_client.post("/api/consumption/", {
            "mode": "water",
            "iso_date": "2026-12-09",
            "reading_value": "14700",
            "unit": "L",
            "note": "Morning check",
        })
        assert res.status_code == 201
        assert res.data["mode"] == "water"
        assert float(res.data["reading_value"]) == 14700.0

    def test_add_m3_reading_converted(self, auth_client):
        res = auth_client.post("/api/consumption/", {
            "mode": "water",
            "iso_date": "2026-12-10",
            "reading_value": "14.7",
            "unit": "m3",
            "note": "m3 input",
        })
        assert res.status_code == 201
        assert res.data["unit"] == "L"
        assert float(res.data["reading_value"]) == 14700.0

    def test_summary(self, auth_client, consumption_reading):
        res = auth_client.get("/api/consumption/summary/?mode=water")
        assert res.status_code == 200
        assert "today" in res.data
        assert "week" in res.data
        assert "month" in res.data

    def test_detail(self, auth_client, consumption_reading):
        res = auth_client.get(f"/api/consumption/{consumption_reading.id}/")
        assert res.status_code == 200
        assert str(consumption_reading.id) == res.data["id"]
