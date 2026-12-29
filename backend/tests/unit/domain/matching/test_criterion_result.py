"""Unit tests for domain/matching/criterion_result.py (no files read)."""

import dataclasses

import pytest

from domain.matching.criterion_result import CriterionResult
from domain.localized_text import LocalizedText
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.vocabulary import Verdict

RULE = OtherCriterion(position=1, explanation=LocalizedText(en="A rule."), topic="assessment")


def test_a_result_keeps_its_criterion_and_verdict():
    result = CriterionResult(criterion=RULE, verdict=Verdict.FITS)
    assert result.criterion is RULE
    assert result.verdict is Verdict.FITS


def test_a_result_cannot_be_changed():
    result = CriterionResult(criterion=RULE, verdict=Verdict.FITS)
    with pytest.raises(dataclasses.FrozenInstanceError):
        result.verdict = Verdict.DOES_NOT_FIT
