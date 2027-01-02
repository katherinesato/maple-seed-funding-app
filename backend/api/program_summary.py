"""ProgramSummary: one program in the list of GET /programs.

A Data Transfer Object (DTO): the few fields the Search page shows for each
program, already in the language asked for.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from domain.catalogue.program import Program
from domain.catalogue.region import Region
from domain.vocabulary import Language, ProgramStatus, ProviderLevel, SupportType


class ProgramSummary(BaseModel):
    """One program as a line of the search results.

    Attributes:
        slug (str): The program's name in the address of its page.
        title (str): The program's title.
        summary (str): One sentence about the program.
        provider (str): The name of the entity that offers the program.
        provider_level (ProviderLevel): Federal, provincial, municipal and so
            on, for the coloured tag of the card.
        support_type (SupportType): The kind of support, for example
            grants_and_funding.
        status (ProgramStatus): Listed, Needs review or Active, so the page can
            show "Criteria not yet reviewed".
        official_url (str | None): The official page, or None.
        max_amount_cad (int | None): The largest amount in Canadian dollars,
            or None when the source does not say.
        regions (list[str]): The names of the regions where it applies, for
            example ["All of Canada"]; empty when the source does not say.
    """

    model_config = ConfigDict(frozen=True)

    slug: str
    title: str
    summary: str
    provider: str
    provider_level: ProviderLevel
    support_type: SupportType
    status: ProgramStatus
    official_url: str | None = None
    max_amount_cad: int | None = None
    regions: list[str] = []

    @classmethod
    def from_program(cls, program: Program, language: Language) -> ProgramSummary:
        """Translate one program for the list.

        Args:
            program (Program): The program to show.
            language (Language): The language of the answer.

        Returns:
            ProgramSummary: For example slug="nrc-irap-financial-assistance",
            title="Aide financière du PARI CNRC" and status=ProgramStatus.ACTIVE
            when language is Language.FR.
        """
        return cls(
            slug=program.slug,
            title=program.title.in_language(language),
            summary=program.summary.in_language(language),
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
        )
