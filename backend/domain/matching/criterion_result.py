"""CriterionResult: the verdict of one criterion for one profile.

A value object: computed on every search and never stored.

See Lesson 4, section 5 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.vocabulary import Verdict

if TYPE_CHECKING:
    # Imported for the type hint only. eligibility_criterion.py imports this
    # file to create CriterionResult objects, so importing it back here for
    # real would close a circle of imports.
    from domain.matching.eligibility_criterion import EligibilityCriterion


@dataclass(frozen=True)
class CriterionResult:
    """The verdict of one criterion for one profile.

    It keeps the criterion itself, not a copy of its text, so every line on
    the results page can always say which rule gave that verdict.

    Attributes:
        criterion (EligibilityCriterion): The rule that was evaluated.
        verdict (Verdict): Fits, To confirm or Does not fit.
    """

    criterion: EligibilityCriterion
    verdict: Verdict
