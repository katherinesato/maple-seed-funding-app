"""Unit tests for api/match_request.py (no files read)."""

import pytest
from pydantic import ValidationError

from api.match_request import MatchRequest
from domain.accounts.business_profile import BusinessProfile
from domain.vocabulary import EmployeeBand, Goal, Language, Province, Sector, Structure


def test_missing_answers_are_none_and_english_is_the_default():
    request = MatchRequest.model_validate({"province": "ON"})
    assert request.province is Province.ON
    assert request.sector is None and request.structure is None
    assert request.language is Language.EN


def test_null_means_i_am_not_sure():
    request = MatchRequest.model_validate({"province": "ON", "structure": None})
    assert request.structure is None


def test_all_five_answers_and_french():
    request = MatchRequest.model_validate(
        {
            "province": "ON",
            "sector": "manufacturing",
            "employees": "micro",
            "goal": "research_and_development",
            "structure": "for_profit_corporation",
            "language": "fr",
        }
    )
    assert request.employees is EmployeeBand.MICRO
    assert request.language is Language.FR


@pytest.mark.parametrize(
    "body",
    [
        {"province": "XX"},
        {"secter": "manufacturing"},
        {"revenue": "under_300k"},
        {"language": "es"},
    ],
)
def test_wrong_json_is_refused(body):
    with pytest.raises(ValidationError):
        MatchRequest.model_validate(body)


def test_to_profile_gives_the_business_profile():
    request = MatchRequest(
        province=Province.ON,
        sector=Sector.MANUFACTURING,
        employees=EmployeeBand.MICRO,
        goal=Goal.RESEARCH_AND_DEVELOPMENT,
        structure=Structure.FOR_PROFIT_CORPORATION,
        language=Language.FR,
    )
    assert request.to_profile() == BusinessProfile(
        province=Province.ON,
        sector=Sector.MANUFACTURING,
        employees=EmployeeBand.MICRO,
        goal=Goal.RESEARCH_AND_DEVELOPMENT,
        structure=Structure.FOR_PROFIT_CORPORATION,
    )


def test_an_empty_request_gives_an_empty_profile():
    assert MatchRequest().to_profile() == BusinessProfile()
