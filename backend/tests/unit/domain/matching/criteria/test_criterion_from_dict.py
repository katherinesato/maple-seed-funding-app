"""Unit tests for domain/matching/criteria/criterion_from_dict.py (no files read)."""

import pytest

from domain.matching.criteria.criterion_from_dict import criterion_from_dict
from domain.matching.criteria.size_criterion import SizeCriterion
from domain.vocabulary import Goal, Language


def test_factory_builds_the_right_kind():
    rule = criterion_from_dict(
        {
            "position": 2,
            "kind": "size",
            "rule": {"max_employees": 500},
            "explanation_en": "Up to 500 employees.",
            "explanation_fr": "Jusqu'à 500 employés.",
            "source_url": "https://example.org",
        }
    )
    assert isinstance(rule, SizeCriterion)
    assert rule.position == 2
    assert rule.max_employees == 500
    assert rule.explanation.in_language(Language.FR) == "Jusqu'à 500 employés."


def test_factory_converts_codes_to_the_vocabulary():
    rule = criterion_from_dict(
        {"kind": "goal", "rule": {"any_of": ["export"]}, "explanation_en": "Export."}
    )
    assert rule.any_of == frozenset({Goal.EXPORT})


@pytest.mark.parametrize(
    "data",
    [
        {"kind": "colour", "rule": {}, "explanation_en": "x"},
        {"kind": "size", "rule": {"max_staff": 5}, "explanation_en": "x"},
        {"kind": "goal", "rule": {"any_of": ["exportt"]}, "explanation_en": "x"},
    ],
)
def test_factory_refuses_an_invalid_rule(data):
    with pytest.raises(ValueError):
        criterion_from_dict(data)
