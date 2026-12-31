"""Integration test: the eight Active programs of programs.json give real levels.

It reads the real file through JsonProgramRepository and evaluates real
answers, so a change in the data or in the rules that breaks Match shows up
here.
"""

from pathlib import Path

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.vocabulary import (
    EmployeeBand,
    Goal,
    MatchLevel,
    ProgramStatus,
    Province,
    Sector,
    Structure,
    Verdict,
)
from repositories.json_program_repository import JsonProgramRepository
from repositories.program_filters import ProgramFilters
from services.matching_service import MatchingService

PROGRAMS_JSON = Path(__file__).resolve().parents[3] / "data" / "processed" / "programs.json"

IRAP = "nrc-irap-financial-assistance"
FUTURPRENEUR = "futurpreneur-canada-core-start-up-program"

# A small manufacturer in Ontario that wants to do research and development.
ONTARIO_MANUFACTURER = BusinessProfile(
    province=Province.ON,
    sector=Sector.MANUFACTURING,
    employees=EmployeeBand.MICRO,
    goal=Goal.RESEARCH_AND_DEVELOPMENT,
    structure=Structure.FOR_PROFIT_CORPORATION,
)


@pytest.fixture(scope="module")
def active_programs():
    repository = JsonProgramRepository(PROGRAMS_JSON)
    active = repository.find_by_filters(ProgramFilters(statuses={ProgramStatus.ACTIVE}))
    return {program.slug: program for program in active}


def test_the_catalogue_has_eight_active_programs(active_programs):
    assert len(active_programs) == 8


def test_irap_is_a_match_for_an_ontario_manufacturer(active_programs):
    result = active_programs[IRAP].evaluate(ONTARIO_MANUFACTURER)
    assert result.level is MatchLevel.MATCH
    assert result.to_confirm == []
    assert [r.criterion.topic for r in result.confirm_before_applying] == ["assessment"]


def test_futurpreneur_stays_maybe_because_no_rule_can_be_assessed(active_programs):
    result = active_programs[FUTURPRENEUR].evaluate(ONTARIO_MANUFACTURER)
    assert result.level is MatchLevel.MAYBE
    assert {r.verdict for r in result.results} == {Verdict.CONFIRM_BEFORE_APPLYING}


def test_some_answers_give_a_match_for_seven_of_the_eight_programs(active_programs):
    matched = set()
    for province in (Province.ON, Province.QC, Province.BC, Province.AB, Province.OTHER):
        for sector in Sector:
            for employees in EmployeeBand:
                for goal in Goal:
                    for structure in Structure:
                        profile = BusinessProfile(
                            province=province,
                            sector=sector,
                            employees=employees,
                            goal=goal,
                            structure=structure,
                        )
                        for slug, program in active_programs.items():
                            if program.evaluate(profile).level is MatchLevel.MATCH:
                                matched.add(slug)
    assert len(matched) == 7
    assert FUTURPRENEUR not in matched


def test_the_service_returns_one_result_per_active_program():
    service = MatchingService(JsonProgramRepository(PROGRAMS_JSON))
    results = service.find_support(ONTARIO_MANUFACTURER)
    assert len(results) == 8
    assert results[0].level is MatchLevel.MATCH
    matches = [r.program.slug for r in results if r.level is MatchLevel.MATCH]
    assert IRAP in matches
