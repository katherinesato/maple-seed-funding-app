"""JsonProgramRepository: the catalogue read from data/processed/programs.json.

It implements ProgramRepository for MVP 1. The import has already merged the
government file with the curator's reviews.json, so this class reads one file.
It reads it once, when it is created: a wrong value stops the server at start
up, never in the middle of a user's search (fail fast).
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import TYPE_CHECKING

from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.criterion_from_dict import criterion_from_dict
from domain.vocabulary import ProgramStatus, ProviderLevel, SupportType
from repositories.program_repository import ProgramRepository

if TYPE_CHECKING:
    from repositories.program_filters import ProgramFilters


class JsonProgramRepository(ProgramRepository):
    """A ProgramRepository over the programs.json file.

    Args:
        path (Path): Where programs.json is, for example
            Path("data/processed/programs.json").

    Raises:
        OSError: If the file cannot be read.
        ValueError: If a record breaks a rule of the domain, for example an
            unknown status or an Active program with no criterion.
    """

    def __init__(self, path: Path) -> None:
        """Read the file and build every Program with its Provider.

        Args:
            path (Path): Where programs.json is.

        Raises:
            OSError: If the file cannot be read.
            ValueError: If a record breaks a rule of the domain.
        """
        catalogue = json.loads(Path(path).read_text(encoding="utf-8"))
        # One Provider object per provider, shared by all of its programs.
        providers = {
            record["id"]: _provider_from_record(record) for record in catalogue["providers"]
        }
        self._by_id: dict[int, Program] = {}
        self._by_slug: dict[str, Program] = {}
        for record in sorted(catalogue["programs"], key=lambda r: r["id"]):
            program = _program_from_record(record, providers)
            if program.slug in self._by_slug:
                raise ValueError(f"Two programs share the slug {program.slug!r}.")
            self._by_id[program.id] = program
            self._by_slug[program.slug] = program

    def find_all(self) -> list[Program]:
        """All the programs, in the order of their id.

        Returns:
            list[Program]: For example 1,615 programs for the current file.
        """
        return list(self._by_id.values())

    def find_by_id(self, program_id: int) -> Program | None:
        """The program with this id.

        Args:
            program_id (int): The program's number, for example 4 for IRAP.

        Returns:
            Program | None: The program, or None when no program has this id.
        """
        return self._by_id.get(program_id)

    def find_by_slug(self, slug: str) -> Program | None:
        """The program at this page address.

        Args:
            slug (str): For example "nrc-irap-financial-assistance".

        Returns:
            Program | None: The program, or None when no program has this slug.
        """
        return self._by_slug.get(slug)

    def find_by_filters(self, filters: ProgramFilters) -> list[Program]:
        """The programs that pass every filter, in the order of their id.

        Args:
            filters (ProgramFilters): What the search asks for.

        Returns:
            list[Program]: For example the 8 Active programs for
            ProgramFilters(statuses={ProgramStatus.ACTIVE}).
        """
        return [p for p in self._by_id.values() if filters.matches(p)]


def _text(record: dict, field: str) -> LocalizedText:
    """Build the LocalizedText of a pair of fields such as title_en and title_fr.

    Args:
        record (dict): One record of programs.json.
        field (str): The field name without the language, for example "title".

    Returns:
        LocalizedText: For example LocalizedText(en="Alliance grants",
        fr="Subventions Alliance").

    Raises:
        ValueError: If the English text is missing.
    """
    return LocalizedText(en=record.get(f"{field}_en") or "", fr=record.get(f"{field}_fr") or "")


def _official_url(record: dict) -> LocalizedText | None:
    """Build the official link in English and French.

    89 programs publish their page only in French. Their French address is
    used in both languages: the link stays correct, because that page exists
    only in French.

    Args:
        record (dict): One record of programs.json.

    Returns:
        LocalizedText | None: For example
        LocalizedText(en="https://musicaction.ca/programmes/",
        fr="https://musicaction.ca/programmes/") when only the French address
        exists; None when the source gives no link.
    """
    english = record.get("official_url_en")
    french = record.get("official_url_fr")
    if not english and not french:
        return None
    return LocalizedText(en=english or french, fr=french or english)


def _provider_from_record(record: dict) -> Provider:
    """Build a Provider from one record of the providers list.

    Args:
        record (dict): For example {"id": 4, "name_en": "National Research
            Council Canada", "level": "federal", "region_code": "CA", ...}.

    Returns:
        Provider: The entity, with its level and region.

    Raises:
        ValueError: If the level or the region code is unknown.
    """
    return Provider(
        id=record["id"],
        name=_text(record, "name"),
        level=ProviderLevel(record["level"]),
        region_code=record.get("region_code"),
    )


def _program_from_record(record: dict, providers: dict[int, Provider]) -> Program:
    """Build a Program, with its criteria, from one record of programs.json.

    Args:
        record (dict): One record of the programs list.
        providers (dict[int, Provider]): The providers, by id.

    Returns:
        Program: For example the Active program IRAP with its five criteria.

    Raises:
        KeyError: If the record names a provider that does not exist.
        ValueError: If a value breaks a rule of the domain.
    """
    checked = record.get("last_checked_on")
    return Program(
        id=record["id"],
        slug=record["slug"],
        title=_text(record, "title"),
        summary=_text(record, "summary"),
        description=_text(record, "description"),
        official_url=_official_url(record),
        provider=providers[record["provider_id"]],
        support_type=SupportType(record["support_type"]),
        regions=tuple(record.get("regions") or ()),
        max_amount_cad=record.get("max_amount_cad"),
        status=ProgramStatus(record["status"]),
        last_checked_on=date.fromisoformat(checked) if checked else None,
        criteria=tuple(criterion_from_dict(rule) for rule in record.get("criteria") or ()),
    )
