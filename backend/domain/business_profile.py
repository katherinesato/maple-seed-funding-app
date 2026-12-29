"""The answers a person gives to the Find My Support questionnaire.

See Lesson 4, section 3 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass

from domain.vocabulary import (
    EmployeeBand,
    Goal,
    Province,
    RevenueBand,
    Sector,
    Structure,
)


# Each question the API may send, and the list its answer must come from.
_ANSWER_TYPES = {
    "province": Province,
    "sector": Sector,
    "employees": EmployeeBand,
    "goal": Goal,
    "structure": Structure,
    "revenue": RevenueBand,
}


@dataclass(frozen=True)
class BusinessProfile:
    """A business described by the answers to the questionnaire.

    It is a value object: it is created for each search, never changes and is
    then discarded. Every answer may be missing (None), because the engine
    works with incomplete information: a missing answer turns the matching
    criteria into items to confirm, and never removes a program.

    The profile knows which answers it has, so it answers is_complete itself
    (Information Expert). It does not judge eligibility: that belongs to the
    criteria, which hold the rules.

    Attributes:
        province (Province | None): Answer to question 1.
        sector (Sector | None): Answer to question 2.
        employees (EmployeeBand | None): Answer to question 3.
        goal (Goal | None): Answer to question 4.
        structure (Structure | None): Answer to question 5; None for
            "I'm not sure".
        revenue (RevenueBand | None): Not asked in MVP 1, so always None.
    """

    province: Province | None = None
    sector: Sector | None = None
    employees: EmployeeBand | None = None
    goal: Goal | None = None
    structure: Structure | None = None
    revenue: RevenueBand | None = None

    @classmethod
    def from_answers(cls, answers: dict[str, str | None]) -> BusinessProfile:
        """Build a profile from the answers the API receives.

        A question left out, or answered with None or "", is recorded as None.

        Args:
            answers (dict[str, str | None]): Question name to answer value,
                for example {"province": "ON", "sector": "manufacturing"}.

        Returns:
            BusinessProfile: For the example above, a profile with
            province=Province.ON, sector=Sector.MANUFACTURING and every other
            answer None.

        Raises:
            ValueError: If a question name is unknown (for example "secter"),
                or an answer is not in its list (for example "export" for
                sector).
        """
        unknown = sorted(set(answers) - set(_ANSWER_TYPES))
        if unknown:
            raise ValueError(f"Unknown question(s): {', '.join(unknown)}.")

        values = {}
        for question, answer_type in _ANSWER_TYPES.items():
            answer = answers.get(question)
            if answer is None or answer == "":
                values[question] = None
                continue
            try:
                values[question] = answer_type(answer)
            except ValueError:
                raise ValueError(
                    f"{answer!r} is not a valid answer for {question}."
                ) from None
        return cls(**values)

    def is_complete(self) -> bool:
        """Whether the first four questions are answered.

        Question 5 (structure) may be "I'm not sure", and revenue is not asked
        in MVP 1, so neither is needed.

        Returns:
            bool: For example True when province, sector, employees and goal
            are all answered; False when any of them is None.
        """
        return None not in (self.province, self.sector, self.employees, self.goal)
