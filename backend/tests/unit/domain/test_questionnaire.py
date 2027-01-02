"""Unit tests for domain/questionnaire.py (no files read)."""

import pytest

from domain.localized_text import LocalizedText
from domain.questionnaire import Questionnaire
from domain.vocabulary import EmployeeBand, Goal, Province, Sector, Structure

QUESTIONNAIRE = Questionnaire()
CODES = {
    "province": Province,
    "sector": Sector,
    "employees": EmployeeBand,
    "goal": Goal,
    "structure": Structure,
}


def test_the_five_questions_come_in_the_order_of_the_prototype():
    assert QUESTIONNAIRE.keys() == ("province", "sector", "employees", "goal", "structure")


@pytest.mark.parametrize("key", QUESTIONNAIRE.keys())
def test_every_option_is_a_code_of_the_vocabulary(key):
    for value, _ in QUESTIONNAIRE.options(key):
        assert isinstance(value, CODES[key])


@pytest.mark.parametrize("key", QUESTIONNAIRE.keys())
def test_every_text_has_its_own_french(key):
    texts = [QUESTIONNAIRE.text(key), QUESTIONNAIRE.help(key), QUESTIONNAIRE.why(key)]
    texts += [label for _, label in QUESTIONNAIRE.options(key)]
    for text in texts:
        assert isinstance(text, LocalizedText)
        assert text.fr != text.en or text.en in {"Ontario", "Alberta"}


@pytest.mark.parametrize("key", QUESTIONNAIRE.keys())
def test_no_option_appears_twice(key):
    values = [value for value, _ in QUESTIONNAIRE.options(key)]
    assert len(values) == len(set(values))


def test_every_province_sector_size_and_goal_can_be_chosen():
    for key in ("province", "sector", "employees", "goal"):
        assert {value for value, _ in QUESTIONNAIRE.options(key)} == set(CODES[key])


def test_question_5_offers_three_structures():
    assert [value for value, _ in QUESTIONNAIRE.options("structure")] == [
        Structure.FOR_PROFIT_CORPORATION,
        Structure.UNINCORPORATED,
        Structure.NON_PROFIT,
    ]


def test_the_employees_question_uses_the_prototype_words():
    assert QUESTIONNAIRE.text("employees").en == "How many employees do you have?"
    assert QUESTIONNAIRE.options("employees")[0] == (
        EmployeeBand.MICRO,
        LocalizedText(en="1 to 9", fr="1 \u00e0 9"),
    )


def test_not_sure_is_in_both_languages():
    assert QUESTIONNAIRE.not_sure() == LocalizedText(en="I'm not sure", fr="Je ne suis pas s\u00fbr(e)")


def test_an_unknown_key_is_refused():
    with pytest.raises(KeyError):
        QUESTIONNAIRE.text("secter")
