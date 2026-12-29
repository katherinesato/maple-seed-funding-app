"""Unit tests for domain/catalogue/region.py: the table and the Region class (no files read)."""

import pytest

from domain.catalogue.region import REGION_CODES, REGIONS, Region, is_within
from domain.localized_text import LocalizedText


def test_region_table_is_a_tree_under_canada():
    assert len(REGIONS) == 16
    for region in REGIONS:
        assert region["parent_code"] in (None, *REGION_CODES)
        assert is_within(region["code"], "CA")


@pytest.mark.parametrize(
    "region, area, expected",
    [
        ("ON-SOUTH", "ON", True),
        ("ON", "CA", True),
        ("ON", "ON", True),
        ("QC", "ON", False),
        ("ON", "ON-SOUTH", False),
    ],
)
def test_is_within(region, area, expected):
    assert is_within(region, area) is expected


def test_is_within_refuses_an_unknown_code():
    with pytest.raises(ValueError):
        is_within("ONT", "CA")


# --- The Region class ------------------------------------------------------


def test_from_code_reads_the_name_and_parent_from_the_table():
    region = Region.from_code("ON-SOUTH")
    assert region.name.en == "Southern and Eastern Ontario"
    assert region.name.fr == "Sud et Est de l'Ontario"
    assert region.parent_code == "ON"
    assert Region.from_code("CA").parent_code is None


def test_two_regions_with_the_same_code_are_equal():
    assert Region.from_code("QC") == Region.from_code("QC")


def test_from_code_refuses_an_unknown_code():
    with pytest.raises(ValueError):
        Region.from_code("XX")


def test_a_region_refuses_an_unknown_code():
    with pytest.raises(ValueError):
        Region(code="XX", name=LocalizedText(en="Nowhere"))
    with pytest.raises(ValueError):
        Region(code="ON", name=LocalizedText(en="Ontario"), parent_code="XX")


@pytest.mark.parametrize(
    "code, area, expected",
    [("ON-SOUTH", "ON", True), ("ON", "CA", True), ("QC", "ON", False)],
)
def test_a_region_knows_if_it_is_within_an_area(code, area, expected):
    assert Region.from_code(code).is_within(area) is expected
