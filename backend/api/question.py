"""Question: one question of Find My Support, as GET /questions sends it.

A Data Transfer Object (DTO): the question, its help line, "why we ask" and
its options, already in the language asked for.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from api.question_option import QuestionOption
from domain.questionnaire import Questionnaire
from domain.vocabulary import Language


class Question(BaseModel):
    """One question of the Find My Support questionnaire.

    Attributes:
        key (str): The name of the field in POST /match that holds the answer,
            for example "employees".
        text (str): The question, for example "How many employees do you
            have?".
        help (str): The line under the question.
        why (str): Why the site asks, shown under "Why we ask".
        options (list[QuestionOption]): The options, in the order the screen
            shows them. "I'm not sure" is not among them.
    """

    model_config = ConfigDict(frozen=True)

    key: str
    text: str
    help: str
    why: str
    options: list[QuestionOption]

    @classmethod
    def from_questionnaire(
        cls, questionnaire: Questionnaire, key: str, language: Language
    ) -> Question:
        """Translate one question of the Questionnaire.

        Args:
            questionnaire (Questionnaire): The questions of the product.
            key (str): The key of the question, for example "employees".
            language (Language): The language of the answer.

        Returns:
            Question: For "employees" in English, text="How many employees do
            you have?" and four options, "1 to 9" first.

        Raises:
            KeyError: If the key is not one of questionnaire.keys().
        """
        return cls(
            key=key,
            text=questionnaire.text(key).in_language(language),
            help=questionnaire.help(key).in_language(language),
            why=questionnaire.why(key).in_language(language),
            options=[
                QuestionOption.from_option(value, label, language)
                for value, label in questionnaire.options(key)
            ],
        )
