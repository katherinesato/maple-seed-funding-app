"""ProgramListResponse: the JSON that GET /programs sends back.

A Data Transfer Object (DTO): one page of the search results, one
ProgramSummary (program_summary.py) per program, and how many programs passed
the filters in all.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from api.program_summary import ProgramSummary
from domain.catalogue.program import Program
from domain.vocabulary import Language


class ProgramListResponse(BaseModel):
    """One page of the search results.

    Attributes:
        total (int): How many programs passed the filters, on every page; the
            screen uses it to count the pages.
        results (list[ProgramSummary]): The programs of this page, in order.
    """

    model_config = ConfigDict(frozen=True)

    total: int
    results: list[ProgramSummary]

    @classmethod
    def from_page(
        cls, programs: list[Program], total: int, language: Language
    ) -> ProgramListResponse:
        """Translate one page of programs for the API.

        Args:
            programs (list[Program]): The programs of this page, already in
                order.
            total (int): How many programs passed the filters in all.
            language (Language): The language of the answer.

        Returns:
            ProgramListResponse: For example total=1615 and 20 results for the
            first page of a search with no filters.
        """
        return cls(
            total=total,
            results=[ProgramSummary.from_program(p, language) for p in programs],
        )
