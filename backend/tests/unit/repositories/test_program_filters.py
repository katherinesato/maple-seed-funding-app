"""Unit tests for repositories/program_filters.py (no files read)."""

import pytest

from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.vocabulary import ProgramStatus, ProviderLevel, SupportType
from repositories.program_filters import ProgramFilters

PROVIDER = Provider(id=1, name=LocalizedText(en="A ministry"))
RULE = ProvinceCriterion(position=1, explanation=LocalizedText(en="In Canada."), regions=frozenset({"CA"}))


def program(**fields):
    values = {
        "id": 1,
        "slug": "export-support",
        "title": LocalizedText(en="Export Support", fr="Soutien à l'exportation"),
        "summary": LocalizedText(en="Help to sell abroad."),
        "description": LocalizedText(en="A longer text."),
        "provider": PROVIDER,
        "support_type": SupportType.GRANTS_AND_FUNDING,
        "regions": ("CA",),
        "status": ProgramStatus.ACTIVE,
        "criteria": (RULE,),
    }
    values.update(fields)
    return Program(**values)


LISTED = program(status=ProgramStatus.LISTED, criteria=())


def test_empty_filters_accept_every_program():
    assert ProgramFilters().matches(program())
    assert ProgramFilters().matches(LISTED)


def test_status_filter():
    active_only = ProgramFilters(statuses={ProgramStatus.ACTIVE})
    assert active_only.matches(program())
    assert not active_only.matches(LISTED)


def test_reviewed_only_keeps_active_programs():
    reviewed = ProgramFilters(reviewed_only=True)
    assert reviewed.matches(program())
    assert not reviewed.matches(program(status=ProgramStatus.NEEDS_REVIEW))


def test_support_type_filter():
    loans = ProgramFilters(support_types={SupportType.LOANS_AND_CAPITAL})
    assert not loans.matches(program())
    assert loans.matches(program(support_type=SupportType.LOANS_AND_CAPITAL))


def test_provider_level_filter():
    federal = ProgramFilters(provider_levels={ProviderLevel.FEDERAL})
    assert not federal.matches(program())
    city = Provider(id=2, name=LocalizedText(en="A city"), level=ProviderLevel.MUNICIPAL)
    assert ProgramFilters(provider_levels={ProviderLevel.MUNICIPAL}).matches(program(provider=city))


@pytest.mark.parametrize(
    "program_regions, wanted, expected",
    [
        (("CA",), {"ON"}, True),
        (("ON",), {"ON"}, True),
        (("ON-SOUTH",), {"ON"}, False),
        (("QC",), {"ON"}, False),
        (("QC",), {"ON", "QC"}, True),
        ((), {"ON"}, False),
    ],
)
def test_region_filter_follows_the_region_tree(program_regions, wanted, expected):
    filters = ProgramFilters(regions=wanted)
    assert filters.matches(program(regions=program_regions)) is expected


@pytest.mark.parametrize("words", ["export", "EXPORT", "exportation", "sell abroad"])
def test_text_filter_looks_in_titles_and_summaries_in_both_languages(words):
    assert ProgramFilters(text=words).matches(program())


def test_text_filter_refuses_other_words():
    assert not ProgramFilters(text="hiring").matches(program())


def test_unknown_region_code_is_refused():
    with pytest.raises(ValueError):
        ProgramFilters(regions={"ONT"})


def test_filters_are_frozen():
    filters = ProgramFilters(statuses=[ProgramStatus.ACTIVE])
    assert filters.statuses == frozenset({ProgramStatus.ACTIVE})
    with pytest.raises(AttributeError):
        filters.text = "x"
