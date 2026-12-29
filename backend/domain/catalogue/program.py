"""Program: one source of support for businesses, and the context of the Strategy.

A program knows its own eligibility criteria, so it is the one that evaluates
a business against them (Information Expert). It asks each criterion to
evaluate the profile without asking which kind of criterion it is: Program is
the context of the Strategy pattern, and EligibilityCriterion is the strategy.

See Lesson 4, section 6 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from typing import TYPE_CHECKING

from domain.catalogue.provider import Provider
from domain.catalogue.region import REGION_CODES
from domain.localized_text import LocalizedText
from domain.matching.eligibility_criterion import EligibilityCriterion
from domain.matching.match_result import MatchResult
from domain.vocabulary import ProgramStatus, SupportType

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile


@dataclass(frozen=True, kw_only=True)
class Program:
    """A grant, loan, tax credit or other support offered by one provider.

    Context of the Strategy pattern: evaluate() calls each criterion's
    evaluate() and combines the answers, whatever kinds the criteria are.

    Attributes:
        id (int): The program's number in programs.json, from 1.
        slug (str): The address of its page, for example
            "nrc-irap-financial-assistance".
        title (LocalizedText): The name of the program.
        summary (LocalizedText): One line about the program.
        description (LocalizedText): The full text from the source.
        official_url (LocalizedText | None): The official page in English and
            French; None when the source gives no link.
        provider (Provider): The entity that offers the program.
        support_type (SupportType): Grant, loan, tax credit and so on.
        regions (tuple[str, ...]): Region codes where it applies, for example
            ("ON",); empty when the source names no region.
        max_amount_cad (int | None): The most it gives, in whole Canadian
            dollars; None when the source does not say.
        status (ProgramStatus): Listed, Needs review, Active or Closed.
        last_checked_on (date | None): When a curator last checked it on the
            official page.
        criteria (tuple[EligibilityCriterion, ...]): Its eligibility rules,
            always kept in the order of their position.

    Raises:
        ValueError: If id is lower than 1, slug is empty, a region code is
            unknown, max_amount_cad is negative, two criteria share a
            position, or an Active program has no criterion.
    """

    id: int
    slug: str
    title: LocalizedText
    summary: LocalizedText
    description: LocalizedText
    official_url: LocalizedText | None = None
    provider: Provider
    support_type: SupportType
    regions: tuple[str, ...] = ()
    max_amount_cad: int | None = None
    status: ProgramStatus = ProgramStatus.LISTED
    last_checked_on: date | None = None
    criteria: tuple[EligibilityCriterion, ...] = ()

    def __post_init__(self) -> None:
        """Check the contract of a program and sort its criteria.

        Runs right after the object is created.

        Raises:
            ValueError: If any rule of the contract is broken (see the class
                docstring).
        """
        if self.id < 1:
            raise ValueError("A program's id starts at 1.")
        if not self.slug.strip():
            raise ValueError("A program needs a slug.")
        unknown = set(self.regions) - REGION_CODES
        if unknown:
            raise ValueError(f"unknown region codes: {sorted(unknown)}")
        if self.max_amount_cad is not None and self.max_amount_cad < 0:
            raise ValueError("max_amount_cad cannot be negative.")
        positions = [c.position for c in self.criteria]
        if len(positions) != len(set(positions)):
            raise ValueError(f"Two criteria share a position: {sorted(positions)}")
        if self.status is ProgramStatus.ACTIVE and not self.criteria:
            raise ValueError("An Active program needs at least one criterion.")
        # The object is frozen, so the fields are set with object.__setattr__,
        # the standard way to finish a frozen object while it is created.
        object.__setattr__(self, "regions", tuple(self.regions))
        object.__setattr__(
            self, "criteria", tuple(sorted(self.criteria, key=lambda c: c.position))
        )

    def is_matchable(self) -> bool:
        """Tell whether Find My Support evaluates this program.

        Returns:
            bool: True only for an Active program, whose criteria a curator
            has checked; False for Listed, Needs review and Closed.
        """
        return self.status is ProgramStatus.ACTIVE

    def evaluate(self, profile: BusinessProfile) -> MatchResult:
        """Evaluate a business against every criterion of this program.

        Args:
            profile (BusinessProfile): The answers of the business.

        Returns:
            MatchResult: For example level=MatchLevel.MAYBE, with one
            CriterionResult per criterion, when the province fits and the
            revenue rule is still to confirm.

        Raises:
            ValueError: If the program is not Active (is_matchable() is
                False), because its criteria have not been checked.
        """
        if not self.is_matchable():
            raise ValueError(
                f"Only Active programs are evaluated; {self.slug} is {self.status.value}."
            )
        results = [criterion.evaluate(profile) for criterion in self.criteria]
        return MatchResult.from_results(self, results)
