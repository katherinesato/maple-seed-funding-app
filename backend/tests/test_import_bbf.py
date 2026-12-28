"""Unit tests for the Business Benefits Finder import (no source file needed)."""

from data_import.bbf import (
    build_catalogue,
    detect_support_type,
    make_slug,
    make_source_key,
    normalize,
    parse_provider,
    program_regions,
)

INFO = {"file_name": "test.xlsx", "file_sha256": "abc", "published_on": "2025-07"}


def record(title, org="Government of Canada, National Research Council Canada", row=2, **extra):
    base = {
        "title_en": title, "title_fr": title + " (FR)",
        "summary_en": "Funding for innovation", "summary_fr": "Financement",
        "description_en": "Get funding.", "description_fr": "Obtenez du financement.",
        "organization_en": org, "organization_fr": org.replace("Government of Canada", "Gouvernement du Canada"),
        "official_url_en": "https://example.ca/en", "official_url_fr": None,
        "row_number": row,
    }
    base.update(extra)
    return base


# --- normalisation and keys -------------------------------------------------

def test_normalize_removes_accents_case_and_extra_spaces():
    assert normalize("  Québec   Économie ") == "quebec economie"


def test_source_key_ignores_case_accents_and_spacing():
    a = make_source_key("Gouvernement du Québec, Investissement Québec", "Programme  ESSOR")
    b = make_source_key("gouvernement du quebec, investissement quebec", "programme essor")
    assert a == b


def test_slug_is_url_safe():
    assert make_slug("Scientific Research & Experimental Development (SR&ED)") == "scientific-research-experimental-development-sr-ed"


# --- providers ---------------------------------------------------------------

def test_federal_provider_is_classified_automatically():
    p = parse_provider("Government of Canada, National Research Council Canada",
                       "Gouvernement du Canada, Conseil national de recherches Canada")
    assert (p["level"], p["region_code"], p["name_en"]) == ("federal", "CA", "National Research Council Canada")
    assert p["name_fr"] == "Conseil national de recherches Canada"


def test_ontario_provider_is_provincial():
    p = parse_provider("Government of Ontario, Ministry of Finance", None)
    assert (p["level"], p["region_code"]) == ("provincial", "ON")


def test_non_government_provider_waits_for_the_curator():
    p = parse_provider("Futurpreneur Canada", "Futurpreneur Canada")
    assert (p["level"], p["region_code"]) == ("unknown", None)
    assert program_regions(p) == []


def test_regional_agency_covers_only_its_region():
    p = parse_provider("Government of Canada, Federal Economic Development Agency for Southern Ontario", None)
    assert program_regions(p) == ["ON-SOUTH"]


# --- support type --------------------------------------------------------------

def test_support_type_examples():
    assert detect_support_type("Term loans and lines of credit for small businesses") == "loans_and_capital"
    assert detect_support_type("Refundable tax credit for R&D in Ontario") == "tax_credits"
    assert detect_support_type("Funding to create summer jobs for youth.") == "wage_subsidies_and_internships"
    assert detect_support_type("Grant and assistance for Ontario small businesses") == "grants_and_funding"
    assert detect_support_type("Expert business and technical advice") == "expert_advice"
    assert detect_support_type("Incorporate your business") == "other_support"


def test_summary_wins_over_long_description():
    assert detect_support_type("Loan to grow a business", "A grant may also apply.") == "loans_and_capital"


# --- catalogue -----------------------------------------------------------------

def test_new_programs_are_listed_with_their_source():
    catalogue, report = build_catalogue([record("Program A")], None, INFO)
    program = catalogue["programs"][0]
    assert program["status"] == "listed"
    assert program["support_type_origin"] == "auto"
    assert program["regions"] == ["CA"]
    assert program["source"]["row_number"] == 2
    assert report.rows_new == 1


def test_header_repeat_and_duplicates_are_skipped():
    rows = [record("Titre - Anglais", org="Organisation - Anglais", row=2),
            record("Program A", row=3), record("Program A", row=4)]
    catalogue, report = build_catalogue(rows, None, INFO)
    assert len(catalogue["programs"]) == 1
    assert report.duplicates == [4]


def test_ids_are_kept_between_imports():
    first, _ = build_catalogue([record("Program A"), record("Program B", row=3)], None, INFO)
    second, _ = build_catalogue([record("Program B", row=2), record("Program A", row=3)], first, INFO)
    ids = {p["title_en"]: p["id"] for p in first["programs"]}
    assert {p["title_en"]: p["id"] for p in second["programs"]} == ids


def test_changed_active_program_returns_to_review():
    first, _ = build_catalogue([record("Program A")], None, INFO)
    first["programs"][0]["status"] = "active"
    second, report = build_catalogue([record("Program A", summary_en="New wording")], first, INFO)
    assert second["programs"][0]["status"] == "needs_review"
    assert report.rows_changed == 1


def test_program_missing_from_new_file_goes_to_review():
    first, _ = build_catalogue([record("Program A"), record("Program B", row=3)], None, INFO)
    second, report = build_catalogue([record("Program A")], first, INFO)
    statuses = {p["title_en"]: p["status"] for p in second["programs"]}
    assert statuses["Program B"] == "needs_review"
    assert report.rows_missing == 1
