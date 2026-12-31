"""Unit tests for api/program_list_response.py (no files read)."""

from api.program_list_response import ProgramListResponse
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.vocabulary import Language, SupportType

PROVIDER = Provider(id=1, name=LocalizedText(en="A ministry"))


def program(program_id, title):
    return Program(
        id=program_id,
        slug=title.lower().replace(" ", "-"),
        title=LocalizedText(en=title),
        summary=LocalizedText(en="A summary."),
        description=LocalizedText(en="A description."),
        provider=PROVIDER,
        support_type=SupportType.OTHER_SUPPORT,
    )


def test_total_and_page_are_kept_in_order():
    page = [program(2, "Zeta"), program(1, "Alpha")]
    response = ProgramListResponse.from_page(page, 40, Language.EN)
    assert response.total == 40
    assert [r.slug for r in response.results] == ["zeta", "alpha"]


def test_an_empty_page():
    data = ProgramListResponse.from_page([], 0, Language.FR).model_dump(mode="json")
    assert data == {"total": 0, "results": []}
