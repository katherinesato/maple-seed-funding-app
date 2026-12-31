"""ProgramDetail: one program, as GET /programs/{slug} sends it.

A Data Transfer Object (DTO): everything the program page shows, already in
the language asked for, with one ProgramCriterion (program_criterion.py) per
rule.
"""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel, ConfigDict

from api.program_criterion import ProgramCriterion
from domain.catalogue.program import Program
from domain.catalogue.region import Region
from domain.vocabulary import Language, ProgramStatus, ProviderLevel, SupportType


class ProgramDetail(BaseModel):
    """The page of one program, in one language.

    Attributes:
        slug (str): The program's name in the address of its page.
        title (str): The program's title.
        summary (str): One sentence about the program.
        description (str): The longer description.
        provider (str): The name of the entity that offers the program.
        provider_level (ProviderLevel): Federal, provincial, municipal and so
            on.
        support_type (SupportType): The kind of support.
        status (ProgramStatus): Listed, Needs review or Active.
        official_url (str | None): The official page, or None.
        max_amount_cad (int | None): The largest amount in Canadian dollars,
            or None when the source does not say.
        regions (list[str]): The names of the regions where it applies, for
            example ["All of Canada"].
        last_checked_on (date | None): When a curator last checked the rules.
        criteria (list[ProgramCriterion]): The rules, in order; empty for a
            Listed program.
    """

    model_config = ConfigDict(frozen=True)

    slug: str
    title: str
    summary: str
    description: str
    provider: str
    provider_level: ProviderLevel
    support_type: SupportType
    status: ProgramStatus
    official_url: str | None = None
    max_amount_cad: int | None = None
    regions: list[str]
    last_checked_on: date | None = None
    criteria: list[ProgramCriterion]

    @classmethod
    def from_program(cls, program: Program, language: Language) -> ProgramDetail:
        """Translate one program for its page.

        Args:
            program (Program): The program to show.
            language (Language): The language of the answer.

        Returns:
            ProgramDetail: For example IRAP in French, with the title "Aide
            financière du PARI CNRC", regions=["Tout le Canada"] and five rules.
        """
        return cls(
            slug=program.slug,
            title=program.title.in_language(language),
            summary=program.summary.in_language(language),
            description=program.description.in_language(language),
            provider=program.provider.name.in_language(language),
            provider_level=program.provider.level,
            support_type=program.support_type,
            status=program.status,
            official_url=(
                program.official_url.in_language(language)
                if program.official_url is not None
                else None
            ),
            max_amount_cad=program.max_amount_cad,
            regions=[Region.from_code(code).name.in_language(language) for code in program.regions],
            last_checked_on=program.last_checked_on,
            criteria=[ProgramCriterion.from_criterion(c, language) for c in program.criteria],
        )
