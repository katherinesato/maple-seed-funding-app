"""Unit tests for api/question.py (no files read)."""

import pytest

from api.match_request import MatchRequest
from api.question import Question
from domain.questionnaire import Questionnaire
from domain.vocabulary import Language

QUESTIONNAIRE = Questionnaire()


def test_the_employees_question_in_english():
    question = Question.from_questionnaire(QUESTIONNAIRE, "employees", Language.EN)
    assert question.key == "employees"
    assert question.text == "How many employees do you have?"
    assert question.help == "Include full-time and part-time staff."
    assert [o.value for o in question.options] == ["micro", "small", "medium", "large"]
    assert question.options[0].label == "1 to 9"


def test_the_province_question_in_french():
    question = Question.from_questionnaire(QUESTIONNAIRE, "province", Language.FR)
    assert question.text == "O\u00f9 votre entreprise est-elle \u00e9tablie?"
    assert question.options[1].label == "Qu\u00e9bec"
    assert question.why.startswith("Beaucoup de programmes")


def test_not_sure_is_not_an_option():
    question = Question.from_questionnaire(QUESTIONNAIRE, "structure", Language.EN)
    assert "I'm not sure" not in [o.label for o in question.options]
    assert len(question.options) == 3


def test_the_json_uses_the_contract_names():
    data = Question.from_questionnaire(QUESTIONNAIRE, "goal", Language.EN).model_dump(mode="json")
    assert list(data) == ["key", "text", "help", "why", "options"]


def test_an_unknown_key_is_refused():
    with pytest.raises(KeyError):
        Question.from_questionnaire(QUESTIONNAIRE, "revenue", Language.EN)


def test_every_key_is_an_answer_of_match_request():
    answers = set(MatchRequest.model_fields) - {"language"}
    assert set(QUESTIONNAIRE.keys()) == answers
