import pytest


@pytest.mark.django_db
class TestWasteReports:
    def test_list_own_reports(self, auth_client, waste_report):
        res = auth_client.get("/api/waste-reports/")
        assert res.status_code == 200
        assert len(res.data) == 1
        assert res.data[0]["title"] == "Dock A · Plastic"

    def test_list_anonymous(self, api_client):
        res = api_client.get("/api/waste-reports/")
        assert res.status_code == 401

    def test_other_user_cannot_see_my_reports(self, other_auth_client, waste_report):
        res = other_auth_client.get("/api/waste-reports/")
        assert res.status_code == 200
        assert len(res.data) == 0

    def test_create_report(self, auth_client):
        res = auth_client.post("/api/waste-reports/", {
            "waste_type": "wet",
            "description": "Food waste bin",
            "address": "420 Harrison St · Floor 3",
            "coordinates": "37.786° N, 122.393° W",
            "zone_label": "FLOOR 3",
        })
        assert res.status_code == 201
        assert res.data["waste_type"] == "wet"
        assert res.data["status"] == "Reported"

    def test_create_invalid_waste_type(self, auth_client):
        res = auth_client.post("/api/waste-reports/", {
            "waste_type": "nuclear",
            "description": "Invalid",
            "address": "somewhere",
        })
        assert res.status_code == 400

    def test_cycle_status(self, auth_client, waste_report):
        res = auth_client.patch(
            f"/api/waste-reports/{waste_report.id}/status/",
            {"status": "Assigned"},
        )
        assert res.status_code == 200
        assert res.data["status"] == "Assigned"

    def test_other_user_cannot_cycle_status(self, other_auth_client, waste_report):
        res = other_auth_client.patch(
            f"/api/waste-reports/{waste_report.id}/status/",
            {"status": "Assigned"},
        )
        assert res.status_code in (403, 404)

    def test_delete_own_report(self, auth_client, waste_report):
        res = auth_client.delete(f"/api/waste-reports/{waste_report.id}/")
        assert res.status_code == 204

    def test_delete_other_user_report(self, other_auth_client, waste_report):
        res = other_auth_client.delete(f"/api/waste-reports/{waste_report.id}/")
        assert res.status_code in (403, 404)
