"""Unit tests for domain/catalogue/program.py (no files read)."""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.matching.criteria.size_criterion import SizeCriterion
from domain.vocabulary import EmployeeBand, MatchLevel, ProgramStatus, Province, SupportType, Verdict

PROVIDER = Provider(id=1, name=LocalizedText(en="Ontario Ministry"))


def province_rule(position=1):
    return ProvinceCriterion(
        position=position, explanation=LocalizedText(en="Based in Ontario."), regions=frozenset({"ON"})
    )


def size_rule(position=2):
    return SizeCriterion(
        position=position, explanation=LocalizedText(en="Up to 499 employees."), max_employees=499
    )


def other_rule(position=3):
    return OtherCriterion(
        position=position, explanation=LocalizedText(en="Assessed by the program."), topic="assessment"
    )


def program(**fields):
    values = {
        "id": 1,
        "slug": "ontario-export-support",
        "title": LocalizedText(en="Ontario Export Support"),
        "summary": LocalizedText(en="Help to sell abroad."),
        "description": LocalizedText(en="A longer text."),
        "provider": PROVIDER,
        "support_type": SupportType.GRANTS_AND_FUNDING,
        "regions": ("ON",),
        "status": ProgramStatus.ACTIVE,
        "criteria": (province_rule(), size_rule()),
    }
    values.update(fields)
    return Program(**values)


def test_only_an_active_program_is_matchable():
    assert program().is_matchable()
    for status in (ProgramStatus.LISTED, ProgramStatus.NEEDS_REVIEW, ProgramStatus.CLOSED):
        assert not program(status=status, criteria=()).is_matchable()


def test_criteria_are_kept_in_order_of_position():
    shuffled = program(criteria=(other_rule(3), province_rule(1), size_rule(2)))
    assert [c.position for c in shuffled.criteria] == [1, 2, 3]


def test_evaluate_asks_every_criterion_and_combines_the_answers():
    profile = BusinessProfile(province=Province.ON, employees=EmployeeBand.SMALL)
    result = program().evaluate(profile)
    assert result.program.slug == "ontario-export-support"
    assert result.level is MatchLevel.MATCH
    assert [r.verdict for r in result.results] == [Verdict.FITS, Verdict.FITS]


def test_one_criterion_that_does_not_fit_gives_not_a_match():
    profile = BusinessProfile(province=Province.QC, employees=EmployeeBand.SMALL)
    assert program().evaluate(profile).level is MatchLevel.NOT_A_MATCH


def test_an_item_to_confirm_gives_maybe():
    profile = BusinessProfile(province=Province.ON)
    assert program().evaluate(profile).level is MatchLevel.MAYBE


def test_a_rule_the_questionnaire_does_not_cover_keeps_the_match():
    profile = BusinessProfile(province=Province.ON, employees=EmployeeBand.SMALL)
    with_other = program(criteria=(province_rule(), size_rule(), other_rule()))
    result = with_other.evaluate(profile)
    assert result.level is MatchLevel.MATCH
    assert [r.criterion.position for r in result.confirm_before_applying] == [3]


def test_a_program_that_is_not_active_is_not_evaluated():
    listed = program(status=ProgramStatus.NEEDS_REVIEW)
    with pytest.raises(ValueError):
        listed.evaluate(BusinessProfile(province=Province.ON))


def test_optional_fields_have_safe_defaults():
    listed = program(status=ProgramStatus.LISTED, criteria=(), regions=())
    assert listed.official_url is None
    assert listed.max_amount_cad is None
    assert listed.last_checked_on is None
    assert listed.regions == ()


@pytest.mark.parametrize(
    "fields",
    [
        {"id": 0},
        {"slug": " "},
        {"regions": ("XX",)},
        {"max_amount_cad": -1},
        {"criteria": (province_rule(1), size_rule(1))},
        {"criteria": ()},
    ],
    ids=["id", "slug", "region", "amount", "same-position", "active-without-criteria"],
)
def test_a_program_refuses_a_broken_contract(fields):
    with pytest.raises(ValueError):
        program(**fields)
