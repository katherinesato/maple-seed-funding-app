"""Unit tests for domain/matching/criteria/goal_criterion.py (no files read).

Each test follows a line of the rules table in Lesson 4, section 4.
"""

import pytest

from domain.accounts.business_profile import BusinessProfile
from domain.localized_text import LocalizedText
from domain.vocabulary import Verdict
from domain.matching.criteria.goal_criterion import GoalCriterion
from domain.vocabulary import Goal

TEXT = LocalizedText(en="A rule.", fr="Une règle.")
FITS, CONFIRM, NO = Verdict.FITS, Verdict.TO_CONFIRM, Verdict.DOES_NOT_FIT


def verdict(criterion, **answers):
    return criterion.evaluate(BusinessProfile(**answers)).verdict


@pytest.mark.parametrize(
    "goal, expected",
    [
        (Goal.EXPORT, FITS),
        (Goal.DIGITALIZE, CONFIRM),
        (Goal.HIRE_AND_TRAIN, NO),
        (None, CONFIRM),
    ],
)
def test_goal(goal, expected):
    rule = GoalCriterion(
        position=1,
        explanation=TEXT,
        any_of=frozenset({Goal.EXPORT}),
        related=frozenset({Goal.DIGITALIZE}),
    )
    assert verdict(rule, goal=goal) is expected


def test_goal_rule_must_be_valid():
    with pytest.raises(ValueError):
        GoalCriterion(position=1, explanation=TEXT, any_of=frozenset())
