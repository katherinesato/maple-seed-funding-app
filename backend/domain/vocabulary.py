"""Vocabulary of the domain: every closed list of values, defined once.

Each list is a StrEnum, so a value is also a plain string. "export" read from
programs.json is equal to Goal.EXPORT, and a misspelt value such as "exportt"
raises ValueError as soon as it is read, instead of silently giving a wrong
result.

The region table also lives here. The import writes it into programs.json,
and ProvinceCriterion uses is_within() to compare regions.

See Lesson 4, section 2 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from enum import StrEnum


# ---------------------------------------------------------------------------
# Answers to the five Find My Support questions
# ---------------------------------------------------------------------------


class Province(StrEnum):
    """Question 1: where the business is located."""

    ON = "ON"
    QC = "QC"
    BC = "BC"
    AB = "AB"
    OTHER = "OTHER"

    @property
    def region_code(self) -> str | None:
        """The code of this province in the region table.

        Returns:
            str | None: For example "ON" for Province.ON; None for Province.OTHER,
            which matches only programs offered in all of Canada.
        """
        return None if self is Province.OTHER else self.value


class Sector(StrEnum):
    """Question 2: what the business does."""

    MANUFACTURING = "manufacturing"
    INFORMATION_TECHNOLOGY = "information_technology"
    AGRICULTURE = "agriculture"
    CLEAN_ENERGY = "clean_energy"
    CONSTRUCTION_AND_TRADES = "construction_and_trades"
    HEALTH_AND_SOCIAL_ASSISTANCE = "health_and_social_assistance"
    OTHER_SERVICES = "other_services"


class EmployeeBand(StrEnum):
    """Question 3: number of employees, as a band with known limits."""

    MICRO = "micro"
    SMALL = "small"
    MEDIUM = "medium"
    LARGE = "large"

    @property
    def minimum(self) -> int:
        """The lower limit of the band.

        Returns:
            int: For example 50 for EmployeeBand.MEDIUM, or 300_000 dollars for
            RevenueBand.FROM_300K_TO_1M.
        """
        return _EMPLOYEE_LIMITS[self][0]

    @property
    def maximum(self) -> int | None:
        """The upper limit of the band.

        Returns:
            int | None: For example 499 for EmployeeBand.MEDIUM; None for the last
            band (LARGE, OVER_100M), which has no upper limit.
        """
        return _EMPLOYEE_LIMITS[self][1]


_EMPLOYEE_LIMITS = {
    EmployeeBand.MICRO: (1, 9),
    EmployeeBand.SMALL: (10, 49),
    EmployeeBand.MEDIUM: (50, 499),
    EmployeeBand.LARGE: (500, None),
}


class Goal(StrEnum):
    """Question 4: the main goal of the business right now."""

    RESEARCH_AND_DEVELOPMENT = "research_and_development"
    EXPORT = "export"
    HIRE_AND_TRAIN = "hire_and_train"
    EQUIPMENT_AND_ENERGY = "equipment_and_energy"
    DIGITALIZE = "digitalize"
    WORKING_CAPITAL = "working_capital"


class Structure(StrEnum):
    """Question 5 (the first three values) and the structure rules of programs.

    "I'm not sure" is not a value: the profile records None instead.
    """

    FOR_PROFIT_CORPORATION = "for_profit_corporation"
    UNINCORPORATED = "unincorporated"
    NON_PROFIT = "non_profit"
    PUBLIC_SECTOR = "public_sector"
    COOPERATIVE = "cooperative"
    LIMITED_LIABILITY_PARTNERSHIP = "limited_liability_partnership"


class RevenueBand(StrEnum):
    """Annual revenue in Canadian dollars. Not asked in MVP 1."""

    UNDER_300K = "under_300k"
    FROM_300K_TO_1M = "300k_to_1m"
    FROM_1M_TO_10M = "1m_to_10m"
    FROM_10M_TO_100M = "10m_to_100m"
    OVER_100M = "over_100m"

    @property
    def minimum(self) -> int:
        return _REVENUE_LIMITS[self][0]

    @property
    def maximum(self) -> int | None:
        """The upper limit, or None when the band has no upper limit."""
        return _REVENUE_LIMITS[self][1]


_REVENUE_LIMITS = {
    RevenueBand.UNDER_300K: (0, 299_999),
    RevenueBand.FROM_300K_TO_1M: (300_000, 999_999),
    RevenueBand.FROM_1M_TO_10M: (1_000_000, 9_999_999),
    RevenueBand.FROM_10M_TO_100M: (10_000_000, 99_999_999),
    RevenueBand.OVER_100M: (100_000_000, None),
}


# ---------------------------------------------------------------------------
# Results of the matching engine
# ---------------------------------------------------------------------------


class Verdict(StrEnum):
    """The answer of one criterion for one profile."""

    FITS = "fits"
    TO_CONFIRM = "to_confirm"
    DOES_NOT_FIT = "does_not_fit"


class MatchLevel(StrEnum):
    """The answer of one program for one profile."""

    MATCH = "match"
    MAYBE = "maybe"
    NOT_A_MATCH = "not_a_match"


# ---------------------------------------------------------------------------
# Catalogue
# ---------------------------------------------------------------------------


class ProgramStatus(StrEnum):
    """Review status of a program. Find My Support evaluates ACTIVE only."""

    LISTED = "listed"
    NEEDS_REVIEW = "needs_review"
    ACTIVE = "active"
    CLOSED = "closed"


class SupportType(StrEnum):
    """The nine support types of the Business Benefits Finder."""

    GRANTS_AND_FUNDING = "grants_and_funding"
    LOANS_AND_CAPITAL = "loans_and_capital"
    TAX_CREDITS = "tax_credits"
    WAGE_SUBSIDIES_AND_INTERNSHIPS = "wage_subsidies_and_internships"
    EXPERT_ADVICE = "expert_advice"
    PARTNERSHIPS_AND_COLLABORATION = "partnerships_and_collaboration"
    RESEARCHERS_AND_FACILITIES = "researchers_and_facilities"
    TARIFF_RELATED_SUPPORT = "tariff_related_support"
    OTHER_SUPPORT = "other_support"


class Language(StrEnum):
    """The languages of the site."""

    EN = "en"
    FR = "fr"


# ---------------------------------------------------------------------------
# Regions
# ---------------------------------------------------------------------------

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
