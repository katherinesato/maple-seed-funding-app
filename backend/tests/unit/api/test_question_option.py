"""Unit tests for api/question_option.py (no files read)."""

from api.question_option import QuestionOption
from domain.localized_text import LocalizedText
from domain.vocabulary import EmployeeBand, Language

LABEL = LocalizedText(en="1 to 9", fr="1 \u00e0 9")


def test_the_value_is_the_code_of_the_answer():
    option = QuestionOption.from_option(EmployeeBand.MICRO, LABEL, Language.EN)
    assert option.value == "micro"
    assert option.label == "1 to 9"


def test_the_label_comes_in_french():
    assert QuestionOption.from_option(EmployeeBand.MICRO, LABEL, Language.FR).label == "1 \u00e0 9"


def test_the_json_uses_the_contract_names():
    data = QuestionOption.from_option(EmployeeBand.MICRO, LABEL, Language.EN).model_dump(mode="json")
    assert data == {"value": "micro", "label": "1 to 9"}
