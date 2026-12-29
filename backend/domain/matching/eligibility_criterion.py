"""EligibilityCriterion: one published rule of a program (the abstract class).

It is the strategy of the Strategy pattern. Each of its seven kinds lives in
a file of its own, named after its class (ProvinceCriterion ->
province_criterion.py, and so on). This file also has two helpers shared by
the size and revenue rules, check_limits and compare_band.

Every kind follows the same principle: Does not fit only when the answer
contradicts the rule for certain; any doubt gives To confirm.

See Lesson 4, section 4 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.matching.criterion_result import CriterionResult
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile


@dataclass(frozen=True, kw_only=True)
class EligibilityCriterion(ABC):
    """One published rule of a program.

    It is the strategy of the Strategy pattern: every kind of rule answers
    the same question, evaluate(profile), in its own way, and Program calls
    it without asking which kind it has. A plain EligibilityCriterion cannot
    be created, only one of the seven kinds.

    Attributes:
        position (int): Order of the rule on the program page, from 1.
        explanation (LocalizedText): The rule in plain words, written by the
            curator, in English and French.
        source_url (str | None): The official page the rule comes from.

    Raises:
        ValueError: If position is lower than 1.
    """

    position: int
    explanation: LocalizedText
    source_url: str | None = None

    def __post_init__(self) -> None:
        """Check the position.

        Runs right after the object is created; each kind adds its own checks.

        Raises:
            ValueError: If position is lower than 1.
        """
        if self.position < 1:
            raise ValueError("A criterion's position starts at 1.")

    @abstractmethod
    def evaluate(self, profile: BusinessProfile) -> CriterionResult:
        """Say whether a profile meets this rule.

        Args:
            profile (BusinessProfile): The answers of the questionnaire.

        Returns:
            CriterionResult: This criterion with Fits, To confirm or Does not
            fit.
        """

    def _result(self, verdict: Verdict) -> CriterionResult:
        """Wrap a verdict with this criterion.

        Args:
            verdict (Verdict): The verdict of this criterion.

        Returns:
            CriterionResult: For example CriterionResult(self, Verdict.FITS).
        """
        return CriterionResult(criterion=self, verdict=verdict)


def check_limits(minimum: int | None, maximum: int | None, kind: str) -> None:
    """Check the limits of a size or revenue rule.

    Args:
        minimum (int | None): Lower limit, or None.
        maximum (int | None): Upper limit, or None.
        kind (str): "size" or "revenue", for the error message.

    Raises:
        ValueError: If both are None, one is negative, or minimum > maximum.
    """
    if minimum is None and maximum is None:
        raise ValueError(f"A {kind} rule needs a minimum or a maximum.")
    if any(v is not None and v < 0 for v in (minimum, maximum)):
        raise ValueError(f"The limits of a {kind} rule cannot be negative.")
    if minimum is not None and maximum is not None and minimum > maximum:
        raise ValueError(f"The minimum of a {kind} rule is above its maximum.")


def compare_band(
    band_min: int, band_max: int | None, rule_min: int | None, rule_max: int | None
) -> Verdict:
    """Compare a band of values with the limits of a rule.

    Args:
        band_min (int): Lowest value of the band, for example 50.
        band_max (int | None): Highest value of the band, or None if open.
        rule_min (int | None): Lowest value accepted, or None.
        rule_max (int | None): Highest value accepted, or None.

    Returns:
        Verdict: FITS when the whole band is inside the limits, DOES_NOT_FIT
        when the whole band is outside, TO_CONFIRM when it is partly inside.
        For example, band 50–499 and rule "up to 100" give TO_CONFIRM.
    """
    low = 0 if rule_min is None else rule_min
    above = rule_max is not None and band_min > rule_max
    below = band_max is not None and band_max < low
    if above or below:
        return Verdict.DOES_NOT_FIT
    inside_low = band_min >= low
    inside_high = rule_max is None or (band_max is not None and band_max <= rule_max)
    return Verdict.FITS if inside_low and inside_high else Verdict.TO_CONFIRM
