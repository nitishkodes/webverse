import pytest


@pytest.mark.django_db
class TestBuildings:
    def test_list_buildings_public(self, api_client, building, another_building):
        res = api_client.get("/api/buildings/")
        assert res.status_code == 200
        codes = [b["code"] for b in res.data]
        assert "NT-420" in codes
        assert "SA-118" in codes

    def test_detail_building_public(self, api_client, building):
        res = api_client.get("/api/buildings/NT-420/")
        assert res.status_code == 200
        assert res.data["name"] == "North Tower"

    def test_detail_building_not_found(self, api_client):
        res = api_client.get("/api/buildings/XX-999/")
        assert res.status_code == 404
