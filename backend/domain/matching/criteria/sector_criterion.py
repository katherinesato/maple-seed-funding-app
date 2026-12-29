"""SectorCriterion: the program accepts or excludes some sectors.

One of the seven kinds of EligibilityCriterion (a concrete strategy of the
Strategy pattern). Each kind has its own file, named after its class.

See Lesson 4, section 4 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.matching.eligibility_criterion import EligibilityCriterion
from domain.vocabulary import Sector, Verdict

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile
    from domain.matching.criterion_result import CriterionResult


@dataclass(frozen=True, kw_only=True)
class SectorCriterion(EligibilityCriterion):
    """The program accepts or excludes some sectors.

    Attributes:
        include (frozenset[Sector]): If not empty, the only sectors accepted.
        exclude (frozenset[Sector]): Sectors never accepted.

    Raises:
        ValueError: If both lists are empty.
    """

    include: frozenset[Sector] = frozenset()
    exclude: frozenset[Sector] = frozenset()

    def __post_init__(self) -> None:
        """Check that the rule has at least one list.

        Raises:
            ValueError: If include and exclude are both empty.
        """
        super().__post_init__()
        if not self.include and not self.exclude:
            raise ValueError("A sector rule needs an include or an exclude list.")

    def evaluate(self, profile: BusinessProfile) -> CriterionResult:
        """Compare the sector of the business with the lists.

        Args:
            profile (BusinessProfile): The answers of the questionnaire.

        Returns:
            CriterionResult: To confirm when there is no answer; Does not fit
            when the sector is excluded, or missing from a non-empty include
            list; Fits otherwise.
        """
        sector = profile.sector
        if sector is None:
            return self._result(Verdict.TO_CONFIRM)
        if sector in self.exclude or (self.include and sector not in self.include):
            return self._result(Verdict.DOES_NOT_FIT)
        return self._result(Verdict.FITS)
