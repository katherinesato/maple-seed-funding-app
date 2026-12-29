"""StructureCriterion: the program accepts only some legal structures.

One of the seven kinds of EligibilityCriterion (a concrete strategy of the
Strategy pattern). Each kind has its own file, named after its class.

See Lesson 4, section 4 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.matching.eligibility_criterion import EligibilityCriterion
from domain.vocabulary import Structure, Verdict

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile
    from domain.matching.criterion_result import CriterionResult


@dataclass(frozen=True, kw_only=True)
class StructureCriterion(EligibilityCriterion):
    """The program accepts only some legal structures.

    Attributes:
        allowed (frozenset[Structure]): The structures accepted.

    Raises:
        ValueError: If allowed is empty.
    """

    allowed: frozenset[Structure]

    def __post_init__(self) -> None:
        """Check that at least one structure is allowed.

        Raises:
            ValueError: If allowed is empty.
        """
        super().__post_init__()
        if not self.allowed:
            raise ValueError("A structure rule needs at least one structure.")

    def evaluate(self, profile: BusinessProfile) -> CriterionResult:
        """Compare the structure of the business with the accepted ones.

        Args:
            profile (BusinessProfile): The answers of the questionnaire.

        Returns:
            CriterionResult: To confirm for "I'm not sure"; Fits when the
            structure is accepted; Does not fit otherwise.
        """
        if profile.structure is None:
            return self._result(Verdict.TO_CONFIRM)
        if profile.structure in self.allowed:
            return self._result(Verdict.FITS)
        return self._result(Verdict.DOES_NOT_FIT)
