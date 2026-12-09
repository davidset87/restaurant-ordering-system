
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


@pytest.fixture
def sample_product(client):
    response = client.post(
        "/products/",
        json={
            "name": "Cheeseburger",
            "description": "Beef burger with cheese",
            "price": 14.99,
            "category": "Burgers",
            "is_available": True
        }
    )
    return response.json()


def test_create_order(client, sample_product):
    response = client.post(
        "/orders/",
        json={
            "customer_name": "David Setondo",
            "customer_email": "david@example.com",
            "items": [
                {
                    "product_id": sample_product["id"],
                    "quantity": 2
                }
            ]
        }
    )

    assert response.status_code == 201
    assert response.json()["total_price"] == 29.98
    assert response.json()["status"] == "pending"


def test_get_orders(client, sample_product):
    client.post(
        "/orders/",
        json={
            "customer_name": "David Setondo",
            "customer_email": "david@example.com",
            "items": [
                {
                    "product_id": sample_product["id"],
                    "quantity": 1
                }
            ]
        }
    )

    response = client.get("/orders/")

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_order_by_id(client, sample_product):
    create_response = client.post(
        "/orders/",
        json={
            "customer_name": "David Setondo",
            "customer_email": "david@example.com",
            "items": [
                {
                    "product_id": sample_product["id"],
                    "quantity": 1
                }
            ]
        }
    )

    order_id = create_response.json()["id"]

    response = client.get(f"/orders/{order_id}")

    assert response.status_code == 200
    assert response.json()["id"] == order_id


def test_update_order_status(client, sample_product):
    create_response = client.post(
        "/orders/",
        json={
            "customer_name": "David Setondo",
            "customer_email": "david@example.com",
            "items": [
                {
                    "product_id": sample_product["id"],
                    "quantity": 1
                }
            ]
        }
    )

    order_id = create_response.json()["id"]

    response = client.patch(
        f"/orders/{order_id}/status",
        json={"status": "confirmed"}
    )

    assert response.status_code == 200
    assert response.json()["status"] == "confirmed"


def test_create_order_with_nonexistent_product(client):
    response = client.post(
        "/orders/",
        json={
            "customer_name": "David Setondo",
            "customer_email": "david@example.com",
            "items": [
                {
                    "product_id": 999,
                    "quantity": 1
                }
            ]
        }
    )

    assert response.status_code == 404


def test_update_order_with_invalid_status(client, sample_product):
    create_response = client.post(
        "/orders/",
        json={
            "customer_name": "David Setondo",
            "customer_email": "david@example.com",
            "items": [
                {
                    "product_id": sample_product["id"],
                    "quantity": 1
                }
            ]
        }
    )

    order_id = create_response.json()["id"]

    response = client.patch(
        f"/orders/{order_id}/status",
        json={"status": "invalid_status"}
    )

    assert response.status_code == 400
