import pytest


@pytest.mark.django_db
class TestDashboard:
    def test_dashboard_authenticated(self, auth_client):
        res = auth_client.get("/api/dashboard/")
        assert res.status_code == 200
        assert "water_this_month" in res.data
        assert "elec_this_month" in res.data
        assert "total_waste_reports" in res.data
        assert "savings_score" in res.data
        assert "recent_activity" in res.data
        assert "elec_trend_7d" in res.data

    def test_dashboard_anonymous(self, api_client):
        res = api_client.get("/api/dashboard/")
        assert res.status_code == 401

    def test_dashboard_with_data(self, auth_client, consumption_reading, waste_report, savings_goal):
        res = auth_client.get("/api/dashboard/")
        assert res.status_code == 200
        assert res.data["total_waste_reports"] == 1
        assert res.data["savings_score"] > 0
