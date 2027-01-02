"""Questionnaire: the five questions of Find My Support, with their texts.

vocabulary.py holds only the codes of each answer ("ON", "micro"). The screen
also needs the words a person reads, in English and French, and it cannot read
Python. This class keeps the codes and the words together, in one place, and
the API sends them to the screen through GET /questions. The texts are the
ones of the prototype screens.

The questionnaire is a product rule, not a copy of the vocabulary: it decides
which values a person can choose and in what order. Question 5, for example,
offers three structures, while Structure has six values.
"""

from __future__ import annotations

from enum import StrEnum

from domain.localized_text import LocalizedText
from domain.vocabulary import EmployeeBand, Goal, Province, Sector, Structure


def _text(en: str, fr: str) -> LocalizedText:
    """Shorten the table below: one LocalizedText from its two texts.

    Args:
        en (str): The English text.
        fr (str): The French text.

    Returns:
        LocalizedText: For example LocalizedText(en="Export", fr="Exportation").
    """
    return LocalizedText(en=en, fr=fr)


# For each question: its key, then the question, the help line under it and
# "why we ask". The key is the name of the field in MatchRequest.
_TEXTS: dict[str, tuple[LocalizedText, LocalizedText, LocalizedText]] = {
    "province": (
        _text("Where is your business based?", "Où votre entreprise est-elle établie?"),
        _text(
            "Pick the province or territory where you operate.",
            "Choisissez la province ou le territoire où vous exercez vos activités.",
        ),
        _text(
            "Many programs are limited to one province or territory. This is the "
            "fastest way to rule programs in or out.",
            "Beaucoup de programmes sont limités à une province ou à un territoire. "
            "C'est le moyen le plus rapide d'écarter ou de retenir des programmes.",
        ),
    ),
    "sector": (
        _text("What does your business do?", "Que fait votre entreprise?"),
        _text("Choose the closest sector.", "Choisissez le secteur le plus proche."),
        _text(
            "Some programs are aimed at specific sectors, such as manufacturing or "
            "clean energy.",
            "Certains programmes visent des secteurs précis, comme la fabrication ou "
            "les énergies propres.",
        ),
    ),
    "employees": (
        _text("How many employees do you have?", "Combien d'employés avez-vous?"),
        _text(
            "Include full-time and part-time staff.",
            "Incluez le personnel à temps plein et à temps partiel.",
        ),
        _text(
            "Eligibility is often based on business size, for example up to 500 "
            "employees.",
            "L'admissibilité dépend souvent de la taille de l'entreprise, par "
            "exemple jusqu'à 500 employés.",
        ),
    ),
    "goal": (
        _text(
            "What is your main goal right now?",
            "Quel est votre principal objectif en ce moment?",
        ),
        _text(
            "Pick the one that matters most today.",
            "Choisissez ce qui compte le plus aujourd'hui.",
        ),
        _text(
            "Programs fund specific purposes. Your goal decides which ones are "
            "relevant.",
            "Les programmes financent des objectifs précis. Votre objectif "
            "détermine ceux qui sont pertinents.",
        ),
    ),
    "structure": (
        _text(
            "How is your business set up?",
            "Comment votre entreprise est-elle structurée?",
        ),
        _text("Choose the closest option.", "Choisissez l'option la plus proche."),
        _text(
            "Some programs are only for incorporated, for-profit businesses, and "
            "others for non-profits.",
            "Certains programmes sont réservés aux entreprises constituées en société "
            "et à but lucratif, d'autres aux organismes sans but lucratif.",
        ),
    ),
}

