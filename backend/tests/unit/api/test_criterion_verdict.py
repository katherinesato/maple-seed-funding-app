"""Unit tests for api/criterion_verdict.py (no files read)."""

from api.criterion_verdict import CriterionVerdict
from domain.localized_text import LocalizedText
from domain.matching.criteria.structure_criterion import StructureCriterion
from domain.matching.criterion_result import CriterionResult
from domain.vocabulary import Language, Structure, Verdict

RULE = StructureCriterion(
    position=1,
    explanation=LocalizedText(
        en="Your business must be incorporated and run for profit.",
        fr="Votre entreprise doit être constituée en société et à but lucratif.",
    ),
    source_url="https://nrc.canada.ca/en/support-technology-innovation",
    allowed=frozenset({Structure.FOR_PROFIT_CORPORATION}),
)
RESULT = CriterionResult(criterion=RULE, verdict=Verdict.FITS)


def test_the_explanation_comes_in_english():
    verdict = CriterionVerdict.from_result(RESULT, Language.EN)
    assert verdict.explanation == "Your business must be incorporated and run for profit."


def test_the_explanation_comes_in_french():
    verdict = CriterionVerdict.from_result(RESULT, Language.FR)
    assert verdict.explanation.startswith("Votre entreprise")


def test_position_verdict_and_source_are_kept():
    verdict = CriterionVerdict.from_result(RESULT, Language.EN)
    assert verdict.position == 1
    assert verdict.verdict is Verdict.FITS
    assert verdict.source_url == "https://nrc.canada.ca/en/support-technology-innovation"


def test_the_json_uses_the_contract_names():
    data = CriterionVerdict.from_result(RESULT, Language.EN).model_dump(mode="json")
    assert data == {
        "position": 1,
        "verdict": "fits",
        "explanation": "Your business must be incorporated and run for profit.",
        "source_url": "https://nrc.canada.ca/en/support-technology-innovation",
    }
