"""Unit tests for api/maple_seed_api.py (no files read)."""

import pytest
from fastapi.testclient import TestClient

from api.maple_seed_api import MapleSeedApi
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.vocabulary import ProgramStatus, SupportType
from repositories.in_memory_program_repository import InMemoryProgramRepository
from services.catalogue_service import CatalogueService
from services.matching_service import MatchingService

PROVIDER = Provider(id=1, name=LocalizedText(en="A ministry", fr="Un minist\u00e8re"))
SCREEN = "http://localhost:5173"


def program(program_id, title_en, title_fr, regions, status=ProgramStatus.ACTIVE):
    rule = ProvinceCriterion(
        position=1,
        explanation=LocalizedText(en="Where you are.", fr="O\u00f9 vous \u00eates."),
        regions=frozenset(regions),
    )
    assessed = OtherCriterion(
        position=2, explanation=LocalizedText(en="Assessed."), topic="assessment"
    )
    return Program(
        id=program_id,
        slug=title_en.lower().replace(" ", "-"),
        title=LocalizedText(en=title_en, fr=title_fr),
        summary=LocalizedText(en="A summary."),
        description=LocalizedText(en="A description."),
        provider=PROVIDER,
        support_type=SupportType.GRANTS_AND_FUNDING,
        regions=tuple(sorted(regions)),
        status=status,
        criteria=(rule, assessed) if status is ProgramStatus.ACTIVE else (),
    )


IN_QUEBEC = program(1, "Alpha in Quebec", "Alpha au Qu\u00e9bec", {"QC"})
IN_ONTARIO = program(2, "Zeta in Ontario", "Zeta en Ontario", {"ON"})
LISTED_CANADA = program(3, "Beta for Canada", "B\u00eata pour le Canada", {"CA"}, ProgramStatus.LISTED)
CLOSED = program(4, "Gamma closed", "Gamma ferm\u00e9", {"CA"}, ProgramStatus.CLOSED)


def client(allowed_origins=None):
    repository = InMemoryProgramRepository([IN_QUEBEC, IN_ONTARIO, LISTED_CANADA, CLOSED])
    api = MapleSeedApi(MatchingService(repository), CatalogueService(repository), allowed_origins)
    return TestClient(api.app)


def test_match_returns_the_results_in_order():
    answer = client().post("/match", json={"province": "ON"})
    assert answer.status_code == 200
    results = answer.json()["results"]
    assert [r["slug"] for r in results] == ["zeta-in-ontario", "alpha-in-quebec"]
    assert [r["level"] for r in results] == ["match", "not_a_match"]


def test_match_answers_in_french():
    answer = client().post("/match", json={"province": "ON", "language": "fr"})
    first = answer.json()["results"][0]
    assert first["title"] == "Zeta en Ontario"
    assert first["provider"] == "Un minist\u00e8re"
    assert first["criteria"][0]["explanation"] == "O\u00f9 vous \u00eates."


def test_rules_the_questionnaire_does_not_cover_come_apart():
    first = client().post("/match", json={"province": "ON"}).json()["results"][0]
    assert [v["position"] for v in first["criteria"]] == [1]
    assert [v["verdict"] for v in first["confirm_before_applying"]] == [
        "confirm_before_applying"
    ]


def test_an_empty_body_is_accepted_as_all_not_sure():
    answer = client().post("/match", json={})
    assert answer.status_code == 200
    assert {r["level"] for r in answer.json()["results"]} == {"maybe"}


@pytest.mark.parametrize(
    "body",
    [{"province": "XX"}, {"secter": "manufacturing"}, {"language": "es"}],
)
def test_a_wrong_answer_gives_422(body):
    answer = client().post("/match", json=body)
    assert answer.status_code == 422


def test_a_body_that_is_not_json_gives_422():
    answer = client().post(
        "/match", content="province=ON", headers={"Content-Type": "application/json"}
    )
    assert answer.status_code == 422


def test_health_says_ok():
    answer = client().get("/health")
    assert answer.status_code == 200
    assert answer.json() == {"status": "ok"}


