"""CriterionVerdict: the verdict of one rule, as the API sends it.

A Data Transfer Object (DTO): the translation of a CriterionResult
(domain/matching/criterion_result.py) into the shape of the API contract,
with the explanation already in the language asked for.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from domain.matching.criterion_result import CriterionResult
from domain.vocabulary import Language, Verdict


class CriterionVerdict(BaseModel):
    """The verdict of one rule of a program, in one language.

    Attributes:
        position (int): Order of the rule on the program page, from 1.
        verdict (Verdict): Fits, To confirm, Does not fit or Confirm before
            applying.
        explanation (str): The rule in plain words, in the language asked for.
        source_url (str | None): The official page the rule comes from.
    """

    model_config = ConfigDict(frozen=True)

    position: int
    verdict: Verdict
    explanation: str
    source_url: str | None = None

    @classmethod
    def from_result(cls, result: CriterionResult, language: Language) -> CriterionVerdict:
        """Translate the verdict of one rule for the API.

        Args:
            result (CriterionResult): The rule and its verdict.
            language (Language): The language of the answer.

        Returns:
            CriterionVerdict: For example position=1, verdict=Verdict.FITS and
            explanation="Votre entreprise doit être constituée en société et à
            but lucratif." when language is Language.FR.
        """
        criterion = result.criterion
        return cls(
            position=criterion.position,
            verdict=result.verdict,
            explanation=criterion.explanation.in_language(language),
            source_url=criterion.source_url,
        )
