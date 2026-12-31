"""Unit tests for domain/matching/eligibility_criterion.py (no files read)."""

import dataclasses

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.matching.criterion_result import CriterionResult
from domain.matching.eligibility_criterion import EligibilityCriterion, compare_band
from domain.localized_text import LocalizedText
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.vocabulary import Verdict

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
EMPTY = BusinessProfile()
BEFORE_APPLYING = Verdict.CONFIRM_BEFORE_APPLYING


def test_the_abstract_class_cannot_be_created():
    with pytest.raises(TypeError):
        EligibilityCriterion(position=1, explanation=TEXT)


def test_evaluate_returns_a_result_that_points_to_the_criterion():
    rule = OtherCriterion(position=1, explanation=TEXT, topic="assessment")
    result = rule.evaluate(EMPTY)
    assert result == CriterionResult(criterion=rule, verdict=BEFORE_APPLYING)
    assert result.criterion is rule


def test_position_starts_at_one():
    with pytest.raises(ValueError):
        OtherCriterion(position=0, explanation=TEXT, topic="assessment")


def test_a_criterion_cannot_be_changed():
    rule = OtherCriterion(position=1, explanation=TEXT, topic="assessment")
    with pytest.raises(dataclasses.FrozenInstanceError):
        rule.topic = "tax_status"


@pytest.mark.parametrize(
    "band_min, band_max, rule_min, rule_max, expected",
    [
        (10, 49, None, 499, Verdict.FITS),
        (500, None, None, 499, Verdict.DOES_NOT_FIT),
        (50, 499, None, 100, Verdict.TO_CONFIRM),
        (1, 9, 10, None, Verdict.DOES_NOT_FIT),
    ],
)
def test_compare_band(band_min, band_max, rule_min, rule_max, expected):
    assert compare_band(band_min, band_max, rule_min, rule_max) is expected
