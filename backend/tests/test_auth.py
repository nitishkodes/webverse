import pytest


@pytest.mark.django_db
class TestRegister:
    def test_register_success(self, api_client, building):
        res = api_client.post("/api/auth/register/", {
            "full_name": "Test User",
            "email": "new@test.com",
            "phone": "+1555000002",
            "building_code": "NT-420",
            "unit_number": "B-02",
            "password": "SecurePass123!",
            "confirm_password": "SecurePass123!",
        })
        assert res.status_code == 201
        assert "access" in res.data
        assert "refresh" in res.data
        assert res.data["user"]["email"] == "new@test.com"

    def test_register_duplicate_email(self, api_client, user, building):
        res = api_client.post("/api/auth/register/", {
            "full_name": "Dup",
            "email": "maya@test.com",
            "building_code": "NT-420",
            "unit_number": "C-01",
            "password": "SecurePass123!",
            "confirm_password": "SecurePass123!",
        })
        assert res.status_code == 400

    def test_register_invalid_building_code(self, api_client):
        res = api_client.post("/api/auth/register/", {
            "full_name": "Bad",
            "email": "bad@test.com",
            "building_code": "XX-999",
            "unit_number": "Z-01",
            "password": "SecurePass123!",
            "confirm_password": "SecurePass123!",
        })
        assert res.status_code == 400

    def test_register_password_mismatch(self, api_client, building):
        res = api_client.post("/api/auth/register/", {
            "full_name": "Mismatch",
            "email": "mis@test.com",
            "building_code": "NT-420",
            "unit_number": "D-01",
            "password": "SecurePass123!",
            "confirm_password": "WrongPass!",
        })
        assert res.status_code == 400


@pytest.mark.django_db
class TestLogin:
    def test_login_success(self, api_client, user):
        res = api_client.post("/api/auth/login/", {
            "email": "maya@test.com",
            "password": "TestPass123!",
        })
        assert res.status_code == 200
        assert "access" in res.data
        assert res.data["user"]["email"] == "maya@test.com"

    def test_login_wrong_password(self, api_client, user):
        res = api_client.post("/api/auth/login/", {
            "email": "maya@test.com",
            "password": "wrong",
        })
        assert res.status_code == 401

    def test_login_nonexistent_user(self, api_client):
        res = api_client.post("/api/auth/login/", {
            "email": "ghost@test.com",
            "password": "anything",
        })
        assert res.status_code == 401


@pytest.mark.django_db
class TestMe:
    def test_me_authenticated(self, auth_client, user):
        res = auth_client.get("/api/auth/me/")
        assert res.status_code == 200
        assert res.data["email"] == user.email
        assert res.data["full_name"] == user.full_name

    def test_me_anonymous(self, api_client):
        res = api_client.get("/api/auth/me/")
        assert res.status_code == 401

    def test_me_update(self, auth_client):
        res = auth_client.patch("/api/auth/me/", {"full_name": "Maya Updated"})
        assert res.status_code == 200
        assert res.data["full_name"] == "Maya Updated"


@pytest.mark.django_db
class TestLogout:
    def test_logout_blacklists_refresh(self, api_client, user):
        login = api_client.post("/api/auth/login/", {
            "email": "maya@test.com",
            "password": "TestPass123!",
        })
        refresh = login.data["refresh"]
        api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        res = api_client.post("/api/auth/logout/", {"refresh": refresh})
        assert res.status_code == 204
        # Refresh token is now blacklisted
        api_client.credentials()
        res2 = api_client.post("/api/auth/token/refresh/", {"refresh": refresh})
        assert res2.status_code == 401
