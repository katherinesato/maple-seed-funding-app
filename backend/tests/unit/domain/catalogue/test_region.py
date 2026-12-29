"""Unit tests for domain/catalogue/region.py (no files read)."""

import pytest

from domain.catalogue.region import REGION_CODES, REGIONS, is_within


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
