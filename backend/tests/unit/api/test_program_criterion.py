"""Unit tests for api/program_criterion.py (no files read)."""

from api.program_criterion import ProgramCriterion
from domain.localized_text import LocalizedText
from domain.matching.criteria.size_criterion import SizeCriterion
from domain.vocabulary import Language

RULE = SizeCriterion(
    position=2,
    explanation=LocalizedText(
        en="Your business has up to 500 full-time employees.",
        fr="Votre entreprise compte jusqu'\u00e0 500 employ\u00e9s \u00e0 temps plein.",
    ),
    source_url="https://nrc.canada.ca/en/support-technology-innovation",
    max_employees=500,
)


def test_the_rule_comes_in_the_language_asked_for():
    assert ProgramCriterion.from_criterion(RULE, Language.FR).explanation.startswith("Votre")


def test_the_json_has_no_verdict():
    data = ProgramCriterion.from_criterion(RULE, Language.EN).model_dump(mode="json")
    assert data == {
        "position": 2,
        "explanation": "Your business has up to 500 full-time employees.",
        "source_url": "https://nrc.canada.ca/en/support-technology-innovation",
    }
