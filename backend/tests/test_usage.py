import pytest


@pytest.mark.django_db
class TestUsage:
    def test_list_own_entries(self, auth_client, usage_entry):
        res = auth_client.get("/api/usage/")
        assert res.status_code == 200
        assert len(res.data) >= 1

    def test_filter_by_mode_and_month(self, auth_client, usage_entry):
        res = auth_client.get("/api/usage/?mode=water&month=2026-12")
        assert res.status_code == 200
        for item in res.data:
            assert item["mode"] == "water"

    def test_anonymous_blocked(self, api_client):
        res = api_client.get("/api/usage/")
        assert res.status_code == 401

    def test_add_entry(self, auth_client):
        res = auth_client.post("/api/usage/", {
            "mode": "water",
            "entry_date": "2026-12-09",
            "meter_reading": "3800",
            "note": "Evening read",
        })
        assert res.status_code == 201
        assert res.data["mode"] == "water"
        assert float(res.data["meter_reading"]) == 3800.0

    def test_update_entry(self, auth_client, usage_entry):
        res = auth_client.patch(f"/api/usage/{usage_entry.id}/", {
            "meter_reading": "3500",
            "note": "Updated",
        })
        assert res.status_code == 200
        assert float(res.data["meter_reading"]) == 3500.0

    def test_other_user_cannot_edit(self, other_auth_client, usage_entry):
        res = other_auth_client.patch(f"/api/usage/{usage_entry.id}/", {
            "meter_reading": "9999",
        })
        assert res.status_code == 404
