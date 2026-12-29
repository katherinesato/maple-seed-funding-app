"""Provider: the entity that offers a program.

A government department, a Crown corporation, a non-profit organization or a
financial institution. Many programs share one provider; a program knows its
provider, and a provider does not keep a list of its programs (they are found
through the repository).

See Lesson 4, section 6 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass

from domain.catalogue.region import REGION_CODES
from domain.localized_text import LocalizedText
from domain.vocabulary import ProviderLevel


@dataclass(frozen=True, kw_only=True)
class Provider:
    """The entity that offers a program.

    Attributes:
        id (int): The provider's number in programs.json, from 1.
        name (LocalizedText): The name in English and French, for example
            "National Research Council Canada" / "Conseil national de
            recherches Canada".
        level (ProviderLevel): Federal, provincial, territorial, municipal,
            non-profit, private, or UNKNOWN until a curator classifies it.
        region_code (str | None): The code of the region it serves, for
            example "ON"; None while it is not known.

    Raises:
        ValueError: If id is lower than 1 or region_code is not in the region
            table.
    """

    id: int
    name: LocalizedText
    level: ProviderLevel = ProviderLevel.UNKNOWN
    region_code: str | None = None

    def __post_init__(self) -> None:
        """Check the id and the region code.

        Runs right after the object is created.

        Raises:
            ValueError: If id is lower than 1 or region_code is unknown.
        """
        if self.id < 1:
            raise ValueError("A provider's id starts at 1.")
        if self.region_code is not None and self.region_code not in REGION_CODES:
            raise ValueError(f"unknown region code: {self.region_code!r}")
