import uuid
import pytest


@pytest.mark.django_db
class TestNotFound:
    def test_api_unknown_route_returns_json_404(self, api_client):
        res = api_client.get("/api/this-does-not-exist/")
        assert res.status_code == 404

    def test_non_api_unknown_route_returns_404(self, api_client):
        res = api_client.get("/totally-unknown-page/")
        assert res.status_code == 404

    def test_waste_report_not_found(self, auth_client):
        res = auth_client.get(f"/api/waste-reports/{uuid.uuid4()}/")
        assert res.status_code == 404

    def test_consumption_not_found(self, auth_client):
        res = auth_client.get(f"/api/consumption/{uuid.uuid4()}/")
        assert res.status_code == 404

    def test_usage_not_found(self, auth_client):
        res = auth_client.patch(f"/api/usage/{uuid.uuid4()}/", {"note": "x"})
        assert res.status_code == 404
