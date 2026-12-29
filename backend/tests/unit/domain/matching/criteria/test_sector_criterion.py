"""Unit tests for domain/matching/criteria/sector_criterion.py (no files read).

Each test follows a line of the rules table in Lesson 4, section 4.
"""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict
from domain.matching.criteria.sector_criterion import SectorCriterion
from domain.vocabulary import Sector

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
FITS, CONFIRM, NO = Verdict.FITS, Verdict.TO_CONFIRM, Verdict.DOES_NOT_FIT


def verdict(criterion, **answers):
    return criterion.evaluate(BusinessProfile(**answers)).verdict


@pytest.mark.parametrize(
    "include, exclude, sector, expected",
    [
        (set(), {Sector.AGRICULTURE}, Sector.MANUFACTURING, FITS),
        (set(), {Sector.AGRICULTURE}, Sector.AGRICULTURE, NO),
        ({Sector.MANUFACTURING}, set(), Sector.MANUFACTURING, FITS),
        ({Sector.MANUFACTURING}, set(), Sector.CLEAN_ENERGY, NO),
        ({Sector.MANUFACTURING}, set(), None, CONFIRM),
    ],
)
def test_sector(include, exclude, sector, expected):
    rule = SectorCriterion(
        position=1, explanation=TEXT, include=frozenset(include), exclude=frozenset(exclude)
    )
    assert verdict(rule, sector=sector) is expected


def test_sector_rule_needs_a_list():
    with pytest.raises(ValueError):
        SectorCriterion(position=1, explanation=TEXT)
