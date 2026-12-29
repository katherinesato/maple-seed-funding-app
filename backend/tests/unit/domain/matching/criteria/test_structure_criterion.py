"""Unit tests for domain/matching/criteria/structure_criterion.py (no files read).

Each test follows a line of the rules table in Lesson 4, section 4.
"""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict
from domain.matching.criteria.structure_criterion import StructureCriterion
from domain.vocabulary import Structure

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
FITS, CONFIRM, NO = Verdict.FITS, Verdict.TO_CONFIRM, Verdict.DOES_NOT_FIT


def verdict(criterion, **answers):
    return criterion.evaluate(BusinessProfile(**answers)).verdict


@pytest.mark.parametrize(
    "structure, expected",
    [
        (Structure.FOR_PROFIT_CORPORATION, FITS),
        (Structure.NON_PROFIT, NO),
        (None, CONFIRM),
    ],
)
def test_structure(structure, expected):
    rule = StructureCriterion(
        position=1, explanation=TEXT, allowed=frozenset({Structure.FOR_PROFIT_CORPORATION})
    )
    assert verdict(rule, structure=structure) is expected


def test_structure_rule_must_be_valid():
    with pytest.raises(ValueError):
        StructureCriterion(position=1, explanation=TEXT, allowed=frozenset())
