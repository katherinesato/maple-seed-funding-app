"""OtherCriterion: a rule the questionnaire cannot decide yet.

One of the seven kinds of EligibilityCriterion (a concrete strategy of the
Strategy pattern). Each kind has its own file, named after its class.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.matching.eligibility_criterion import EligibilityCriterion
from domain.vocabulary import Verdict

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile
    from domain.matching.criterion_result import CriterionResult

# Topics of OtherCriterion: what the questionnaire does not ask yet.
OTHER_TOPICS = frozenset(
    {"owner_profile", "business_stage", "tax_status", "application_window", "assessment"}
)


@dataclass(frozen=True, kw_only=True)
class OtherCriterion(EligibilityCriterion):
    """A rule the questionnaire cannot decide yet, such as the owner's age.

    Attributes:
        topic (str): What the person must check, one of OTHER_TOPICS.

    Raises:
        ValueError: If topic is not one of OTHER_TOPICS.
    """

    topic: str

    def __post_init__(self) -> None:
        """Check the topic.

        Raises:
            ValueError: If topic is not one of OTHER_TOPICS.
        """
        super().__post_init__()
        if self.topic not in OTHER_TOPICS:
            raise ValueError(f"Unknown topic for an other rule: {self.topic!r}.")

    def evaluate(self, profile: BusinessProfile) -> CriterionResult:
        """Always ask the person to check this rule before applying.

        Args:
            profile (BusinessProfile): The answers of the questionnaire (not
                used: no question covers this topic).

        Returns:
            CriterionResult: Always Confirm before applying, which does not
            change the level of the program.
        """
        return self._result(Verdict.CONFIRM_BEFORE_APPLYING)
