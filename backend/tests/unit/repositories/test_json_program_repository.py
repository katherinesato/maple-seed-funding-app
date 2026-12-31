"""Unit tests for repositories/json_program_repository.py (a small file written by the test)."""

import json
from datetime import date

import pytest

from domain.vocabulary import ProgramStatus, ProviderLevel
from repositories.json_program_repository import JsonProgramRepository
from repositories.program_filters import ProgramFilters

PROVIDER = {"id": 7, "name_en": "A ministry", "name_fr": "Un ministère", "level": "provincial", "region_code": "ON"}


def record(program_id, slug, **fields):
    values = {
        "id": program_id,
        "slug": slug,
        "provider_id": 7,
        "title_en": f"Program {program_id}",
        "title_fr": f"Programme {program_id}",
        "summary_en": "A summary.",
        "summary_fr": "Un résumé.",
        "description_en": "A description.",
        "description_fr": "Une description.",
        "official_url_en": "https://example.ca/en",
        "official_url_fr": "https://example.ca/fr",
        "support_type": "grants_and_funding",
        "status": "listed",
        "regions": ["ON"],
        "max_amount_cad": None,
        "last_checked_on": None,
        "criteria": [],
    }
    values.update(fields)
    return values


ACTIVE = record(
    2,
    "active-one",
    status="active",
    max_amount_cad=50_000,
    last_checked_on="2026-12-28",
    criteria=[
        {"position": 2, "kind": "other", "rule": {"topic": "assessment"}, "explanation_en": "Assessed."},
        {"position": 1, "kind": "province", "rule": {"regions": ["ON"]}, "explanation_en": "In Ontario."},
    ],
)


@pytest.fixture
def write_catalogue(tmp_path):
    def write(programs, providers=(PROVIDER,)):
        path = tmp_path / "programs.json"
        path.write_text(
            json.dumps({"providers": list(providers), "programs": programs}), encoding="utf-8"
        )
        return path

    return write


def test_reads_programs_with_their_provider_and_criteria(write_catalogue):
    repository = JsonProgramRepository(write_catalogue([record(1, "listed-one"), ACTIVE]))
    active = repository.find_by_slug("active-one")
    assert active.status is ProgramStatus.ACTIVE
    assert active.title.fr == "Programme 2"
    assert active.provider.level is ProviderLevel.PROVINCIAL
    assert active.max_amount_cad == 50_000
    assert active.last_checked_on == date(2026, 12, 28)
    assert [c.position for c in active.criteria] == [1, 2]


def test_programs_of_one_provider_share_the_same_object(write_catalogue):
    repository = JsonProgramRepository(write_catalogue([record(1, "a"), record(2, "b")]))
    assert repository.find_by_id(1).provider is repository.find_by_id(2).provider


def test_queries(write_catalogue):
    repository = JsonProgramRepository(write_catalogue([ACTIVE, record(1, "listed-one")]))
    assert [p.id for p in repository.find_all()] == [1, 2]
    assert repository.find_by_id(1).slug == "listed-one"
    assert repository.find_by_id(3) is None
    assert repository.find_by_slug("missing") is None
    active = repository.find_by_filters(ProgramFilters(statuses={ProgramStatus.ACTIVE}))
    assert [p.slug for p in active] == ["active-one"]


def test_a_french_only_link_is_used_in_both_languages(write_catalogue):
    french_only = record(1, "a", official_url_en=None, official_url_fr="https://example.ca/fr")
    repository = JsonProgramRepository(write_catalogue([french_only]))
    url = repository.find_by_id(1).official_url
    assert (url.en, url.fr) == ("https://example.ca/fr", "https://example.ca/fr")


def test_no_link_gives_none(write_catalogue):
    no_link = record(1, "a", official_url_en=None, official_url_fr=None)
    repository = JsonProgramRepository(write_catalogue([no_link]))
    assert repository.find_by_id(1).official_url is None


@pytest.mark.parametrize(
    "bad",
    [
        record(1, "a", status="approved"),
        record(1, "a", status="active"),
        record(1, "a", regions=["ONT"]),
        record(1, "a", provider_id=99),
        record(1, "a", criteria=[{"position": 1, "kind": "colour", "rule": {}, "explanation_en": "x"}]),
    ],
)
def test_a_wrong_record_stops_the_reading(write_catalogue, bad):
    with pytest.raises((ValueError, KeyError)):
        JsonProgramRepository(write_catalogue([bad]))


def test_a_repeated_slug_stops_the_reading(write_catalogue):
    with pytest.raises(ValueError):
        JsonProgramRepository(write_catalogue([record(1, "a"), record(2, "a")]))
