"""Integration test: JsonProgramRepository reads the real programs.json.

The whole catalogue must load, so a wrong record in the file fails here,
long before the server starts.
"""

from pathlib import Path

from domain.vocabulary import ProgramStatus
from repositories.json_program_repository import JsonProgramRepository
from repositories.program_filters import ProgramFilters

PROGRAMS_JSON = Path(__file__).resolve().parents[3] / "data" / "processed" / "programs.json"
REPOSITORY = JsonProgramRepository(PROGRAMS_JSON)


def test_the_whole_catalogue_loads():
    assert len(REPOSITORY.find_all()) == 1615


def test_the_eight_active_programs():
    active = REPOSITORY.find_by_filters(ProgramFilters(statuses={ProgramStatus.ACTIVE}))
    assert len(active) == 8
    assert all(p.is_matchable() and p.criteria for p in active)


def test_irap_is_found_by_its_slug():
    irap = REPOSITORY.find_by_slug("nrc-irap-financial-assistance")
    assert irap.id == 4
    assert irap.provider.name.en == "National Research Council Canada"


def test_every_program_with_a_link_keeps_it():
    with_link = [p for p in REPOSITORY.find_all() if p.official_url is not None]
    assert len(with_link) == 1615 - 205
