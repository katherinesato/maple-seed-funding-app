"""InMemoryProgramRepository: a repository over a list made in a test.

It implements ProgramRepository without reading any file, so the tests of the
services stay fast and do not depend on programs.json.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from repositories.program_repository import ProgramRepository

if TYPE_CHECKING:
    from domain.catalogue.program import Program
    from repositories.program_filters import ProgramFilters


class InMemoryProgramRepository(ProgramRepository):
    """A ProgramRepository that keeps the programs it is given in memory.

    Args:
        programs (list[Program]): The programs, in any order.

    Raises:
        ValueError: If two programs share an id or a slug.
    """

    def __init__(self, programs: list[Program]) -> None:
        """Keep the programs and index them by id and by slug.

        Args:
            programs (list[Program]): The programs, in any order.

        Raises:
            ValueError: If two programs share an id or a slug.
        """
        self._by_id: dict[int, Program] = {}
        self._by_slug: dict[str, Program] = {}
        for program in sorted(programs, key=lambda p: p.id):
            if program.id in self._by_id:
                raise ValueError(f"Two programs share the id {program.id}.")
            if program.slug in self._by_slug:
                raise ValueError(f"Two programs share the slug {program.slug!r}.")
            self._by_id[program.id] = program
            self._by_slug[program.slug] = program

    def find_all(self) -> list[Program]:
        """All the programs, in the order of their id.

        Returns:
            list[Program]: For example the two programs a test created.
        """
        return list(self._by_id.values())

    def find_by_id(self, program_id: int) -> Program | None:
        """The program with this id.

        Args:
            program_id (int): The program's number, for example 1.

        Returns:
            Program | None: The program, or None when no program has this id.
        """
        return self._by_id.get(program_id)

    def find_by_slug(self, slug: str) -> Program | None:
        """The program at this page address.

        Args:
            slug (str): For example "ontario-export-support".

        Returns:
            Program | None: The program, or None when no program has this slug.
        """
        return self._by_slug.get(slug)

    def find_by_filters(self, filters: ProgramFilters) -> list[Program]:
        """The programs that pass every filter, in the order of their id.

        Args:
            filters (ProgramFilters): What the search asks for.

        Returns:
            list[Program]: For example only the Active programs for
            ProgramFilters(statuses={ProgramStatus.ACTIVE}).
        """
        return [p for p in self._by_id.values() if filters.matches(p)]
