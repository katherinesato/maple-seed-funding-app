"""Unit tests for domain/catalogue/provider.py (no files read)."""

import pytest

from domain.catalogue.provider import Provider
from domain.localized_text import LocalizedText
from domain.vocabulary import ProviderLevel

NAME = LocalizedText(en="National Research Council Canada", fr="Conseil national de recherches Canada")


def test_a_provider_keeps_its_data():
    provider = Provider(id=4, name=NAME, level=ProviderLevel.FEDERAL, region_code="CA")
    assert provider.name.fr == "Conseil national de recherches Canada"
    assert provider.level is ProviderLevel.FEDERAL
    assert provider.region_code == "CA"


def test_level_and_region_are_unknown_until_classified():
    provider = Provider(id=1, name=NAME)
    assert provider.level is ProviderLevel.UNKNOWN
    assert provider.region_code is None


def test_level_is_read_from_the_text_of_the_file():
    assert ProviderLevel("non_profit") is ProviderLevel.NON_PROFIT


@pytest.mark.parametrize("fields", [{"id": 0}, {"id": 1, "region_code": "XX"}])
def test_a_provider_refuses_bad_values(fields):
    with pytest.raises(ValueError):
        Provider(name=NAME, **fields)
