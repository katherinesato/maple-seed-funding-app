"""MatchingService: the one door to the Find My Support use case.

The Facade pattern: the API makes a single call, find_support(profile), and
never learns about criteria, repositories or how results combine. The
repository is received in the constructor (dependency injection), so the site
can use JsonProgramRepository and the tests InMemoryProgramRepository without
changing this class.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from domain.matching.match_result import MatchResult
from domain.vocabulary import ProgramStatus
from repositories.program_filters import ProgramFilters

if TYPE_CHECKING:
    from domain.accounts.business_profile import BusinessProfile
    from repositories.program_repository import ProgramRepository

# Find My Support evaluates only the programs whose criteria a curator checked.
_ACTIVE_ONLY = ProgramFilters(statuses={ProgramStatus.ACTIVE})


class MatchingService:
    """Finds the support that fits a business, for the Find My Support page.

    The service only coordinates: the repository finds the programs, each
    program evaluates its own criteria, and MatchResult combines and orders.

    Args:
        repository (ProgramRepository): Where the programs come from.
    """

    def __init__(self, repository: ProgramRepository) -> None:
        """Keep the repository the service will ask for programs.

        Args:
            repository (ProgramRepository): For example
                JsonProgramRepository(Path("data/processed/programs.json")).
        """
        self._repository = repository

    def find_support(self, profile: BusinessProfile) -> list[MatchResult]:
        """Evaluate every Active program for one business and order the results.

        Nothing is saved and no program is changed.

        Args:
            profile (BusinessProfile): The answers of the questionnaire,
                complete or not.

        Returns:
            list[MatchResult]: One result per Active program, Not a match
            included: Match first, then Maybe, then Not a match; inside a
            level, fewer items To confirm first, then the English title. For
            example IRAP first for a small manufacturer in Ontario that wants
            to do research and development.
        """
        programs = self._repository.find_by_filters(_ACTIVE_ONLY)
        results = [program.evaluate(profile) for program in programs]
        return sorted(results, key=MatchResult.sort_key)
