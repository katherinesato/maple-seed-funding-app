"""Integration test: the vocabulary covers every value in the real catalogue.

Reads data/processed/programs.json. If the curation (reviews.json) and the code
ever disagree on a value, this test says which one.
"""

import json
from pathlib import Path

import pytest

from domain.catalogue.region import REGION_CODES
from domain.vocabulary import (
    Goal,
    ProgramStatus,
    ProviderLevel,
    Sector,
    Structure,
    SupportType,
)

CATALOGUE = Path(__file__).resolve().parents[3] / "data" / "processed" / "programs.json"

# Which vocabulary each kind of rule uses, and in which rule fields.
RULE_VOCABULARY = {
    "province": (REGION_CODES, ("regions",)),
    "sector": ({s.value for s in Sector}, ("include", "exclude")),
    "structure": ({s.value for s in Structure}, ("allowed",)),
    "goal": ({g.value for g in Goal}, ("any_of", "related")),
}


@pytest.fixture(scope="module")
def catalogue():
    return json.loads(CATALOGUE.read_text(encoding="utf-8"))


def test_statuses_and_support_types_are_known(catalogue):
    for program in catalogue["programs"]:
        ProgramStatus(program["status"])
        SupportType(program["support_type"])


def test_provider_levels_and_regions_are_known(catalogue):
    for provider in catalogue["providers"]:
        ProviderLevel(provider["level"])
        assert provider["region_code"] in (None, *REGION_CODES), provider["id"]


def test_program_regions_are_known(catalogue):
    for program in catalogue["programs"]:
        assert set(program["regions"]) <= REGION_CODES, program["id"]


def test_criterion_values_are_known(catalogue):
    for program in catalogue["programs"]:
        for criterion in program.get("criteria") or []:
            allowed, fields = RULE_VOCABULARY.get(criterion["kind"], (None, ()))
            for field in fields:
                for value in criterion["rule"].get(field, []):
                    assert value in allowed, f'{program["id"]}: {criterion["kind"]}.{field} = {value!r}'
