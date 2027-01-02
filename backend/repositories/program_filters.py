"""ProgramFilters: what a search asks the repository for.

A value object that travels whole to ProgramRepository.find_by_filters, so the
method keeps the same signature when the search gains a filter (the Introduce
Parameter Object refactoring). Each filter that is left empty lets every
program through.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING

from domain.catalogue.region import REGION_CODES, is_within
from domain.vocabulary import ProgramStatus, ProviderLevel, SupportType

if TYPE_CHECKING:
    from domain.catalogue.program import Program


@dataclass(frozen=True, kw_only=True)
class ProgramFilters:
    """The filters of one search; an empty filter accepts every program.

    Attributes:
        statuses (frozenset[ProgramStatus]): Keep only programs with one of
            these statuses, for example {ProgramStatus.ACTIVE} for Find My
            Support.
        regions (frozenset[str]): Keep only programs that apply in at least one
            of these regions. A program for "CA" applies in "ON", because
            Ontario is part of Canada; a program with no region never passes
            this filter.
        support_types (frozenset[SupportType]): Keep only programs of one of
            these types, for example {SupportType.TAX_CREDITS}.
        provider_levels (frozenset[ProviderLevel]): Keep only programs offered
            by one of these kinds of entity, for example
            {ProviderLevel.FEDERAL}.
        text (str): Keep only programs whose title or summary, in English or
            French, contains these words, ignoring capitals.
        reviewed_only (bool): Keep only programs whose criteria a curator has
            checked (Active), as the "Show only reviewed programs" button does.

    Raises:
        ValueError: If a region code is not in the region table.
    """

    statuses: frozenset[ProgramStatus] = frozenset()
    regions: frozenset[str] = frozenset()
    support_types: frozenset[SupportType] = frozenset()
    provider_levels: frozenset[ProviderLevel] = frozenset()
    text: str = ""
    reviewed_only: bool = False

    def __post_init__(self) -> None:
        """Turn the collections into frozensets and check the region codes.

        Raises:
            ValueError: If a region code is not in the region table.
        """
        # The object is frozen, so the fields are set with object.__setattr__.
        object.__setattr__(self, "statuses", frozenset(self.statuses))
        object.__setattr__(self, "regions", frozenset(self.regions))
        object.__setattr__(self, "support_types", frozenset(self.support_types))
        object.__setattr__(self, "provider_levels", frozenset(self.provider_levels))
        unknown = self.regions - REGION_CODES
        if unknown:
            raise ValueError(f"unknown region codes: {sorted(unknown)}")

    def matches(self, program: Program) -> bool:
        """Tell whether a program passes every filter.

        The filters hold the rules, so they decide (Information Expert); every
        repository asks this method, and the rules live in one place.

        Args:
            program (Program): The program to check.

        Returns:
            bool: For example True for IRAP (Active, region "CA") with
            ProgramFilters(statuses={ProgramStatus.ACTIVE}, regions={"ON"}).
        """
        if self.statuses and program.status not in self.statuses:
            return False
        if self.reviewed_only and program.status is not ProgramStatus.ACTIVE:
            return False
        if self.support_types and program.support_type not in self.support_types:
            return False
        if self.provider_levels and program.provider.level not in self.provider_levels:
            return False
        if self.regions and not any(
            is_within(wanted, area) for wanted in self.regions for area in program.regions
        ):
            return False
        if self.text.strip():
            words = self.text.strip().casefold()
            texts = (program.title.en, program.title.fr, program.summary.en, program.summary.fr)
            if not any(words in t.casefold() for t in texts):
                return False
        return True
