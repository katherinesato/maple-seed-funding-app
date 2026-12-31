"""RevenueCriterion: the program accepts businesses within an annual revenue.

One of the seven kinds of EligibilityCriterion (a concrete strategy of the
Strategy pattern). Each kind has its own file, named after its class.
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
class RevenueCriterion(EligibilityCriterion):
    """The program accepts businesses within an annual revenue, in CAD.

    Attributes:
        min_cad (int | None): Lowest revenue accepted, or None.
        max_cad (int | None): Highest revenue accepted, or None.

    Raises:
        ValueError: If both limits are None, a limit is negative, or the
            minimum is greater than the maximum.
    """

    min_cad: int | None = None
    max_cad: int | None = None

    def __post_init__(self) -> None:
        """Check the limits.

        Raises:
            ValueError: If the limits are missing or inconsistent.
        """
        super().__post_init__()
        check_limits(self.min_cad, self.max_cad, "revenue")

    def evaluate(self, profile: BusinessProfile) -> CriterionResult:
        """Compare the revenue band of the business with the limits.

        Args:
            profile (BusinessProfile): The answers of the questionnaire.

        Returns:
            CriterionResult: Confirm before applying when there is no answer,
            which is always the case in MVP 1, because the questionnaire does
            not ask the revenue yet; otherwise the same comparison as the
            size rule, for example Fits for under $300K and "up to $10M".
        """
        band = profile.revenue
        if band is None:
            # Pending: once the revenue question exists, "I'm not sure" should
            # give To confirm again.
            return self._result(Verdict.CONFIRM_BEFORE_APPLYING)
        return self._result(
            compare_band(band.minimum, band.maximum, self.min_cad, self.max_cad)
        )
