import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base, get_db


@pytest.fixture
def client():
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine
    )

    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


def test_root_endpoint(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_create_product(client):
    product = {
        "name": "Test Burger",
        "description": "Delicious test burger",
        "price": 15.99,
        "category": "Burgers",
        "image_url": "https://example.com/burger.jpg",
        "is_available": True
    }

    response = client.post("/products/", json=product)

    assert response.status_code == 201
    assert response.json()["name"] == "Test Burger"
    assert response.json()["price"] == 15.99


def test_get_products(client):
    product = {
        "name": "Test Pizza",
        "description": "Cheese pizza",
        "price": 12.50,
        "category": "Pizza"
    }

    client.post("/products/", json=product)

    response = client.get("/products/")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Test Pizza"


def test_get_product_by_id(client):
    product = {
        "name": "Test Pasta",
        "price": 18.00,
        "category": "Pasta"
    }

    created = client.post("/products/", json=product)
    product_id = created.json()["id"]

    response = client.get(f"/products/{product_id}")

    assert response.status_code == 200
    assert response.json()["name"] == "Test Pasta"


def test_update_product(client):
    product = {
        "name": "Test Burger",
        "price": 12.99,
        "category": "Burgers"
    }

    created = client.post("/products/", json=product)
    product_id = created.json()["id"]

    updated_product = {
        "name": "Updated Burger",
        "price": 14.99,
        "category": "Burgers"
    }

    response = client.put(
        f"/products/{product_id}",
        json=updated_product
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Updated Burger"
    assert response.json()["price"] == 14.99


def test_delete_product(client):
    product = {
        "name": "Temporary Burger",
        "price": 10.00,
        "category": "Burgers"
    }

    created = client.post("/products/", json=product)
    product_id = created.json()["id"]

    response = client.delete(f"/products/{product_id}")

    assert response.status_code == 204

    check_response = client.get(f"/products/{product_id}")
    assert check_response.status_code == 404


def test_get_nonexistent_product(client):
    response = client.get("/products/999")
    assert response.status_code == 404
