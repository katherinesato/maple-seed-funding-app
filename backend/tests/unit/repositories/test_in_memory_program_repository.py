"""Unit tests for repositories/in_memory_program_repository.py (no files read)."""

import pytest

from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.vocabulary import ProgramStatus, SupportType
from repositories.in_memory_program_repository import InMemoryProgramRepository
from repositories.program_filters import ProgramFilters
from domain.matching.criteria.other_criterion import OtherCriterion

PROVIDER = Provider(id=1, name=LocalizedText(en="A ministry"))
RULE = OtherCriterion(position=1, explanation=LocalizedText(en="Assessed."), topic="assessment")


def program(program_id, slug, status=ProgramStatus.LISTED):
    return Program(
        id=program_id,
        slug=slug,
        title=LocalizedText(en=slug.title()),
        summary=LocalizedText(en="A summary."),
        description=LocalizedText(en="A description."),
        provider=PROVIDER,
        support_type=SupportType.GRANTS_AND_FUNDING,
        status=status,
        criteria=(RULE,) if status is ProgramStatus.ACTIVE else (),
    )


REPOSITORY = InMemoryProgramRepository(
    [program(2, "second", ProgramStatus.ACTIVE), program(1, "first")]
)


def test_find_all_is_in_order_of_id():
    assert [p.id for p in REPOSITORY.find_all()] == [1, 2]


def test_find_by_id_and_by_slug():
    assert REPOSITORY.find_by_id(2).slug == "second"
    assert REPOSITORY.find_by_slug("first").id == 1


def test_unknown_id_or_slug_gives_none():
    assert REPOSITORY.find_by_id(99) is None
    assert REPOSITORY.find_by_slug("missing") is None


def test_find_by_filters_asks_the_filters():
    active = REPOSITORY.find_by_filters(ProgramFilters(statuses={ProgramStatus.ACTIVE}))
    assert [p.slug for p in active] == ["second"]


@pytest.mark.parametrize(
    "programs",
    [
        [program(1, "a"), program(1, "b")],
        [program(1, "a"), program(2, "a")],
    ],
)
def test_repeated_id_or_slug_is_refused(programs):
    with pytest.raises(ValueError):
        InMemoryProgramRepository(programs)
