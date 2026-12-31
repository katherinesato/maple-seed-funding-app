"""ProgramCriterion: one rule of a program, as its page shows it.

A Data Transfer Object (DTO): the text of an EligibilityCriterion
(domain/matching/eligibility_criterion.py) in the language asked for. Unlike
CriterionVerdict, it has no verdict, because on the program page nobody has
answered the questionnaire.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from domain.matching.eligibility_criterion import EligibilityCriterion
from domain.vocabulary import Language


class ProgramCriterion(BaseModel):
    """One published rule of a program, in one language.

    Attributes:
        position (int): Order of the rule on the program page, from 1.
        explanation (str): The rule in plain words.
        source_url (str | None): The official page the rule comes from.
    """

    model_config = ConfigDict(frozen=True)

    position: int
    explanation: str
    source_url: str | None = None

    @classmethod
    def from_criterion(
        cls, criterion: EligibilityCriterion, language: Language
    ) -> ProgramCriterion:
        """Translate one rule for the program page.

        Args:
            criterion (EligibilityCriterion): The rule.
            language (Language): The language of the answer.

        Returns:
            ProgramCriterion: For example position=1 and explanation="Your
            business must be incorporated and run for profit." for the first
            rule of IRAP in English.
        """
        return cls(
            position=criterion.position,
            explanation=criterion.explanation.in_language(language),
            source_url=criterion.source_url,
        )
