"""GoalCriterion: the program funds some goals.

One of the seven kinds of EligibilityCriterion (a concrete strategy of the
Strategy pattern). Each kind has its own file, named after its class.

See Lesson 4, section 4 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.matching.eligibility_criterion import EligibilityCriterion
from domain.vocabulary import Goal, Verdict

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile
    from domain.matching.criterion_result import CriterionResult


@dataclass(frozen=True, kw_only=True)
class GoalCriterion(EligibilityCriterion):
    """The program funds some goals.

    Attributes:
        any_of (frozenset[Goal]): The goals the program funds.
        related (frozenset[Goal]): Goals the program may also help with.

    Raises:
        ValueError: If any_of is empty.
    """

    any_of: frozenset[Goal]
    related: frozenset[Goal] = frozenset()

    def __post_init__(self) -> None:
        """Check that the program funds at least one goal.

        Raises:
            ValueError: If any_of is empty.
        """
        super().__post_init__()
        if not self.any_of:
            raise ValueError("A goal rule needs at least one goal in any_of.")

    def evaluate(self, profile: BusinessProfile) -> CriterionResult:
        """Compare the goal of the business with the program's goals.

        Args:
            profile (BusinessProfile): The answers of the questionnaire.

        Returns:
            CriterionResult: Fits when the goal is in any_of; To confirm when
            there is no answer or the goal is only related; Does not fit
            otherwise.
        """
        goal = profile.goal
        if goal is None:
            return self._result(Verdict.TO_CONFIRM)
        if goal in self.any_of:
            return self._result(Verdict.FITS)
        if goal in self.related:
            return self._result(Verdict.TO_CONFIRM)
        return self._result(Verdict.DOES_NOT_FIT)
