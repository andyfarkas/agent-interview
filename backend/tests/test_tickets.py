from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client(tmp_path: Path):
    with TestClient(create_app(tmp_path / "tickets.sqlite3")) as test_client:
        yield test_client


def test_lists_tickets_with_pagination(client):
    first = client.get("/api/tickets").json()
    second = client.get("/api/tickets", params={"page": 2}).json()
    assert first["total"] == 54
    assert first["page_size"] == 10
    assert len(first["items"]) == 10
    assert [item["id"] for item in first["items"]] == list(range(1, 11))
    assert [item["id"] for item in second["items"]] == list(range(11, 21))
    assert {item["id"] for item in first["items"]}.isdisjoint(
        item["id"] for item in second["items"]
    )


def test_status_filter_applies_before_pagination(client):
    response = client.get("/api/tickets", params={"status": "open", "page_size": 5})
    assert response.status_code == 200
    result = response.json()
    assert result["total"] == 18
    assert len(result["items"]) == 5
    assert all(item["status"] == "open" for item in result["items"])
    assert {item["priority"] for item in result["items"]} == {"low", "medium", "high"}


def test_status_filter_is_retained_on_later_pages(client):
    result = client.get("/api/tickets", params={"status": "open", "page": 2}).json()
    assert result["total"] == 18
    assert result["page"] == 2
    assert [item["id"] for item in result["items"]] == list(range(31, 53, 3))
    assert all(item["status"] == "open" for item in result["items"])


@pytest.mark.parametrize("params", [
    {"status": "unknown"}, {"page": 0}, {"page_size": 0}, {"page_size": 101},
])
def test_rejects_invalid_parameters(client, params):
    assert client.get("/api/tickets", params=params).status_code == 422


def test_page_beyond_results_is_empty(client):
    result = client.get("/api/tickets", params={"page": 100}).json()
    assert result["items"] == []
    assert result["total"] == 54


def test_initialization_is_repeatable(tmp_path):
    path = tmp_path / "tickets.sqlite3"
    for _ in range(2):
        with TestClient(create_app(path)) as client:
            assert client.get("/api/tickets").json()["total"] == 54
