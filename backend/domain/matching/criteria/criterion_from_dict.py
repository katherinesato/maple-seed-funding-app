"""criterion_from_dict: build the right kind of criterion from programs.json.

The factory has a file of its own because it needs to know the seven kinds;
kept in eligibility_criterion.py it would close a circle of imports (the
kinds import the abstract class). It is a function, not a class, and the
diagrams show it as "criterion_from_dict".

See Lesson 4, section 4 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from domain.matching.eligibility_criterion import EligibilityCriterion
from domain.matching.criteria.goal_criterion import GoalCriterion
from domain.localized_text import LocalizedText
from domain.matching.criteria.other_criterion import OtherCriterion
from domain.matching.criteria.province_criterion import ProvinceCriterion
from domain.matching.criteria.revenue_criterion import RevenueCriterion
from domain.matching.criteria.sector_criterion import SectorCriterion
from domain.matching.criteria.size_criterion import SizeCriterion
from domain.matching.criteria.structure_criterion import StructureCriterion
from domain.vocabulary import Goal, Sector, Structure

# Each kind in programs.json, and the class that reads it. A new kind needs
# a new class and one line here.
_KINDS = {
    "province": ProvinceCriterion,
    "sector": SectorCriterion,
    "size": SizeCriterion,
    "revenue": RevenueCriterion,
    "structure": StructureCriterion,
    "goal": GoalCriterion,
    "other": OtherCriterion,
}

# The fields of each rule, and how to turn a JSON value into a Python one.
_RULE_FIELDS = {
    "province": {"regions": frozenset},
    "sector": {
        "include": lambda v: frozenset(Sector(s) for s in v),
        "exclude": lambda v: frozenset(Sector(s) for s in v),
    },
    "size": {"min_employees": int, "max_employees": int},
    "revenue": {"min_cad": int, "max_cad": int},
    "structure": {"allowed": lambda v: frozenset(Structure(s) for s in v)},
    "goal": {
        "any_of": lambda v: frozenset(Goal(g) for g in v),
        "related": lambda v: frozenset(Goal(g) for g in v),
    },
    "other": {"topic": str},
}


def criterion_from_dict(data: dict) -> EligibilityCriterion:
    """Build the right kind of criterion from a rule in programs.json.

    The code that loads the data does not need to know the seven classes:
    this table chooses the class from the kind (a simple factory).

    Args:
        data (dict): One criterion as stored in programs.json, for example
            {"position": 2, "kind": "size", "rule": {"max_employees": 500},
            "explanation_en": "...", "explanation_fr": "...",
            "source_url": "https://..."}.

    Returns:
        EligibilityCriterion: For the example above,
        SizeCriterion(position=2, max_employees=500, ...).

    Raises:
        ValueError: If the kind is unknown, the rule has an unknown field, or
            a value is not valid for its kind.
    """
    kind = data.get("kind")
    if kind not in _KINDS:
        raise ValueError(f"Unknown criterion kind: {kind!r}.")
    rule = data.get("rule") or {}
    fields = _RULE_FIELDS[kind]
    unknown = sorted(set(rule) - set(fields))
    if unknown:
        raise ValueError(f"Unknown field(s) in a {kind} rule: {', '.join(unknown)}.")
    values = {name: convert(rule[name]) for name, convert in fields.items() if name in rule}
    return _KINDS[kind](
        position=data.get("position", 1),
        explanation=LocalizedText(
            en=data.get("explanation_en") or "", fr=data.get("explanation_fr") or ""
        ),
        source_url=data.get("source_url"),
        **values,
    )
