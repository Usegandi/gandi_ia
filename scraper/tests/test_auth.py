from fastapi.testclient import TestClient
import os
import pytest
from main import app

client = TestClient(app)

def test_health_check():
    # Health check is currently outside the gmaps router dependencies in main.py
    # but I included the router with dependencies.
    # Wait, I put dependencies on include_router(gmaps.router), so /health should be free.
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_unauthorized_access():
    # Try to access a route without API key
    response = client.post("/scrape", json={})
    assert response.status_code == 403
    assert response.json() == {"detail": "Invalid API Key"}

def test_authorized_access_invalid_payload():
    # Use the correct API key but send invalid payload to verify auth passes
    os.environ["SCRAPER_API_KEY"] = "test-key"
    
    response = client.post(
        "/scrape", 
        json={}, 
        headers={"X-API-Key": "dummy-key-for-now"}
    )
    # Auth passes (403 avoided), but Pydantic fails (422) because payload is empty
    assert response.status_code == 422 
