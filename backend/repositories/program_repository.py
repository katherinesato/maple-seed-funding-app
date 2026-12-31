"""ProgramRepository: the one door to the program catalogue.

The Repository pattern: services ask this interface for programs and never
learn where they are stored. JsonProgramRepository reads programs.json today;
a PostgresProgramRepository can replace it after MVP 1 without changing any
service.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from domain.catalogue.program import Program
    from repositories.program_filters import ProgramFilters


class ProgramRepository(ABC):
    """The queries the services need, whatever the storage behind them.

    An abstract class with only abstract methods, the Python way of writing a
    Java interface: it cannot be created, and each implementation must write
    all four methods.
    """

    @abstractmethod
    def find_all(self) -> list[Program]:
        """All the programs of the catalogue, in the order of their id.

        Returns:
            list[Program]: For example 1,615 programs for the current
            programs.json.
        """

    @abstractmethod
    def find_by_id(self, program_id: int) -> Program | None:
        """The program with this id.

        Args:
            program_id (int): The program's number, for example 4.

        Returns:
            Program | None: The program, or None when no program has this id.
        """

    @abstractmethod
    def find_by_slug(self, slug: str) -> Program | None:
        """The program at this page address.

        Args:
            slug (str): For example "nrc-irap-financial-assistance".

        Returns:
            Program | None: The program, or None when no program has this slug.
        """

    @abstractmethod
    def find_by_filters(self, filters: ProgramFilters) -> list[Program]:
        """The programs that pass every filter, in the order of their id.

        Args:
            filters (ProgramFilters): What the search asks for.

        Returns:
            list[Program]: For example the 8 Active programs for
            ProgramFilters(statuses={ProgramStatus.ACTIVE}).
        """
