"""ProgramMatch: the result of one program, as the API sends it.

A Data Transfer Object (DTO): the translation of a MatchResult
(domain/matching/match_result.py) into the shape of the API contract, with
every text already in the language asked for.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from api.criterion_verdict import CriterionVerdict
from domain.matching.match_result import MatchResult
from domain.vocabulary import Language, MatchLevel, ProviderLevel, Verdict


class ProgramMatch(BaseModel):
    """The answer of one program for one profile, in one language.

    The rules the questionnaire assesses go to criteria; the rules it does not
    cover go apart to confirm_before_applying, so the screen can show them
    as a list to check before applying (design decision 10).

    Attributes:
        slug (str): The program's name in the address of its page.
        title (str): The program's title.
        summary (str): One sentence about the program.
        provider (str): The name of the entity that offers the program.
        provider_level (ProviderLevel): Federal, provincial and so on, for the
            coloured tag of the result card.
        official_url (str | None): The official page, or None when the
            government file has no link.
        level (MatchLevel): Match, Maybe or Not a match.
        criteria (list[CriterionVerdict]): The assessed rules, in order.
        confirm_before_applying (list[CriterionVerdict]): The rules to check
            before applying, in order.
    """

    model_config = ConfigDict(frozen=True)

    slug: str
    title: str
    summary: str
    provider: str
    provider_level: ProviderLevel
    official_url: str | None = None
    level: MatchLevel
    criteria: list[CriterionVerdict]
    confirm_before_applying: list[CriterionVerdict]

    @classmethod
    def from_result(cls, result: MatchResult, language: Language) -> ProgramMatch:
        """Translate the result of one program for the API.

        Args:
            result (MatchResult): The program and the verdicts of its rules.
            language (Language): The language of the answer.

        Returns:
            ProgramMatch: For example slug="nrc-irap-financial-assistance",
            level=MatchLevel.MATCH, four rules in criteria and the assessment
            rule in confirm_before_applying.
        """
        program = result.program
        verdicts = [CriterionVerdict.from_result(r, language) for r in result.results]
        apart = Verdict.CONFIRM_BEFORE_APPLYING
        return cls(
            slug=program.slug,
            title=program.title.in_language(language),
            summary=program.summary.in_language(language),
            provider=program.provider.name.in_language(language),
            provider_level=program.provider.level,
            official_url=(
                program.official_url.in_language(language)
                if program.official_url is not None
                else None
            ),
            level=result.level,
            criteria=[v for v in verdicts if v.verdict is not apart],
            confirm_before_applying=[v for v in verdicts if v.verdict is apart],
        )
