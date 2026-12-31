"""Unit tests for domain/matching/criteria/other_criterion.py (no files read)."""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.vocabulary import EmployeeBand, Goal, Province, Sector, Structure

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
EMPTY = BusinessProfile()
BEFORE_APPLYING = Verdict.CONFIRM_BEFORE_APPLYING


def verdict(criterion, **answers):
    return criterion.evaluate(BusinessProfile(**answers)).verdict


def test_other_is_always_confirm_before_applying():
    rule = OtherCriterion(position=1, explanation=TEXT, topic="owner_profile")
    full = BusinessProfile(
        province=Province.ON,
        sector=Sector.MANUFACTURING,
        employees=EmployeeBand.SMALL,
        goal=Goal.EXPORT,
        structure=Structure.FOR_PROFIT_CORPORATION,
    )
    assert rule.evaluate(full).verdict is BEFORE_APPLYING
    assert rule.evaluate(EMPTY).verdict is BEFORE_APPLYING


def test_other_rule_needs_a_known_topic():
    with pytest.raises(ValueError):
        OtherCriterion(position=1, explanation=TEXT, topic="owner_age")
