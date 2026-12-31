"""Unit tests for api/program_detail.py (no files read)."""

from datetime import date

from api.program_detail import ProgramDetail
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.vocabulary import Language, ProgramStatus, ProviderLevel, SupportType

PROVIDER = Provider(
    id=4,
    name=LocalizedText(en="National Research Council Canada", fr="Conseil national de recherches Canada"),
    level=ProviderLevel.FEDERAL,
)
IN_CANADA = ProvinceCriterion(
    position=1, explanation=LocalizedText(en="In Canada.", fr="Au Canada."), regions=frozenset({"CA"})
)
ASSESSED = OtherCriterion(position=2, explanation=LocalizedText(en="An advisor assesses you."), topic="assessment")


def program(criteria, status=ProgramStatus.ACTIVE):
    return Program(
        id=4,
        slug="nrc-irap-financial-assistance",
        title=LocalizedText(en="NRC IRAP Financial Assistance", fr="Aide financi\u00e8re du PARI CNRC"),
        summary=LocalizedText(en="Financial support."),
        description=LocalizedText(en="A contribution.", fr="Une contribution."),
        provider=PROVIDER,
        support_type=SupportType.GRANTS_AND_FUNDING,
        regions=("CA", "ON"),
        max_amount_cad=1_000_000,
        status=status,
        last_checked_on=date(2026, 12, 28),
        criteria=criteria,
    )


def test_the_page_comes_in_french():
    page = ProgramDetail.from_program(program((IN_CANADA, ASSESSED)), Language.FR)
    assert page.title == "Aide financi\u00e8re du PARI CNRC"
    assert page.description == "Une contribution."
    assert page.provider == "Conseil national de recherches Canada"


def test_regions_come_by_name():
    page = ProgramDetail.from_program(program((IN_CANADA,)), Language.EN)
    assert page.regions == ["All of Canada", "Ontario"]


def test_rules_come_in_order_without_a_verdict():
    page = ProgramDetail.from_program(program((ASSESSED, IN_CANADA)), Language.EN)
    assert [c.position for c in page.criteria] == [1, 2]
    assert "verdict" not in page.model_dump()["criteria"][0]


def test_a_listed_program_has_no_rules():
    page = ProgramDetail.from_program(program((), ProgramStatus.LISTED), Language.EN)
    assert page.criteria == []


def test_the_json_keeps_level_amount_and_date():
    data = ProgramDetail.from_program(program((IN_CANADA,)), Language.EN).model_dump(mode="json")
    assert data["provider_level"] == "federal"
    assert data["max_amount_cad"] == 1_000_000
    assert data["last_checked_on"] == "2026-12-28"
