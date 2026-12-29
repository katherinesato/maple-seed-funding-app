"""Unit tests for domain/matching/criteria/other_criterion.py (no files read).

Each test follows a line of the rules table in Lesson 4, section 4.
"""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.vocabulary import EmployeeBand, Goal, Province, Sector, Structure

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
EMPTY = BusinessProfile()
FITS, CONFIRM, NO = Verdict.FITS, Verdict.TO_CONFIRM, Verdict.DOES_NOT_FIT


def verdict(criterion, **answers):
    return criterion.evaluate(BusinessProfile(**answers)).verdict


def test_other_is_always_to_confirm():
    rule = OtherCriterion(position=1, explanation=TEXT, topic="owner_profile")
    full = BusinessProfile(
        province=Province.ON,
        sector=Sector.MANUFACTURING,
        employees=EmployeeBand.SMALL,
        goal=Goal.EXPORT,
        structure=Structure.FOR_PROFIT_CORPORATION,
    )
    assert rule.evaluate(full).verdict is CONFIRM
    assert rule.evaluate(EMPTY).verdict is CONFIRM


def test_other_rule_needs_a_known_topic():
    with pytest.raises(ValueError):
        OtherCriterion(position=1, explanation=TEXT, topic="owner_age")
