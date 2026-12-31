"""Unit tests for services/matching_service.py (no files read)."""

from domain.accounts.business_profile import BusinessProfile
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.matching.criteria.size_criterion import SizeCriterion
from domain.vocabulary import EmployeeBand, MatchLevel, ProgramStatus, Province, SupportType
from repositories.in_memory_program_repository import InMemoryProgramRepository
from services.matching_service import MatchingService

PROVIDER = Provider(id=1, name=LocalizedText(en="A ministry"))


def text(words):
    return LocalizedText(en=words)


def program(program_id, title, criteria, status=ProgramStatus.ACTIVE):
    return Program(
        id=program_id,
        slug=title.lower().replace(" ", "-"),
        title=text(title),
        summary=text("A summary."),
        description=text("A description."),
        provider=PROVIDER,
        support_type=SupportType.GRANTS_AND_FUNDING,
        status=status,
        criteria=criteria if status is ProgramStatus.ACTIVE else (),
    )


IN_ONTARIO = ProvinceCriterion(position=1, explanation=text("In Ontario."), regions=frozenset({"ON"}))
IN_QUEBEC = ProvinceCriterion(position=1, explanation=text("In Quebec."), regions=frozenset({"QC"}))
UP_TO_100 = SizeCriterion(position=2, explanation=text("Up to 100."), max_employees=100)
ASSESSED = OtherCriterion(position=3, explanation=text("Assessed."), topic="assessment")

MATCH = program(1, "Zeta match", (IN_ONTARIO, ASSESSED))
MAYBE = program(2, "Alpha maybe", (IN_ONTARIO, UP_TO_100))
NOT_A_MATCH = program(3, "Beta no", (IN_QUEBEC,))
LISTED = program(4, "Listed one", (), status=ProgramStatus.LISTED)

# Ontario, size not answered: the size rule is To confirm.
PROFILE = BusinessProfile(province=Province.ON)


def service(*programs):
    return MatchingService(InMemoryProgramRepository(list(programs)))


def test_only_active_programs_are_evaluated():
    results = service(MATCH, LISTED).find_support(PROFILE)
    assert [r.program.slug for r in results] == ["zeta-match"]


def test_results_come_match_then_maybe_then_not_a_match():
    results = service(NOT_A_MATCH, MAYBE, MATCH).find_support(PROFILE)
    assert [r.level for r in results] == [MatchLevel.MATCH, MatchLevel.MAYBE, MatchLevel.NOT_A_MATCH]


def test_a_program_that_does_not_fit_still_comes_back():
    results = service(NOT_A_MATCH).find_support(PROFILE)
    assert len(results) == 1 and results[0].level is MatchLevel.NOT_A_MATCH


def test_answering_the_missing_question_changes_the_level():
    small = BusinessProfile(province=Province.ON, employees=EmployeeBand.SMALL)
    [result] = service(MAYBE).find_support(small)
    assert result.level is MatchLevel.MATCH


def test_no_program_is_changed_and_nothing_is_kept():
    repository = InMemoryProgramRepository([MATCH, MAYBE])
    before = repository.find_all()
    matching = MatchingService(repository)
    first = matching.find_support(PROFILE)
    second = matching.find_support(PROFILE)
    assert repository.find_all() == before
    assert first == second


def test_an_empty_catalogue_gives_no_results():
    assert service().find_support(PROFILE) == []
