"""Unit tests for domain/matching/criteria/size_criterion.py (no files read).

Each test follows a line of the rules table in Lesson 4, section 4.
"""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict
from domain.matching.criteria.size_criterion import SizeCriterion
from domain.vocabulary import EmployeeBand

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
FITS, CONFIRM, NO = Verdict.FITS, Verdict.TO_CONFIRM, Verdict.DOES_NOT_FIT


def verdict(criterion, **answers):
    return criterion.evaluate(BusinessProfile(**answers)).verdict


@pytest.mark.parametrize(
    "minimum, maximum, band, expected",
    [
        (None, 499, EmployeeBand.SMALL, FITS),
        (None, 499, EmployeeBand.MEDIUM, FITS),
        (None, 499, EmployeeBand.LARGE, NO),
        (None, 500, EmployeeBand.LARGE, CONFIRM),
        (None, 50, EmployeeBand.MEDIUM, CONFIRM),
        (None, 50, EmployeeBand.LARGE, NO),
        (3, 500, EmployeeBand.MICRO, CONFIRM),
        (10, None, EmployeeBand.MICRO, NO),
        (10, None, EmployeeBand.LARGE, FITS),
        (None, 499, None, CONFIRM),
    ],
)
def test_size(minimum, maximum, band, expected):
    rule = SizeCriterion(
        position=1, explanation=TEXT, min_employees=minimum, max_employees=maximum
    )
    assert verdict(rule, employees=band) is expected


@pytest.mark.parametrize("minimum, maximum", [(None, None), (-1, 10), (50, 10)])
def test_size_rule_must_be_valid(minimum, maximum):
    with pytest.raises(ValueError):
        SizeCriterion(position=1, explanation=TEXT, min_employees=minimum, max_employees=maximum)
