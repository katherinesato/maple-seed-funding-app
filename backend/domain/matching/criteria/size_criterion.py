"""SizeCriterion: the program accepts businesses within a number of employees.

One of the seven kinds of EligibilityCriterion (a concrete strategy of the
Strategy pattern). Each kind has its own file, named after its class.

See Lesson 4, section 4 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.matching.eligibility_criterion import EligibilityCriterion, check_limits, compare_band
from domain.vocabulary import Verdict

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile
    from domain.matching.criterion_result import CriterionResult


@dataclass(frozen=True, kw_only=True)
class SizeCriterion(EligibilityCriterion):
    """The program accepts businesses within a number of employees.

    Attributes:
        min_employees (int | None): Fewest employees accepted, or None.
        max_employees (int | None): Most employees accepted, or None.

    Raises:
        ValueError: If both limits are None, a limit is negative, or the
            minimum is greater than the maximum.
    """

    min_employees: int | None = None
    max_employees: int | None = None

    def __post_init__(self) -> None:
        """Check the limits.

        Raises:
            ValueError: If the limits are missing or inconsistent.
        """
        super().__post_init__()
        check_limits(self.min_employees, self.max_employees, "size")

    def evaluate(self, profile: BusinessProfile) -> CriterionResult:
        """Compare the employee band of the business with the limits.

        The band knows its own limits (Information Expert), so the rule asks
        the band instead of keeping a copy of the numbers.

        Args:
            profile (BusinessProfile): The answers of the questionnaire.

        Returns:
            CriterionResult: For "up to 499", Fits for 10 to 49, Does not fit
            for 500 or more, and To confirm when there is no answer or the
            band is partly inside the limits.
        """
        band = profile.employees
        if band is None:
            return self._result(Verdict.TO_CONFIRM)
        return self._result(
            compare_band(band.minimum, band.maximum, self.min_employees, self.max_employees)
        )
