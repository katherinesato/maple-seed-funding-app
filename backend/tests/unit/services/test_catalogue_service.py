"""Unit tests for services/catalogue_service.py (no files read)."""

from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.vocabulary import Language, ProgramStatus, SupportType
from repositories.in_memory_program_repository import InMemoryProgramRepository
from repositories.program_filters import ProgramFilters
from services.catalogue_service import CatalogueService

PROVIDER = Provider(id=1, name=LocalizedText(en="A ministry"))


def program(program_id, title_en, title_fr, status):
    active = status is ProgramStatus.ACTIVE
    rule = ProvinceCriterion(position=1, explanation=LocalizedText(en="In Canada."), regions=frozenset({"CA"}))
    return Program(
        id=program_id,
        slug=title_en.lower().replace(" ", "-"),
        title=LocalizedText(en=title_en, fr=title_fr),
        summary=LocalizedText(en="A summary."),
        description=LocalizedText(en="A description."),
        provider=PROVIDER,
        support_type=SupportType.GRANTS_AND_FUNDING,
        regions=("CA",),
        status=status,
        criteria=(rule,) if active else (),
    )


EXPORT = program(1, "Export help", "Aide \u00e0 l'exportation", ProgramStatus.ACTIVE)
BANK = program(2, "Business loan", "Pr\u00eat d'entreprise", ProgramStatus.LISTED)
CLOSED = program(3, "Closed grant", "Subvention ferm\u00e9e", ProgramStatus.CLOSED)
REVIEW = program(4, "Apprentice hire", "Embauche d'apprentis", ProgramStatus.NEEDS_REVIEW)


def service():
    return CatalogueService(InMemoryProgramRepository([EXPORT, BANK, CLOSED, REVIEW]))


def test_search_hides_closed_programs_and_orders_by_title():
    found = service().search(ProgramFilters(), Language.EN)
    assert [p.slug for p in found] == ["apprentice-hire", "business-loan", "export-help"]


def test_search_orders_by_the_french_title_in_french():
    found = service().search(ProgramFilters(), Language.FR)
    assert [p.title.fr for p in found] == [
        "Aide \u00e0 l'exportation",
        "Embauche d'apprentis",
        "Pr\u00eat d'entreprise",
    ]


def test_search_keeps_the_other_filters():
    found = service().search(ProgramFilters(reviewed_only=True), Language.EN)
    assert [p.slug for p in found] == ["export-help"]


def test_search_cannot_be_asked_for_closed_programs():
    found = service().search(ProgramFilters(statuses={ProgramStatus.CLOSED}), Language.EN)
    assert found and all(p.status is not ProgramStatus.CLOSED for p in found)


def test_find_by_slug_gives_the_program():
    assert service().find_by_slug("export-help") is EXPORT


def test_find_by_slug_gives_none_for_unknown_and_closed():
    assert service().find_by_slug("nothing") is None
    assert service().find_by_slug("closed-grant") is None
