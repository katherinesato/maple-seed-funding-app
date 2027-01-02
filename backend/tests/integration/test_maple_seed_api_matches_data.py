"""Integration test: the API answers with the real programs.json.

The application is built the way the server builds it, with
MapleSeedApi.from_environment, so a problem in the catalogue, the default
path or the environment variables shows up here.
"""

import pytest
from fastapi.testclient import TestClient

from api.maple_seed_api import MapleSeedApi

IRAP = "nrc-irap-financial-assistance"

# The Ontario manufacturer of the matching tests, as the screen will send it.
ONTARIO_MANUFACTURER = {
    "province": "ON",
    "sector": "manufacturing",
    "employees": "micro",
    "goal": "research_and_development",
    "structure": "for_profit_corporation",
}


@pytest.fixture
def client(monkeypatch):
    monkeypatch.delenv("PROGRAMS_JSON", raising=False)
    monkeypatch.delenv("ALLOWED_ORIGINS", raising=False)
    return TestClient(MapleSeedApi.from_environment())


def test_the_eight_active_programs_come_back_match_first(client):
    results = client.post("/match", json=ONTARIO_MANUFACTURER).json()["results"]
    assert len(results) == 8
    assert results[0]["level"] == "match"
    matches = [r["slug"] for r in results if r["level"] == "match"]
    assert IRAP in matches


def test_irap_comes_in_french(client):
    body = dict(ONTARIO_MANUFACTURER, language="fr")
    results = client.post("/match", json=body).json()["results"]
    irap = next(r for r in results if r["slug"] == IRAP)
    assert irap["title"] == "Aide financi\u00e8re du PARI CNRC"
    assert irap["provider"] == "Conseil national de recherches Canada"
    assert [v["position"] for v in irap["confirm_before_applying"]] == [5]


def test_allowed_origins_are_read_from_the_environment(monkeypatch):
    monkeypatch.delenv("PROGRAMS_JSON", raising=False)
    monkeypatch.setenv("ALLOWED_ORIGINS", "http://localhost:5173, https://example.ca")
    test_client = TestClient(MapleSeedApi.from_environment())
    answer = test_client.options(
        "/match",
        headers={"Origin": "https://example.ca", "Access-Control-Request-Method": "POST"},
    )
    assert answer.headers.get("access-control-allow-origin") == "https://example.ca"


def test_a_missing_catalogue_stops_the_server(monkeypatch, tmp_path):
    monkeypatch.setenv("PROGRAMS_JSON", str(tmp_path / "missing.json"))
    with pytest.raises(OSError):
        MapleSeedApi.from_environment()


def test_the_search_without_filters_lists_every_visible_program(client):
    body = client.get("/programs").json()
    assert body["total"] > 1500
    assert len(body["results"]) == 20


def test_the_search_for_ontario_finds_irap(client):
    body = client.get("/programs", params={"province": "ON", "text": "IRAP", "limit": 100}).json()
    assert IRAP in [r["slug"] for r in body["results"]]


def test_reviewed_only_gives_the_eight_active_programs(client):
    body = client.get("/programs", params={"reviewed_only": "true", "limit": 100}).json()
    assert body["total"] == 8
    assert {r["status"] for r in body["results"]} == {"active"}


def test_the_irap_page_in_french(client):
    page = client.get(f"/programs/{IRAP}", params={"language": "fr"}).json()
    assert page["title"] == "Aide financi\u00e8re du PARI CNRC"
    assert page["regions"] == ["Tout le Canada"]
    assert [c["position"] for c in page["criteria"]] == [1, 2, 3, 4, 5]


def test_the_questions_of_the_real_server(client):
    data = client.get("/questions", params={"language": "fr"}).json()
    assert len(data["questions"]) == 5
    assert data["questions"][1]["options"][0] == {"value": "manufacturing", "label": "Fabrication"}
    answers = {q["key"]: q["options"][0]["value"] for q in data["questions"]}
    assert client.post("/match", json=answers).status_code == 200


def test_the_search_filters_by_level_and_region_like_the_checkboxes(client):
    federal = client.get("/programs", params={"provider_level": "federal", "limit": 100}).json()
    assert federal["total"] > 0
    assert {p["provider_level"] for p in federal["results"]} == {"federal"}
    alberta = client.get("/programs", params={"region": "AB", "limit": 100}).json()
    places = {name for p in alberta["results"] for name in p["regions"]}
    assert places <= {"Alberta", "All of Canada"}


def test_an_unknown_region_is_refused(client):
    assert client.get("/programs", params={"region": "XX"}).status_code == 422
