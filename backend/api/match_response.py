"""MatchResponse: the JSON that POST /match sends back.

A Data Transfer Object (DTO): the list of results in the shape of the API
contract, one ProgramMatch (program_match.py) per Active program.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from api.program_match import ProgramMatch
from domain.matching.match_result import MatchResult
from domain.vocabulary import Language


class MatchResponse(BaseModel):
    """The answer of POST /match: one result per Active program.

    Attributes:
        results (list[ProgramMatch]): In the order MatchingService gives:
            Match first, then Maybe, then Not a match.
    """

    model_config = ConfigDict(frozen=True)

    results: list[ProgramMatch]

    @classmethod
    def from_results(cls, results: list[MatchResult], language: Language) -> MatchResponse:
        """Translate the results of the matching engine for the API.

        The order is kept as it is: sorting belongs to MatchingService.

        Args:
            results (list[MatchResult]): The results of
                MatchingService.find_support, already sorted.
            language (Language): The language of the answer.

        Returns:
            MatchResponse: For example eight results for the Ontario profile,
            with IRAP among the Match results at the top.
        """
        return cls(results=[ProgramMatch.from_result(r, language) for r in results])