def test_the_documentation_page_exists():
    assert client().get("/docs").status_code == 200


def preflight(test_client, origin):
    return test_client.options(
        "/match",
        headers={"Origin": origin, "Access-Control-Request-Method": "POST"},
    )


def test_cors_lets_the_screen_call_the_api():
    answer = preflight(client([SCREEN]), SCREEN)
    assert answer.headers.get("access-control-allow-origin") == SCREEN


def test_cors_refuses_another_address():
    answer = preflight(client([SCREEN]), "http://example.com")
    assert "access-control-allow-origin" not in answer.headers


def test_without_allowed_origins_no_address_is_let_in():
    answer = preflight(client(), SCREEN)
    assert "access-control-allow-origin" not in answer.headers


def test_programs_lists_the_visible_programs_by_title():
    answer = client().get("/programs")
    assert answer.status_code == 200
    body = answer.json()
    assert body["total"] == 3
    assert [r["slug"] for r in body["results"]] == [
        "alpha-in-quebec",
        "beta-for-canada",
        "zeta-in-ontario",
    ]


def test_programs_filters_by_province_and_reviewed_only():
    ontario = client().get("/programs", params={"province": "ON"}).json()
    assert [r["slug"] for r in ontario["results"]] == ["beta-for-canada", "zeta-in-ontario"]
    reviewed = client().get("/programs", params={"province": "ON", "reviewed_only": "true"}).json()
    assert [r["slug"] for r in reviewed["results"]] == ["zeta-in-ontario"]


def test_programs_comes_in_pages():
    body = client().get("/programs", params={"limit": 2, "offset": 2}).json()
    assert body["total"] == 3
    assert [r["slug"] for r in body["results"]] == ["zeta-in-ontario"]


def test_programs_answers_in_french_and_orders_by_the_french_title():
    body = client().get("/programs", params={"language": "fr"}).json()
    assert [r["title"] for r in body["results"]] == [
        "Alpha au Qu\u00e9bec",
        "B\u00eata pour le Canada",
        "Zeta en Ontario",
    ]


@pytest.mark.parametrize(
    "params",
    [{"province": "XX"}, {"limit": 500}, {"limit": 0}, {"offset": -1}, {"provnce": "ON"}],
)
def test_a_wrong_filter_gives_422(params):
    assert client().get("/programs", params=params).status_code == 422


def test_program_page_comes_with_its_rules():
    answer = client().get("/programs/zeta-in-ontario", params={"language": "fr"})
    assert answer.status_code == 200
    page = answer.json()
    assert page["title"] == "Zeta en Ontario"
    assert page["regions"] == ["Ontario"]
    assert [c["position"] for c in page["criteria"]] == [1, 2]


@pytest.mark.parametrize("slug", ["no-such-program", "gamma-closed"])
def test_an_unknown_or_closed_program_gives_404(slug):
    answer = client().get(f"/programs/{slug}")
    assert answer.status_code == 404
    assert answer.json() == {"detail": "Program not found"}


def test_questions_come_in_english_by_default():
    answer = client().get("/questions")
    assert answer.status_code == 200
    data = answer.json()
    assert [q["key"] for q in data["questions"]] == [
        "province",
        "sector",
        "employees",
        "goal",
        "structure",
    ]
    assert data["questions"][0]["text"] == "Where is your business based?"
    assert data["not_sure_label"] == "I'm not sure"


def test_questions_come_in_french():
    data = client().get("/questions", params={"language": "fr"}).json()
    assert data["questions"][2]["options"][0] == {"value": "micro", "label": "1 \u00e0 9"}


def test_an_unknown_language_gives_422():
    assert client().get("/questions", params={"language": "es"}).status_code == 422


def test_every_option_of_the_questions_is_accepted_by_match():
    data = client().get("/questions").json()
    for question in data["questions"]:
        for option in question["options"]:
            body = {question["key"]: option["value"]}
            assert client().post("/match", json=body).status_code == 200
