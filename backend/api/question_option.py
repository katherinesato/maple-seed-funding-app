"""QuestionOption: one option of a question, as GET /questions sends it.

A Data Transfer Object (DTO): the code the screen sends back in POST /match
and the words a person reads, already in the language asked for.
"""

from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, ConfigDict

from domain.localized_text import LocalizedText
from domain.vocabulary import Language


class QuestionOption(BaseModel):
    """One option of a question of Find My Support.

    Attributes:
        value (str): The code of the answer, for example "micro". It is the
            value the screen puts in the POST /match request.
        label (str): The words shown on the screen, for example "1 to 9".
    """

    model_config = ConfigDict(frozen=True)

    value: str
    label: str

    @classmethod
    def from_option(
        cls, value: StrEnum, label: LocalizedText, language: Language
    ) -> QuestionOption:
        """Translate one option of the Questionnaire.

        Args:
            value (StrEnum): The code, for example EmployeeBand.MICRO.
            label (LocalizedText): The words in both languages.
            language (Language): The language of the answer.

        Returns:
            QuestionOption: For example value="micro" and label="1 à 9" when
            language is Language.FR.
        """
        return cls(value=str(value), label=label.in_language(language))
