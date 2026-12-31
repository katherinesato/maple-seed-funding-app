"""MatchResult: the answer of one program for one profile.

A value object: computed on every search and never stored, so a rule
corrected by the curator counts at once. It holds one CriterionResult per
criterion (criterion_result.py).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.matching.criterion_result import CriterionResult
from domain.vocabulary import MatchLevel, Verdict

if TYPE_CHECKING:
    from domain.catalogue.program import Program


# Order of the levels on the results page: Match first, Not a match last.
_LEVEL_ORDER = {MatchLevel.MATCH: 0, MatchLevel.MAYBE: 1, MatchLevel.NOT_A_MATCH: 2}


@dataclass(frozen=True)
class MatchResult:
    """The answer of one program for one profile: Match, Maybe or Not a match.

    The level is always computed from the results, never chosen from outside
    (Information Expert: the result holds the verdicts, so it decides the
    level). Create it with MatchResult.from_results.

    Attributes:
        program (Program): The program that was evaluated.
        level (MatchLevel): The combined answer.
        results (tuple[CriterionResult, ...]): One result per criterion of the
            program, in the order of the criteria's position.

    Raises:
        ValueError: If results is empty, or if level is not the level the
            results give.
    """

    program: Program
    level: MatchLevel
    results: tuple[CriterionResult, ...]

    def __post_init__(self) -> None:
        """Check the results and the level.

        Runs right after the object is created.

        Raises:
            ValueError: If results is empty, or level does not match them.
        """
        if not self.results:
            raise ValueError("A MatchResult needs at least one CriterionResult.")
        expected = _combine(self.results)
        if self.level is not expected:
            raise ValueError(
                f"The results give {expected.value}, not {self.level.value}."
            )

    @classmethod
    def from_results(
        cls, program: Program, results: list[CriterionResult]
    ) -> MatchResult:
        """Build the result of a program from the verdicts of its criteria.

        Args:
            program (Program): The program that was evaluated.
            results (list[CriterionResult]): One result per criterion, in any
                order; they are sorted by the criteria's position.

        Returns:
            MatchResult: For example level=MatchLevel.MAYBE when every result
            is Fits except one To confirm, or level=MatchLevel.MATCH when the
            results are Fits and Confirm before applying.

        Raises:
            ValueError: If results is empty.
        """
        ordered = tuple(sorted(results, key=lambda r: r.criterion.position))
        if not ordered:
            raise ValueError("A MatchResult needs at least one CriterionResult.")
        return cls(program=program, level=_combine(ordered), results=ordered)

    @property
    def to_confirm(self) -> list[CriterionResult]:
        """The results the person still has to check.

        Returns:
            list[CriterionResult]: The results whose verdict is To confirm,
            in order; for example the size rule when the business has 50 to
            499 employees and the program accepts up to 100.
        """
        return [r for r in self.results if r.verdict is Verdict.TO_CONFIRM]

    @property
    def confirm_before_applying(self) -> list[CriterionResult]:
        """The rules the questionnaire does not cover, to check before applying.

        Returns:
            list[CriterionResult]: The results whose verdict is Confirm before
            applying, in order; for example the assessment rule of IRAP.
        """
        return [
            r for r in self.results if r.verdict is Verdict.CONFIRM_BEFORE_APPLYING
        ]

    def sort_key(self) -> tuple[int, int, str]:
        """The key that orders the results page.

        Match comes before Maybe, and Maybe before Not a match; inside a
        level, fewer items To confirm come first (Confirm before applying
        items are not counted), then the English title.

        Returns:
            tuple[int, int, str]: For example (1, 2, "canexport smes") for a
            Maybe with two items to confirm.
        """
        return (
            _LEVEL_ORDER[self.level],
            len(self.to_confirm),
            self.program.title.en.casefold(),
        )


def _combine(results: tuple[CriterionResult, ...]) -> MatchLevel:
    """Combine the verdicts with a logical AND, not a vote.

    Only the rules the questionnaire covers decide the level; Confirm before
    applying is left out of the AND and shown apart on the results page.

    Args:
        results (tuple[CriterionResult, ...]): The verdicts of one program.

    Returns:
        MatchLevel: NOT_A_MATCH if any verdict is Does not fit; otherwise
        MAYBE if any is To confirm; otherwise MAYBE if every verdict is
        Confirm before applying (no rule could be assessed); otherwise MATCH.
    """
    verdicts = {r.verdict for r in results}
    if Verdict.DOES_NOT_FIT in verdicts:
        return MatchLevel.NOT_A_MATCH
    if Verdict.TO_CONFIRM in verdicts:
        return MatchLevel.MAYBE
    if verdicts == {Verdict.CONFIRM_BEFORE_APPLYING}:
        return MatchLevel.MAYBE
    return MatchLevel.MATCH
