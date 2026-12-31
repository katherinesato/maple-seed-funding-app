"""Unit tests for domain/matching/match_result.py (no files read)."""

from types import SimpleNamespace

import pytest

from domain.matching.criteria.other_criterion import OtherCriterion
from domain.localized_text import LocalizedText
from domain.matching.criterion_result import CriterionResult
from domain.matching.match_result import MatchResult
from domain.vocabulary import MatchLevel, Verdict

# Program is written in step 4.5; a stand-in with a title is enough here.
PROGRAM = SimpleNamespace(title=LocalizedText(en="CanExport SMEs"))


def result(position, verdict):
    rule = OtherCriterion(
        position=position, explanation=LocalizedText(en="A rule."), topic="assessment"
    )
    return CriterionResult(criterion=rule, verdict=verdict)


@pytest.mark.parametrize(
    "verdicts, level",
    [
        ([Verdict.FITS, Verdict.FITS], MatchLevel.MATCH),
        ([Verdict.FITS, Verdict.TO_CONFIRM], MatchLevel.MAYBE),
        ([Verdict.TO_CONFIRM, Verdict.DOES_NOT_FIT], MatchLevel.NOT_A_MATCH),
        ([Verdict.FITS, Verdict.FITS, Verdict.DOES_NOT_FIT], MatchLevel.NOT_A_MATCH),
        ([Verdict.FITS, Verdict.CONFIRM_BEFORE_APPLYING], MatchLevel.MATCH),
        ([Verdict.TO_CONFIRM, Verdict.CONFIRM_BEFORE_APPLYING], MatchLevel.MAYBE),
        ([Verdict.CONFIRM_BEFORE_APPLYING, Verdict.DOES_NOT_FIT], MatchLevel.NOT_A_MATCH),
        ([Verdict.CONFIRM_BEFORE_APPLYING, Verdict.CONFIRM_BEFORE_APPLYING], MatchLevel.MAYBE),
    ],
)
def test_level_is_a_logical_and(verdicts, level):
    results = [result(i + 1, v) for i, v in enumerate(verdicts)]
    assert MatchResult.from_results(PROGRAM, results).level is level


def test_results_are_sorted_by_position():
    match = MatchResult.from_results(
        PROGRAM, [result(3, Verdict.FITS), result(1, Verdict.FITS), result(2, Verdict.FITS)]
    )
    assert [r.criterion.position for r in match.results] == [1, 2, 3]


def test_to_confirm_lists_only_the_items_to_check():
    match = MatchResult.from_results(
        PROGRAM, [result(1, Verdict.FITS), result(2, Verdict.TO_CONFIRM)]
    )
    assert [r.criterion.position for r in match.to_confirm] == [2]


def test_confirm_before_applying_is_listed_apart_from_to_confirm():
    match = MatchResult.from_results(
        PROGRAM,
        [
            result(1, Verdict.TO_CONFIRM),
            result(2, Verdict.CONFIRM_BEFORE_APPLYING),
            result(3, Verdict.FITS),
        ],
    )
    assert [r.criterion.position for r in match.to_confirm] == [1]
    assert [r.criterion.position for r in match.confirm_before_applying] == [2]


def test_confirm_before_applying_items_do_not_change_the_sort_order():
    def program(title):
        return SimpleNamespace(title=LocalizedText(en=title))

    many_to_check = MatchResult.from_results(
        program("A"),
        [result(1, Verdict.FITS)]
        + [result(i, Verdict.CONFIRM_BEFORE_APPLYING) for i in (2, 3, 4)],
    )
    none_to_check = MatchResult.from_results(program("B"), [result(1, Verdict.FITS)])
    assert many_to_check.sort_key()[:2] == none_to_check.sort_key()[:2]


def test_a_result_needs_at_least_one_criterion():
    with pytest.raises(ValueError):
        MatchResult.from_results(PROGRAM, [])


def test_the_level_cannot_be_chosen_from_outside():
    with pytest.raises(ValueError):
        MatchResult(
            program=PROGRAM, level=MatchLevel.MATCH, results=(result(1, Verdict.DOES_NOT_FIT),)
        )


def test_sort_order_match_then_maybe_then_fewer_items_then_title():
    def program(title):
        return SimpleNamespace(title=LocalizedText(en=title))

    maybe_two = MatchResult.from_results(
        program("A"), [result(1, Verdict.TO_CONFIRM), result(2, Verdict.TO_CONFIRM)]
    )
    maybe_one_b = MatchResult.from_results(program("B"), [result(1, Verdict.TO_CONFIRM)])
    maybe_one_a = MatchResult.from_results(program("a"), [result(1, Verdict.TO_CONFIRM)])
    no = MatchResult.from_results(program("A"), [result(1, Verdict.DOES_NOT_FIT)])
    yes = MatchResult.from_results(program("Z"), [result(1, Verdict.FITS)])
    ordered = sorted([no, maybe_two, maybe_one_b, yes, maybe_one_a], key=MatchResult.sort_key)
    assert ordered == [yes, maybe_one_a, maybe_one_b, maybe_two, no]
