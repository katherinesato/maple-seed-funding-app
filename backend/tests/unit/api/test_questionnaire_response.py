"""Unit tests for api/questionnaire_response.py (no files read)."""

from api.questionnaire_response import QuestionnaireResponse
from domain.questionnaire import Questionnaire
from domain.vocabulary import Language

QUESTIONNAIRE = Questionnaire()


def test_the_five_questions_come_in_order():
    response = QuestionnaireResponse.from_questionnaire(QUESTIONNAIRE, Language.EN)
    assert [q.key for q in response.questions] == [
        "province",
        "sector",
        "employees",
        "goal",
        "structure",
    ]


def test_not_sure_comes_in_the_language_asked_for():
    assert QuestionnaireResponse.from_questionnaire(QUESTIONNAIRE, Language.EN).not_sure_label == "I'm not sure"
    assert (
        QuestionnaireResponse.from_questionnaire(QUESTIONNAIRE, Language.FR).not_sure_label
        == "Je ne suis pas s\u00fbr(e)"
    )


def test_every_text_is_in_french():
    response = QuestionnaireResponse.from_questionnaire(QUESTIONNAIRE, Language.FR)
    assert response.questions[0].text == "O\u00f9 votre entreprise est-elle \u00e9tablie?"
    assert response.questions[3].options[1].label == "Vendre \u00e0 l'international"


def test_the_json_uses_the_contract_names():
    data = QuestionnaireResponse.from_questionnaire(QUESTIONNAIRE, Language.EN).model_dump(mode="json")
    assert list(data) == ["questions", "not_sure_label"]
