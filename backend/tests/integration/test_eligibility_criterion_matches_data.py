"""Integration test: every rule in data/processed/programs.json can be loaded.

It reads the real file, so a rule the curator wrote with a typo fails here,
long before a user runs a search.
"""

import json
from pathlib import Path

from domain.matching.criteria.criterion_from_dict import criterion_from_dict
from domain.matching.eligibility_criterion import EligibilityCriterion

PROGRAMS_JSON = Path(__file__).resolve().parents[3] / "data" / "processed" / "programs.json"


def test_every_rule_in_the_catalogue_loads():
    catalogue = json.loads(PROGRAMS_JSON.read_text(encoding="utf-8"))
    rules = [rule for program in catalogue["programs"] for rule in program["criteria"]]
    assert rules, "the catalogue has reviewed programs with criteria"
    for rule in rules:
        assert isinstance(criterion_from_dict(rule), EligibilityCriterion)
