"""QuestionnaireResponse: the JSON that GET /questions sends.

A Data Transfer Object (DTO): the five questions in order and the words of
"I'm not sure", so every text of the questionnaire comes from the back end.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from api.question import Question
from domain.questionnaire import Questionnaire
from domain.vocabulary import Language


class QuestionnaireResponse(BaseModel):
    """The questionnaire of Find My Support, ready for the screen.

    Attributes:
        questions (list[Question]): The five questions, in the order the screen
            asks them.
        not_sure_label (str): The words of the answer "I'm not sure", which the
            screen offers in every question and sends as null.
    """

    model_config = ConfigDict(frozen=True)

    questions: list[Question]
    not_sure_label: str

    @classmethod
    def from_questionnaire(
        cls, questionnaire: Questionnaire, language: Language
    ) -> QuestionnaireResponse:
        """Translate the whole Questionnaire.

        Args:
            questionnaire (Questionnaire): The questions of the product.
            language (Language): The language of the answer.

        Returns:
            QuestionnaireResponse: For Language.FR, five questions with
            "Où votre entreprise est-elle établie?" first and
            not_sure_label="Je ne suis pas sûr(e)".
        """
        return cls(
            questions=[
                Question.from_questionnaire(questionnaire, key, language)
                for key in questionnaire.keys()
            ],
            not_sure_label=questionnaire.not_sure().in_language(language),
        )
