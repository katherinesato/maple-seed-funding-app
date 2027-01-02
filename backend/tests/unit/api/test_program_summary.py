"""Unit tests for api/program_summary.py (no files read)."""

from api.program_summary import ProgramSummary
from domain.catalogue.program import Program
from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.vocabulary import Language, ProgramStatus, ProviderLevel, SupportType

PROVIDER = Provider(
    id=7,
    name=LocalizedText(en="Export Development Canada", fr="Exportation et d\u00e9veloppement Canada"),
    level=ProviderLevel.FEDERAL,
)


def program(official_url):
    return Program(
        id=9,
        slug="export-guarantee",
        title=LocalizedText(en="Export guarantee", fr="Garantie \u00e0 l'exportation"),
        summary=LocalizedText(en="Helps your bank lend.", fr="Aide votre banque \u00e0 pr\u00eater."),
        description=LocalizedText(en="A long description."),
        official_url=official_url,
        provider=PROVIDER,
        support_type=SupportType.LOANS_AND_CAPITAL,
        status=ProgramStatus.LISTED,
        regions=("CA", "QC"),
        max_amount_cad=50000,
    )


def test_the_texts_come_in_french():
    summary = ProgramSummary.from_program(program(None), Language.FR)
    assert summary.title == "Garantie \u00e0 l'exportation"
    assert summary.summary == "Aide votre banque \u00e0 pr\u00eater."
    assert summary.provider == "Exportation et d\u00e9veloppement Canada"


def test_status_and_type_are_kept_so_the_page_can_warn():
    summary = ProgramSummary.from_program(program(None), Language.EN)
    assert summary.status is ProgramStatus.LISTED
    assert summary.support_type is SupportType.LOANS_AND_CAPITAL
    assert summary.official_url is None


def test_the_link_comes_in_the_language_asked_for():
    link = LocalizedText(en="https://www.edc.ca/en", fr="https://www.edc.ca/fr")
    assert ProgramSummary.from_program(program(link), Language.FR).official_url == "https://www.edc.ca/fr"


def test_the_json_uses_the_contract_names():
    data = ProgramSummary.from_program(program(None), Language.EN).model_dump(mode="json")
    assert list(data) == [
        "slug",
        "title",
        "summary",
        "provider",
        "provider_level",
        "support_type",
        "status",
        "official_url",
        "max_amount_cad",
        "regions",
    ]
    assert data["status"] == "listed"


def test_the_card_gets_the_level_the_amount_and_the_region_names():
    summary = ProgramSummary.from_program(program(None), Language.FR)
    assert summary.provider_level is ProviderLevel.FEDERAL
    assert summary.max_amount_cad == 50000
    assert summary.regions == ["Tout le Canada", "Qu\u00e9bec"]
