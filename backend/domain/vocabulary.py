"""Vocabulary of the domain: every closed list of values, defined once.

Classes in this file (12): Province, Sector, EmployeeBand, Goal, Structure,
RevenueBand, Verdict, MatchLevel, ProgramStatus, ProviderLevel, SupportType
and Language.

Each list is a StrEnum, so a value is also a plain string. "export" read from
programs.json is equal to Goal.EXPORT, and a misspelt value such as "exportt"
raises ValueError as soon as it is read, instead of silently giving a wrong
result.

The region table is in domain/catalogue/region.py.
"""

from __future__ import annotations

from enum import StrEnum


# ---------------------------------------------------------------------------
# Values that describe a business (used by the questionnaire and by program rules)
# ---------------------------------------------------------------------------


class Province(StrEnum):
    """Where a business is located.

    Used by the answer to question 1 of Find My Support and by the province
    rules of programs.
    """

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
    """What a business does.

    Used by the answer to question 2 of Find My Support and by the sector
    rules of programs.
    """

    MANUFACTURING = "manufacturing"
    INFORMATION_TECHNOLOGY = "information_technology"
    AGRICULTURE = "agriculture"
    CLEAN_ENERGY = "clean_energy"
    CONSTRUCTION_AND_TRADES = "construction_and_trades"
    HEALTH_AND_SOCIAL_ASSISTANCE = "health_and_social_assistance"
    OTHER_SERVICES = "other_services"


class EmployeeBand(StrEnum):
    """How many employees a business has, as a band with known limits.

    Each band knows its own limits (Information Expert), so a size rule asks
    the band instead of keeping its own copy of the numbers.

    Used by the answer to question 3 of Find My Support; the size rules of
    programs compare these limits with a published number of employees.
    """

    MICRO = "micro"
    SMALL = "small"
    MEDIUM = "medium"
    LARGE = "large"

    @property
    def minimum(self) -> int:
        """The smallest number of employees in the band.

        Returns:
            int: For example 50 for EmployeeBand.MEDIUM (50 to 499 employees).
        """
        return _EMPLOYEE_LIMITS[self][0]

    @property
    def maximum(self) -> int | None:
        """The largest number of employees in the band.

        Returns:
            int | None: For example 499 for EmployeeBand.MEDIUM; None for
            EmployeeBand.LARGE (500 or more), which has no upper limit.
        """
        return _EMPLOYEE_LIMITS[self][1]


_EMPLOYEE_LIMITS = {
    EmployeeBand.MICRO: (1, 9),
    EmployeeBand.SMALL: (10, 49),
    EmployeeBand.MEDIUM: (50, 499),
    EmployeeBand.LARGE: (500, None),
}


class Goal(StrEnum):
    """The main goal of a business right now.

    Used by the answer to question 4 of Find My Support and by the goal rules
    of programs.
    """

    RESEARCH_AND_DEVELOPMENT = "research_and_development"
    EXPORT = "export"
    HIRE_AND_TRAIN = "hire_and_train"
    EQUIPMENT_AND_ENERGY = "equipment_and_energy"
    DIGITALIZE = "digitalize"
    WORKING_CAPITAL = "working_capital"


class Structure(StrEnum):
    """The legal structure of a business.

    Used by the answer to question 5 of Find My Support (the first three
    values) and by the structure rules of programs (all six). "I'm not sure"
    is not a value: the profile records None instead.
    """

    FOR_PROFIT_CORPORATION = "for_profit_corporation"
    UNINCORPORATED = "unincorporated"
    NON_PROFIT = "non_profit"
    PUBLIC_SECTOR = "public_sector"
    COOPERATIVE = "cooperative"
    LIMITED_LIABILITY_PARTNERSHIP = "limited_liability_partnership"


class RevenueBand(StrEnum):
    """The annual revenue of a business, in Canadian dollars, as a band.

    Each band knows its own limits (Information Expert), so a revenue rule
    asks the band instead of keeping its own copy of the numbers.

    Not asked in MVP 1; the revenue rules of programs compare these limits with
    a published revenue threshold.
    """

    UNDER_300K = "under_300k"
    FROM_300K_TO_1M = "300k_to_1m"
    FROM_1M_TO_10M = "1m_to_10m"
    FROM_10M_TO_100M = "10m_to_100m"
    OVER_100M = "over_100m"

    @property
    def minimum(self) -> int:
        """The smallest annual revenue in the band, in dollars.

        Returns:
            int: For example 300_000 for RevenueBand.FROM_300K_TO_1M.
        """
        return _REVENUE_LIMITS[self][0]

    @property
    def maximum(self) -> int | None:
        """The largest annual revenue in the band, in dollars.

        Returns:
            int | None: For example 999_999 for RevenueBand.FROM_300K_TO_1M;
            None for RevenueBand.OVER_100M, which has no upper limit.
        """
        return _REVENUE_LIMITS[self][1]


_REVENUE_LIMITS = {
    RevenueBand.UNDER_300K: (0, 299_999),
    RevenueBand.FROM_300K_TO_1M: (300_000, 999_999),
    RevenueBand.FROM_1M_TO_10M: (1_000_000, 9_999_999),
    RevenueBand.FROM_10M_TO_100M: (10_000_000, 99_999_999),
    RevenueBand.OVER_100M: (100_000_000, None),
}


# ---------------------------------------------------------------------------
# Answers the engine gives (the values only; the engine is in eligibility_criterion.py and match_result.py)
# ---------------------------------------------------------------------------


class Verdict(StrEnum):
    """The answer of one criterion for one profile.

    FITS, TO_CONFIRM and DOES_NOT_FIT come from comparing an answer with the
    rule; TO_CONFIRM means the answer is "I'm not sure" or only partly inside
    the rule. CONFIRM_BEFORE_APPLYING marks a rule the questionnaire does not
    cover, so it does not change the level of the program.
    """

    FITS = "fits"
    TO_CONFIRM = "to_confirm"
    DOES_NOT_FIT = "does_not_fit"
    CONFIRM_BEFORE_APPLYING = "confirm_before_applying"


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


class ProviderLevel(StrEnum):
    """Which kind of entity offers a program.

    The import classifies part of the providers by their name; the others stay
    UNKNOWN until a curator classifies them.
    """

    FEDERAL = "federal"
    PROVINCIAL = "provincial"
    TERRITORIAL = "territorial"
    MUNICIPAL = "municipal"
    NON_PROFIT = "non_profit"
    PRIVATE = "private"
    UNKNOWN = "unknown"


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
