"""ProgramQuery: the filters that GET /programs receives in the address.

A Data Transfer Object (DTO): it only carries the query parameters, for
example ?region=AB&region=CA&provider_level=federal&language=fr, in the shape of the
API contract. FastAPI checks them before any of our code runs, and answers
422 when one is wrong.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field, field_validator

from domain.catalogue.region import REGION_CODES
from domain.vocabulary import Language, Province, ProviderLevel, SupportType
from repositories.program_filters import ProgramFilters


class ProgramQuery(BaseModel):
    """The filters and the page of one search.

    Attributes:
        province (Province | None): Where the business is; None for any place.
            A program for all of Canada also counts for a province.
        region (list[str]): Region codes ticked on the Search page, for
            example ["AB", "CA"]; empty for any place. A program for all of
            Canada also counts for a province, as with province.
        provider_level (list[ProviderLevel]): The kinds of entity wanted, for
            example [ProviderLevel.FEDERAL]; empty for any kind.
        support_type (list[SupportType]): The kinds of support wanted; empty
            for any kind. Repeat it in the address for more than one.
        text (str): Words to look for in the title and summary.
        reviewed_only (bool): Only programs whose criteria were checked.
        language (Language): The language of the answer; English by default.
        limit (int): How many programs per page, from 1 to 100; 20 by default.
        offset (int): How many programs to skip; 20 gives the second page.
    """

    model_config = ConfigDict(extra="forbid", frozen=True)

    province: Province | None = None
    region: list[str] = []
    provider_level: list[ProviderLevel] = []
    support_type: list[SupportType] = []
    text: str = ""
    reviewed_only: bool = False
    language: Language = Language.EN
    limit: int = Field(default=20, ge=1, le=100)
    offset: int = Field(default=0, ge=0)

    @field_validator("region")
    @classmethod
    def _known_regions(cls, codes: list[str]) -> list[str]:
        """Refuse a region code that is not in the region table.

        Args:
            codes (list[str]): The codes in the address, for example ["AB"].

        Returns:
            list[str]: The same codes, for example ["AB"].

        Raises:
            ValueError: If a code is unknown, for example "XX"; FastAPI then
                answers 422.
        """
        unknown = sorted(set(codes) - REGION_CODES)
        if unknown:
            raise ValueError(f"unknown region codes: {unknown}")
        return codes

    def to_filters(self) -> ProgramFilters:
        """Turn the query into the filters the repository understands.

        Returns:
            ProgramFilters: For ?province=ON&support_type=tax_credits, filters
            with regions={"ON"} and support_types={SupportType.TAX_CREDITS};
            for province=OTHER, regions={"CA"} (only programs for all of
            Canada); for ?region=AB&provider_level=federal, regions={"AB"}
            and provider_levels={ProviderLevel.FEDERAL}.
        """
        regions: set[str] = set(self.region)
        if self.province is not None:
            regions.add(self.province.region_code or "CA")
        return ProgramFilters(
            regions=frozenset(regions),
            provider_levels=frozenset(self.provider_level),
            support_types=frozenset(self.support_type),
            text=self.text,
            reviewed_only=self.reviewed_only,
        )
