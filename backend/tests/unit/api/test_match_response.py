"""Unit tests for api/match_response.py (no files read)."""

from api.match_response import MatchResponse
from domain.accounts.business_profile import BusinessProfile
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.vocabulary import Language, MatchLevel, ProgramStatus, Province, SupportType

PROVIDER = Provider(id=1, name=LocalizedText(en="A ministry"))


def program(program_id, title, regions):
    rule = ProvinceCriterion(
        position=1, explanation=LocalizedText(en="Where you are."), regions=frozenset(regions)
    )
    return Program(
        id=program_id,
        slug=title.lower().replace(" ", "-"),
        title=LocalizedText(en=title),
        summary=LocalizedText(en="A summary."),
        description=LocalizedText(en="A description."),
        provider=PROVIDER,
        support_type=SupportType.GRANTS_AND_FUNDING,
        status=ProgramStatus.ACTIVE,
        criteria=(rule,),
    )


PROFILE = BusinessProfile(province=Province.ON)
# Deliberately not in alphabetical order: the response must keep this order.
RESULTS = [
    program(2, "Zeta in Ontario", {"ON"}).evaluate(PROFILE),
    program(1, "Alpha in Quebec", {"QC"}).evaluate(PROFILE),
]


def test_one_item_per_result_in_the_same_order():
    response = MatchResponse.from_results(RESULTS, Language.EN)
    assert [m.slug for m in response.results] == ["zeta-in-ontario", "alpha-in-quebec"]
    assert [m.level for m in response.results] == [MatchLevel.MATCH, MatchLevel.NOT_A_MATCH]


def test_no_results_give_an_empty_list():
    assert MatchResponse.from_results([], Language.EN).results == []


def test_the_json_has_a_results_list():
    data = MatchResponse.from_results(RESULTS, Language.FR).model_dump(mode="json")
    assert list(data) == ["results"]
    assert data["results"][0]["title"] == "Zeta in Ontario"
