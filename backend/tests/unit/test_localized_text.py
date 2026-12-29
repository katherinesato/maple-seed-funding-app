"""Unit tests for domain/localized_text.py (no files read)."""

import dataclasses

import pytest

from domain.localized_text import LocalizedText
from domain.vocabulary import Language


def test_in_language_returns_each_language():
    text = LocalizedText(en="Export support", fr="Soutien à l'exportation")
    assert text.in_language(Language.EN) == "Export support"
    assert text.in_language(Language.FR) == "Soutien à l'exportation"


@pytest.mark.parametrize("missing_french", ["", "   "])
def test_missing_french_uses_the_english_text(missing_french):
    text = LocalizedText(en="Export support", fr=missing_french)
    assert text.fr == "Export support"
    assert text.in_language(Language.FR) == "Export support"


def test_french_may_be_left_out():
    assert LocalizedText(en="Export support").fr == "Export support"


@pytest.mark.parametrize("empty", ["", "   "])
def test_english_text_is_required(empty):
    with pytest.raises(ValueError):
        LocalizedText(en=empty, fr="Soutien")


def test_texts_with_the_same_words_are_equal():
    assert LocalizedText("Grant", "Subvention") == LocalizedText("Grant", "Subvention")


def test_text_cannot_be_changed():
    text = LocalizedText(en="Grant", fr="Subvention")
    with pytest.raises(dataclasses.FrozenInstanceError):
        text.en = "Loan"
