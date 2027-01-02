"""Unit tests for api/program_match.py (no files read)."""

from api.program_match import ProgramMatch
from domain.accounts.business_profile import BusinessProfile
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.matching.criteria.size_criterion import SizeCriterion
from domain.vocabulary import Language, MatchLevel, ProgramStatus, ProviderLevel, Province, SupportType, Verdict

PROVIDER = Provider(
    id=1,
    name=LocalizedText(en="National Research Council Canada", fr="Conseil national de recherches Canada"),
    level=ProviderLevel.FEDERAL,
)
IN_CANADA = ProvinceCriterion(
    position=1, explanation=LocalizedText(en="In Canada.", fr="Au Canada."), regions=frozenset({"CA"})
)
UP_TO_500 = SizeCriterion(position=2, explanation=LocalizedText(en="Up to 500."), max_employees=500)
ASSESSED = OtherCriterion(
    position=3, explanation=LocalizedText(en="An advisor assesses you."), topic="assessment"
)


def program(official_url):
    return Program(
        id=4,
        slug="nrc-irap-financial-assistance",
        title=LocalizedText(en="NRC IRAP Financial Assistance", fr="Aide financière du PARI CNRC"),
        summary=LocalizedText(en="Financial support.", fr="Soutien financier."),
        description=LocalizedText(en="A description."),
        official_url=official_url,
        provider=PROVIDER,
        support_type=SupportType.GRANTS_AND_FUNDING,
        status=ProgramStatus.ACTIVE,
        criteria=(IN_CANADA, UP_TO_500, ASSESSED),
    )


LINK = LocalizedText(en="https://nrc.canada.ca/en/irap", fr="https://nrc.canada.ca/fr/pari")
# Ontario, size not answered: Fits, To confirm, Confirm before applying.
RESULT = program(LINK).evaluate(BusinessProfile(province=Province.ON))


def test_the_texts_come_in_the_language_asked_for():
    match = ProgramMatch.from_result(RESULT, Language.FR)
    assert match.title == "Aide financière du PARI CNRC"
    assert match.summary == "Soutien financier."
    assert match.provider == "Conseil national de recherches Canada"
    assert match.official_url == "https://nrc.canada.ca/fr/pari"


def test_slug_and_level_are_kept():
    match = ProgramMatch.from_result(RESULT, Language.EN)
    assert match.slug == "nrc-irap-financial-assistance"
    assert match.level is MatchLevel.MAYBE


def test_confirm_before_applying_rules_go_to_their_own_list():
    match = ProgramMatch.from_result(RESULT, Language.EN)
    assert [(v.position, v.verdict) for v in match.criteria] == [
        (1, Verdict.FITS),
        (2, Verdict.TO_CONFIRM),
    ]
    assert [(v.position, v.verdict) for v in match.confirm_before_applying] == [
        (3, Verdict.CONFIRM_BEFORE_APPLYING)
    ]


def test_a_french_only_link_is_used_for_both_languages():
    french_only = LocalizedText(en="https://example.gc.ca/fr", fr="https://example.gc.ca/fr")
    result = program(french_only).evaluate(BusinessProfile(province=Province.ON))
    assert ProgramMatch.from_result(result, Language.EN).official_url == "https://example.gc.ca/fr"


def test_a_program_without_a_link_gives_none():
    result = program(None).evaluate(BusinessProfile(province=Province.ON))
    assert ProgramMatch.from_result(result, Language.EN).official_url is None


def test_the_json_uses_the_contract_names():
    data = ProgramMatch.from_result(RESULT, Language.EN).model_dump(mode="json")
    assert list(data) == [
        "slug",
        "title",
        "summary",
        "provider",
        "provider_level",
        "official_url",
        "level",
        "criteria",
        "confirm_before_applying",
    ]
    assert data["level"] == "maybe"


def test_the_card_gets_the_level_of_the_entity():
    assert ProgramMatch.from_result(RESULT, Language.EN).provider_level is ProviderLevel.FEDERAL
