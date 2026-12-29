"""Unit tests for domain/accounts/business_profile.py (no files read)."""

import dataclasses

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.vocabulary import EmployeeBand, Goal, Province, Sector, Structure

FULL_ANSWERS = {
    "province": "ON",
    "sector": "manufacturing",
    "employees": "small",
    "goal": "export",
    "structure": "for_profit_corporation",
}


def test_from_answers_converts_every_answer():
    profile = BusinessProfile.from_answers(FULL_ANSWERS)
    assert profile == BusinessProfile(
        province=Province.ON,
        sector=Sector.MANUFACTURING,
        employees=EmployeeBand.SMALL,
        goal=Goal.EXPORT,
        structure=Structure.FOR_PROFIT_CORPORATION,
    )
    assert profile.revenue is None


@pytest.mark.parametrize("unanswered", [None, ""])
def test_unanswered_question_is_none(unanswered):
    profile = BusinessProfile.from_answers({**FULL_ANSWERS, "structure": unanswered})
    assert profile.structure is None


def test_question_left_out_is_none():
    profile = BusinessProfile.from_answers({"province": "QC"})
    assert profile.province is Province.QC
    assert profile.sector is None
    assert profile.goal is None


def test_answer_outside_the_list_is_refused():
    with pytest.raises(ValueError, match="sector"):
        BusinessProfile.from_answers({**FULL_ANSWERS, "sector": "export"})


def test_unknown_question_is_refused():
    with pytest.raises(ValueError, match="secter"):
        BusinessProfile.from_answers({"secter": "manufacturing"})


def test_is_complete_with_the_first_four_answers():
    answers = {**FULL_ANSWERS, "structure": None}
    assert BusinessProfile.from_answers(answers).is_complete()


@pytest.mark.parametrize("question", ["province", "sector", "employees", "goal"])
def test_is_not_complete_without_one_of_the_first_four(question):
    answers = {**FULL_ANSWERS, question: None}
    assert not BusinessProfile.from_answers(answers).is_complete()


def test_profile_cannot_be_changed():
    profile = BusinessProfile.from_answers(FULL_ANSWERS)
    with pytest.raises(dataclasses.FrozenInstanceError):
        profile.goal = Goal.DIGITALIZE
