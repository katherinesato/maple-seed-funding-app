"""Unit tests for api/program_query.py (no files read)."""

import pytest
from pydantic import ValidationError

from api.program_query import ProgramQuery
from domain.vocabulary import Language, ProviderLevel, SupportType
from repositories.program_filters import ProgramFilters


def test_defaults_are_the_first_page_in_english_with_no_filter():
    query = ProgramQuery()
    assert (query.limit, query.offset, query.language) == (20, 0, Language.EN)
    assert query.to_filters() == ProgramFilters()


def test_to_filters_carries_every_filter():
    query = ProgramQuery.model_validate(
        {
            "province": "ON",
            "support_type": ["tax_credits", "expert_advice"],
            "text": "innovation",
            "reviewed_only": True,
        }
    )
    assert query.to_filters() == ProgramFilters(
        regions={"ON"},
        support_types={SupportType.TAX_CREDITS, SupportType.EXPERT_ADVICE},
        text="innovation",
        reviewed_only=True,
    )


def test_another_province_means_programs_for_all_of_canada():
    assert ProgramQuery(province="OTHER").to_filters().regions == frozenset({"CA"})


def test_ticked_regions_and_levels_become_filters():
    query = ProgramQuery.model_validate(
        {"region": ["AB", "CA"], "provider_level": ["federal", "non_profit"]}
    )
    assert query.to_filters() == ProgramFilters(
        regions={"AB", "CA"},
        provider_levels={ProviderLevel.FEDERAL, ProviderLevel.NON_PROFIT},
    )


def test_province_and_regions_add_up():
    assert ProgramQuery(province="QC", region=["YT"]).to_filters().regions == frozenset({"QC", "YT"})


@pytest.mark.parametrize(
    "data",
    [{"province": "XX"}, {"region": ["XX"]}, {"provider_level": ["galactic"]}, {"limit": 101}, {"limit": 0}, {"offset": -1}, {"provnce": "ON"}],
)
def test_wrong_parameters_are_refused(data):
    with pytest.raises(ValidationError):
        ProgramQuery.model_validate(data)
