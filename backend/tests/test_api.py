from decimal import Decimal

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from accounts.models import Organization
from leads.models import Lead, LeadSource

User = get_user_model()


@pytest.fixture
def organization(db):
    return Organization.objects.create(name="BuildFlow Test Org", access_password="org-pass")


@pytest.fixture
def admin_user(organization):
    return User.objects.create_user(
        username="admin",
        email="admin@example.com",
        password="strong-pass-123",
        role=User.Role.ADMIN,
        organization=organization,
        team_visibility=True,
    )


@pytest.fixture
def viewer_user(organization):
    return User.objects.create_user(
        username="viewer",
        email="viewer@example.com",
        password="strong-pass-123",
        role=User.Role.VIEWER,
        organization=organization,
    )


@pytest.fixture
def lead_source(db):
    return LeadSource.objects.create(name="Website")


@pytest.fixture
def api_client():
    return APIClient()


@pytest.mark.django_db
def test_jwt_login_returns_tokens(api_client, admin_user):
    response = api_client.post(
        "/api/auth/login",
        {"email": "admin@example.com", "password": "strong-pass-123"},
        format="json",
    )

    assert response.status_code == 200
    assert "access" in response.data
    assert "refresh" in response.data
    assert response.data["user"]["role"] == User.Role.ADMIN


@pytest.mark.django_db
def test_leads_api_paginates_and_filters(api_client, admin_user, lead_source):
    api_client.force_authenticate(admin_user)
    for index in range(25):
        Lead.objects.create(
            name=f"Lead {index}",
            phone=f"+919999000{index:02d}",
            city="Bhopal" if index % 2 == 0 else "Indore",
            source=lead_source,
            project_type=Lead.ProjectType.RESIDENTIAL,
            budget=Decimal("5000000"),
            created_by=admin_user,
        )

    response = api_client.get("/api/leads/?page=1&page_size=10&city=Bhopal")

    assert response.status_code == 200
    assert response.data["count"] == 13
    assert len(response.data["results"]) == 10


@pytest.mark.django_db
def test_admin_can_create_and_update_lead(api_client, admin_user, lead_source):
    api_client.force_authenticate(admin_user)
    create_response = api_client.post(
        "/api/leads/",
        {
            "name": "Rajesh Sharma",
            "phone": "9876543210",
            "city": "Bhopal",
            "source": lead_source.id,
            "project_type": Lead.ProjectType.RESIDENTIAL,
            "budget": "5000000.00",
            "timeline": Lead.Timeline.ONE_MONTH,
            "notes": "Owns plot and wants 3BHK duplex.",
        },
        format="json",
    )

    assert create_response.status_code == 201
    lead_id = create_response.data["id"]

    update_response = api_client.patch(
        f"/api/leads/{lead_id}/",
        {"stage": Lead.Stage.CONTACTED, "notes": "First call completed."},
        format="json",
    )

    assert update_response.status_code == 200
    assert update_response.data["stage"] == Lead.Stage.CONTACTED


@pytest.mark.django_db
def test_viewer_cannot_create_lead(api_client, viewer_user, lead_source):
    api_client.force_authenticate(viewer_user)
    response = api_client.post(
        "/api/leads/",
        {
            "name": "Blocked Lead",
            "phone": "9876500000",
            "source": lead_source.id,
            "project_type": Lead.ProjectType.RESIDENTIAL,
            "budget": "1000000.00",
        },
        format="json",
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_lead_budget_must_be_positive(api_client, admin_user, lead_source):
    api_client.force_authenticate(admin_user)
    response = api_client.post(
        "/api/leads/",
        {
            "name": "Invalid Budget",
            "phone": "9876500001",
            "source": lead_source.id,
            "project_type": Lead.ProjectType.RESIDENTIAL,
            "budget": "-1.00",
        },
        format="json",
    )

    assert response.status_code == 400
    assert "budget" in response.data
