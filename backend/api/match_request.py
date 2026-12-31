"""MatchRequest: the JSON that POST /match receives.

A Data Transfer Object (DTO): it only carries the five answers and the
language in the shape of the API contract. FastAPI uses it to check the JSON
before any of our code runs, and answers 422 when the JSON is wrong.
"""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from domain.accounts.business_profile import BusinessProfile
from domain.vocabulary import EmployeeBand, Goal, Language, Province, Sector, Structure


class MatchRequest(BaseModel):
    """The answers of the Find My Support questionnaire, as the API receives them.

    Every answer is optional, because "I'm not sure" is a valid answer and
    arrives as null. A field the contract does not know, such as "secter",
    is refused, so a typing mistake in the screen shows up at once. Revenue
    is not here: the questionnaire does not ask it in MVP 1.

    Attributes:
        province (Province | None): Answer to question 1.
        sector (Sector | None): Answer to question 2.
        employees (EmployeeBand | None): Answer to question 3.
        goal (Goal | None): Answer to question 4.
        structure (Structure | None): Answer to question 5.
        language (Language): The language of the answer; English when the
            field is left out.
    """

    model_config = ConfigDict(extra="forbid", frozen=True)

    province: Province | None = None
    sector: Sector | None = None
    employees: EmployeeBand | None = None
    goal: Goal | None = None
    structure: Structure | None = None
    language: Language = Language.EN

    def to_profile(self) -> BusinessProfile:
        """Turn the request into the profile the matching engine reads.

        Returns:
            BusinessProfile: For {"province": "ON", "sector": "manufacturing"},
            a profile with province=Province.ON, sector=Sector.MANUFACTURING
            and every other answer None (revenue is always None).
        """
        return BusinessProfile(
            province=self.province,
            sector=self.sector,
            employees=self.employees,
            goal=self.goal,
            structure=self.structure,
        )
