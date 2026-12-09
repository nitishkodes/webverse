import pytest


@pytest.mark.django_db
class TestSavings:
    def test_get_goal_creates_if_missing(self, auth_client):
        res = auth_client.get("/api/savings/goal/")
        assert res.status_code == 200
        assert "target_dollars" in res.data

    def test_update_goal(self, auth_client, savings_goal):
        res = auth_client.put("/api/savings/goal/", {"target_dollars": 2000})
        assert res.status_code == 200
        assert res.data["target_dollars"] == 2000

    def test_update_goal_below_minimum(self, auth_client, savings_goal):
        res = auth_client.put("/api/savings/goal/", {"target_dollars": 50})
        assert res.status_code == 400

    def test_savings_anonymous(self, api_client):
        res = api_client.get("/api/savings/goal/")
        assert res.status_code == 401

    def test_history(self, auth_client, db, user):
        from apps.savings.models import MonthlySavingsSummary
        MonthlySavingsSummary.objects.create(
            user=user, year=2026, month=11,
            water_saved_l=3410, electricity_saved_kwh=490,
            cost_saved_usd=220, change_pct="+7.3%",
        )
        res = auth_client.get("/api/savings/history/")
        assert res.status_code == 200
        assert len(res.data) >= 1
        assert res.data[0]["month_label"] == "November 2026"
