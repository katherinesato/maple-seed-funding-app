"""Unit tests for domain/vocabulary.py (no files read)."""

import pytest

from domain.vocabulary import (
    REGION_CODES,
    REGIONS,
    EmployeeBand,
    Goal,
    Province,
    RevenueBand,
    is_within,
)


def test_a_value_is_also_a_string():
    assert Goal.EXPORT == "export"
    assert Goal("export") is Goal.EXPORT


def test_a_misspelt_value_is_refused():
    with pytest.raises(ValueError):
        Goal("exportt")


def test_employee_band_knows_its_limits():
    assert (EmployeeBand.MEDIUM.minimum, EmployeeBand.MEDIUM.maximum) == (50, 499)
    assert EmployeeBand.LARGE.maximum is None


@pytest.mark.parametrize("bands", [list(EmployeeBand), list(RevenueBand)])
def test_bands_follow_each_other_without_gaps(bands):
    for lower, upper in zip(bands, bands[1:]):
        assert upper.minimum == lower.maximum + 1
    assert bands[-1].maximum is None


def test_revenue_bands_start_at_zero():
    assert RevenueBand.UNDER_300K.minimum == 0
    assert RevenueBand("300k_to_1m") is RevenueBand.FROM_300K_TO_1M


def test_province_maps_to_a_region_except_other():
    assert Province.ON.region_code == "ON"
    assert Province.OTHER.region_code is None
    for province in Province:
        if province is not Province.OTHER:
            assert province.region_code in REGION_CODES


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
