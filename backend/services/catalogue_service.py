"""CatalogueService: the one door to the search and the program pages.

The Facade pattern: the API makes a single call, search(filters, language) or
find_by_slug(slug), and never learns how the catalogue is stored. The
repository is received in the constructor (dependency injection), like in
MatchingService.
"""

from __future__ import annotations

from dataclasses import replace
from typing import TYPE_CHECKING

from domain.vocabulary import Language, ProgramStatus

if TYPE_CHECKING:
    from domain.catalogue.program import Program
    from repositories.program_filters import ProgramFilters
    from repositories.program_repository import ProgramRepository

# The search shows these statuses; a Closed program is never shown.
_VISIBLE = frozenset({ProgramStatus.LISTED, ProgramStatus.NEEDS_REVIEW, ProgramStatus.ACTIVE})


class CatalogueService:
    """Finds programs for the Search page and the program page.

    The service holds the rules that belong to the use case, not to one
    program: which statuses are shown and in which order. Each program still
    decides by itself whether it passes a filter (ProgramFilters.matches).
    """

    def __init__(self, repository: ProgramRepository) -> None:
        """Keep the repository the service reads from.

        Args:
            repository (ProgramRepository): Where the programs come from, for
                example a JsonProgramRepository, or an
                InMemoryProgramRepository in the tests.
        """
        self._repository = repository

    def search(self, filters: ProgramFilters, language: Language) -> list[Program]:
        """Find the programs that pass the filters, ordered by title.

        Whatever statuses the filters ask for, only Listed, Needs review and
        Active programs are shown.

        Args:
            filters (ProgramFilters): The filters of the search.
            language (Language): The language whose title gives the order.

        Returns:
            list[Program]: For example every program for Ontario, from
            "Accelerated Growth Service" onwards, when filters has
            regions={"ON"} and language is Language.EN.
        """
        visible = replace(filters, statuses=_VISIBLE)
        programs = self._repository.find_by_filters(visible)
        return sorted(programs, key=lambda p: p.title.in_language(language).casefold())

    def find_by_slug(self, slug: str) -> Program | None:
        """Find the program of one page.

        Args:
            slug (str): The program's name in the address, for example
                "nrc-irap-financial-assistance".

        Returns:
            Program | None: The program, or None when no visible program has
            this slug (a Closed program counts as not found).
        """
        program = self._repository.find_by_slug(slug)
        if program is None or program.status not in _VISIBLE:
            return None
        return program
