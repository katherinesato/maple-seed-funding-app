"""Integration test: the eight Active programs of programs.json give real levels.

It reads the real file and builds each Active program with its provider and
criteria, then evaluates real answers, so a change in the data or in the
rules that breaks Match shows up here.
"""

import json
from pathlib import Path

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.criterion_from_dict import criterion_from_dict
from domain.vocabulary import (
    EmployeeBand,
    Goal,
    MatchLevel,
    ProgramStatus,
    ProviderLevel,
    Province,
    Sector,
    Structure,
    SupportType,
    Verdict,
)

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


def text(record, field):
    english = record.get(f"{field}_en")
    if not english:
        return None
    return LocalizedText(en=english, fr=record.get(f"{field}_fr") or None)


@pytest.fixture(scope="module")
def active_programs():
    catalogue = json.loads(PROGRAMS_JSON.read_text(encoding="utf-8"))
    providers = {
        p["id"]: Provider(
            id=p["id"],
            name=text(p, "name"),
            level=ProviderLevel(p["level"]),
            region_code=p.get("region_code"),
        )
        for p in catalogue["providers"]
    }
    programs = {}
    for p in catalogue["programs"]:
        if p["status"] != ProgramStatus.ACTIVE:
            continue
        programs[p["slug"]] = Program(
            id=p["id"],
            slug=p["slug"],
            title=text(p, "title"),
            summary=text(p, "summary"),
            description=text(p, "description"),
            provider=providers[p["provider_id"]],
            support_type=SupportType(p["support_type"]),
            regions=tuple(p["regions"]),
            status=ProgramStatus.ACTIVE,
            criteria=tuple(criterion_from_dict(rule) for rule in p["criteria"]),
        )
    return programs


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
