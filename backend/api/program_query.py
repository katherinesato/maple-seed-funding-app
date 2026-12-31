"""ProgramQuery: the filters that GET /programs receives in the address.

A Data Transfer Object (DTO): it only carries the query parameters, for
example ?province=ON&support_type=tax_credits&language=fr, in the shape of the
API contract. FastAPI checks them before any of our code runs, and answers
422 when one is wrong.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field

from domain.vocabulary import Language, Province, SupportType
from repositories.program_filters import ProgramFilters


class ProgramQuery(BaseModel):
    """The filters and the page of one search.

    Attributes:
        province (Province | None): Where the business is; None for any place.
            A program for all of Canada also counts for a province.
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
    support_type: list[SupportType] = []
    text: str = ""
    reviewed_only: bool = False
    language: Language = Language.EN
    limit: int = Field(default=20, ge=1, le=100)
    offset: int = Field(default=0, ge=0)

    def to_filters(self) -> ProgramFilters:
        """Turn the query into the filters the repository understands.

        Returns:
            ProgramFilters: For ?province=ON&support_type=tax_credits, filters
            with regions={"ON"} and support_types={SupportType.TAX_CREDITS};
            for province=OTHER, regions={"CA"} (only programs for all of
            Canada).
        """
        regions: frozenset[str] = frozenset()
        if self.province is not None:
            regions = frozenset({self.province.region_code or "CA"})
        return ProgramFilters(
            regions=regions,
            support_types=frozenset(self.support_type),
            text=self.text,
            reviewed_only=self.reviewed_only,
        )
