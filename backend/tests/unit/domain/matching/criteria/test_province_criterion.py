"""Unit tests for domain/matching/criteria/province_criterion.py (no files read).

Each test follows a line of the rules table in Lesson 4, section 4.
"""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.vocabulary import Province

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
FITS, CONFIRM, NO = Verdict.FITS, Verdict.TO_CONFIRM, Verdict.DOES_NOT_FIT


def verdict(criterion, **answers):
    return criterion.evaluate(BusinessProfile(**answers)).verdict


@pytest.mark.parametrize(
    "regions, province, expected",
    [
        ({"CA"}, Province.QC, FITS),
        ({"ON"}, Province.ON, FITS),
        ({"ON", "QC"}, Province.QC, FITS),
        ({"ON-SOUTH"}, Province.ON, CONFIRM),
        ({"ON"}, Province.QC, NO),
        ({"ON"}, None, CONFIRM),
        ({"NS"}, Province.OTHER, CONFIRM),
        ({"ON"}, Province.OTHER, NO),
        ({"CA"}, Province.OTHER, FITS),
    ],
)
def test_province(regions, province, expected):
    rule = ProvinceCriterion(position=1, explanation=TEXT, regions=frozenset(regions))
    assert verdict(rule, province=province) is expected


@pytest.mark.parametrize("regions", [set(), {"XX"}])
def test_province_rule_must_be_valid(regions):
    with pytest.raises(ValueError):
        ProvinceCriterion(position=1, explanation=TEXT, regions=frozenset(regions))
