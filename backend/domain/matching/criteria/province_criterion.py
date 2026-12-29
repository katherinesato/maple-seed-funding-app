"""ProvinceCriterion: the program is offered only in some regions.

One of the seven kinds of EligibilityCriterion (a concrete strategy of the
Strategy pattern). Each kind has its own file, named after its class.

See Lesson 4, section 4 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.matching.eligibility_criterion import EligibilityCriterion
from domain.catalogue.region import REGION_CODES, is_within
from domain.vocabulary import Province, Verdict

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile
    from domain.matching.criterion_result import CriterionResult

# Region codes of the provinces the questionnaire offers (ON, QC, BC, AB).
_LISTED_REGIONS = frozenset(p.region_code for p in Province if p.region_code)


@dataclass(frozen=True, kw_only=True)
class ProvinceCriterion(EligibilityCriterion):
    """The program is offered only in some regions.

    Attributes:
        regions (frozenset[str]): Region codes, such as {"ON"}; "CA" means
            anywhere in Canada.

    Raises:
        ValueError: If regions is empty or has an unknown code.
    """

    regions: frozenset[str]

    def __post_init__(self) -> None:
        """Check the region codes.

        Raises:
            ValueError: If regions is empty or has an unknown code.
        """
        super().__post_init__()
        if not self.regions:
            raise ValueError("A province rule needs at least one region.")
        unknown = sorted(set(self.regions) - REGION_CODES)
        if unknown:
            raise ValueError(f"Unknown region code(s): {', '.join(unknown)}.")

    def evaluate(self, profile: BusinessProfile) -> CriterionResult:
        """Compare the province of the business with the program's regions.

        Args:
            profile (BusinessProfile): The answers of the questionnaire.

        Returns:
            CriterionResult: Fits when the program covers all of Canada or the
            whole province; To confirm when there is no answer, when the
            program covers only part of the province (ON-SOUTH for ON), or
            when the business is in another province and the program covers
            one outside the list; Does not fit otherwise.
        """
        if profile.province is None:
            return self._result(Verdict.TO_CONFIRM)
        if "CA" in self.regions:
            return self._result(Verdict.FITS)
        code = profile.province.region_code
        if code is None:  # Province.OTHER
            outside = any(
                not any(is_within(r, listed) for listed in _LISTED_REGIONS)
                for r in self.regions
            )
            return self._result(Verdict.TO_CONFIRM if outside else Verdict.DOES_NOT_FIT)
        if any(is_within(code, r) for r in self.regions):
            return self._result(Verdict.FITS)
        if any(is_within(r, code) for r in self.regions):
            return self._result(Verdict.TO_CONFIRM)
        return self._result(Verdict.DOES_NOT_FIT)
