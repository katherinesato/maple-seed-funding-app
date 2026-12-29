"""Regions of Canada, as a tree: CA contains the provinces, ON contains ON-NORTH and ON-SOUTH.

The import writes this table into programs.json, and ProvinceCriterion uses
is_within() to compare the region of a business with the regions of a program.
It belongs to the Region class of the class diagram (code, name, part of),
which will live in this file too (step 4.5).
The table knows which region contains which, so it is the one that answers
"is this region inside that one?" (Information Expert): no other module walks
the tree itself.

See Lesson 4, section 2 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

# One entry per region. parent_code says which region contains it, so the
# table is a tree: CA contains the provinces, ON contains ON-NORTH and ON-SOUTH.
REGIONS = [
    {"code": "CA", "name_en": "All of Canada", "name_fr": "Tout le Canada", "parent_code": None},
    {"code": "AB", "name_en": "Alberta", "name_fr": "Alberta", "parent_code": "CA"},
    {"code": "BC", "name_en": "British Columbia", "name_fr": "Colombie-Britannique", "parent_code": "CA"},
    {"code": "MB", "name_en": "Manitoba", "name_fr": "Manitoba", "parent_code": "CA"},
    {"code": "NB", "name_en": "New Brunswick", "name_fr": "Nouveau-Brunswick", "parent_code": "CA"},
    {"code": "NL", "name_en": "Newfoundland and Labrador", "name_fr": "Terre-Neuve-et-Labrador", "parent_code": "CA"},
    {"code": "NS", "name_en": "Nova Scotia", "name_fr": "Nouvelle-\u00c9cosse", "parent_code": "CA"},
    {"code": "NT", "name_en": "Northwest Territories", "name_fr": "Territoires du Nord-Ouest", "parent_code": "CA"},
    {"code": "NU", "name_en": "Nunavut", "name_fr": "Nunavut", "parent_code": "CA"},
    {"code": "ON", "name_en": "Ontario", "name_fr": "Ontario", "parent_code": "CA"},
    {"code": "ON-NORTH", "name_en": "Northern Ontario", "name_fr": "Nord de l'Ontario", "parent_code": "ON"},
    {"code": "ON-SOUTH", "name_en": "Southern and Eastern Ontario", "name_fr": "Sud et Est de l'Ontario", "parent_code": "ON"},
    {"code": "PE", "name_en": "Prince Edward Island", "name_fr": "\u00cele-du-Prince-\u00c9douard", "parent_code": "CA"},
    {"code": "QC", "name_en": "Quebec", "name_fr": "Qu\u00e9bec", "parent_code": "CA"},
    {"code": "SK", "name_en": "Saskatchewan", "name_fr": "Saskatchewan", "parent_code": "CA"},
    {"code": "YT", "name_en": "Yukon", "name_fr": "Yukon", "parent_code": "CA"},
]

REGION_CODES = frozenset(r["code"] for r in REGIONS)

_PARENT = {r["code"]: r["parent_code"] for r in REGIONS}


def is_within(region: str, area: str) -> bool:
    """Tell whether a region is an area itself or lies inside it.

    Args:
        region: A region code, for example "ON-SOUTH".
        area: A region code, for example "ON" or "CA".

    Returns:
        bool: True when region is area or lies inside it:
            is_within("ON-SOUTH", "ON") -> True
            is_within("ON", "CA")       -> True
            is_within("QC", "ON")       -> False

    Raises:
        ValueError: When region or area is not in the region table, so a typo
            never passes as "not inside".
    """
    for code in (region, area):
        if code not in REGION_CODES:
            raise ValueError(f"unknown region code: {code!r}")
    current: str | None = region
    while current is not None:
        if current == area:
            return True
        current = _PARENT[current]
    return False
