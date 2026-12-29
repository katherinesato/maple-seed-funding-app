"""Unit tests for domain/matching/criteria/revenue_criterion.py (no files read).

Each test follows a line of the rules table in Lesson 4, section 4.
"""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict
from domain.matching.criteria.revenue_criterion import RevenueCriterion
from domain.vocabulary import RevenueBand

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
FITS, CONFIRM, NO = Verdict.FITS, Verdict.TO_CONFIRM, Verdict.DOES_NOT_FIT


def verdict(criterion, **answers):
    return criterion.evaluate(BusinessProfile(**answers)).verdict


def test_revenue_is_to_confirm_while_it_is_not_asked():
    rule = RevenueCriterion(position=1, explanation=TEXT, max_cad=10_000_000)
    assert verdict(rule) is CONFIRM


@pytest.mark.parametrize(
    "band, expected",
    [
        (RevenueBand.UNDER_300K, FITS),
        (RevenueBand.FROM_1M_TO_10M, FITS),
        (RevenueBand.FROM_10M_TO_100M, NO),
    ],
)
def test_revenue_with_an_answer(band, expected):
    rule = RevenueCriterion(position=1, explanation=TEXT, max_cad=9_999_999)
    assert verdict(rule, revenue=band) is expected


def test_revenue_rule_must_be_valid():
    with pytest.raises(ValueError):
        RevenueCriterion(position=1, explanation=TEXT)