# For each question, the options in the order the screen shows them.
_OPTIONS: dict[str, tuple[tuple[StrEnum, LocalizedText], ...]] = {
    "province": (
        (Province.ON, _text("Ontario", "Ontario")),
        (Province.QC, _text("Quebec", "Québec")),
        (Province.BC, _text("British Columbia", "Colombie-Britannique")),
        (Province.AB, _text("Alberta", "Alberta")),
        (Province.OTHER, _text("Another province or territory", "Autre province ou territoire")),
    ),
    "sector": (
        (Sector.MANUFACTURING, _text("Manufacturing", "Fabrication")),
        (
            Sector.INFORMATION_TECHNOLOGY,
            _text("Information technology", "Technologies de l'information"),
        ),
        (Sector.AGRICULTURE, _text("Agriculture and agri-food", "Agriculture et agroalimentaire")),
        (Sector.CLEAN_ENERGY, _text("Clean energy", "Énergies propres")),
        (
            Sector.CONSTRUCTION_AND_TRADES,
            _text("Construction and trades", "Construction et métiers"),
        ),
        (
            Sector.HEALTH_AND_SOCIAL_ASSISTANCE,
            _text("Health care and social assistance", "Soins de santé et assistance sociale"),
        ),
        (Sector.OTHER_SERVICES, _text("Other services", "Autres services")),
    ),
    "employees": (
        (EmployeeBand.MICRO, _text("1 to 9", "1 à 9")),
        (EmployeeBand.SMALL, _text("10 to 49", "10 à 49")),
        (EmployeeBand.MEDIUM, _text("50 to 499", "50 à 499")),
        (EmployeeBand.LARGE, _text("500 or more", "500 ou plus")),
    ),
    "goal": (
        (
            Goal.RESEARCH_AND_DEVELOPMENT,
            _text(
                "Research, innovation and new products",
                "Recherche, innovation et nouveaux produits",
            ),
        ),
        (Goal.EXPORT, _text("Sell internationally", "Vendre à l'international")),
        (Goal.HIRE_AND_TRAIN, _text("Hire or train employees", "Embaucher ou former des employés")),
        (
            Goal.EQUIPMENT_AND_ENERGY,
            _text(
                "Buy equipment or improve energy efficiency",
                "Acheter de l'équipement ou améliorer l'efficacité énergétique",
            ),
        ),
        (Goal.DIGITALIZE, _text("Go digital", "Passer au numérique")),
        (Goal.WORKING_CAPITAL, _text("Increase working capital", "Augmenter le fonds de roulement")),
    ),
    "structure": (
        (
            Structure.FOR_PROFIT_CORPORATION,
            _text("Incorporated, for-profit", "Constituée en société, à but lucratif"),
        ),
        (Structure.UNINCORPORATED, _text("Not incorporated", "Non constituée en société")),
        (Structure.NON_PROFIT, _text("Non-profit", "Sans but lucratif")),
    ),
}

_NOT_SURE = _text("I'm not sure", "Je ne suis pas sûr(e)")


class Questionnaire:
    """The five questions of Find My Support, in the order the screen asks them.

    Each question has a key (the name of the field in MatchRequest), a text,
    a help line, a "why we ask" line and its options. Every text is a
    LocalizedText, so the same object answers in English and in French. The
    answer "I'm not sure" is not an option of any question: the screen always
    offers it and sends null, and its words come from not_sure().
    """

    def keys(self) -> tuple[str, ...]:
        """The keys of the questions, in order.

        Returns:
            tuple[str, ...]: Always ("province", "sector", "employees",
            "goal", "structure").
        """
        return tuple(_TEXTS)

    def text(self, key: str) -> LocalizedText:
        """The question itself.

        Args:
            key (str): The key of the question, for example "employees".

        Returns:
            LocalizedText: For "employees", en="How many employees do you
            have?".

        Raises:
            KeyError: If the key is not one of keys().
        """
        return _TEXTS[key][0]

    def help(self, key: str) -> LocalizedText:
        """The help line shown under the question.

        Args:
            key (str): The key of the question, for example "employees".

        Returns:
            LocalizedText: For "employees", en="Include full-time and
            part-time staff.".

        Raises:
            KeyError: If the key is not one of keys().
        """
        return _TEXTS[key][1]

    def why(self, key: str) -> LocalizedText:
        """Why the site asks the question, shown under "Why we ask".

        Args:
            key (str): The key of the question, for example "province".

        Returns:
            LocalizedText: For "province", en="Many programs are limited to
            one province or territory. ...".

        Raises:
            KeyError: If the key is not one of keys().
        """
        return _TEXTS[key][2]

    def options(self, key: str) -> tuple[tuple[StrEnum, LocalizedText], ...]:
        """The options of a question, each a code and its words, in order.

        Args:
            key (str): The key of the question, for example "employees".

        Returns:
            tuple[tuple[StrEnum, LocalizedText], ...]: For "employees",
            (EmployeeBand.MICRO, LocalizedText(en="1 to 9", fr="1 à 9")) first
            and four options in all.

        Raises:
            KeyError: If the key is not one of keys().
        """
        return _OPTIONS[key]

    def not_sure(self) -> LocalizedText:
        """The words of the answer "I'm not sure", offered in every question.

        Returns:
            LocalizedText: en="I'm not sure", fr="Je ne suis pas sûr(e)".
        """
        return _NOT_SURE
