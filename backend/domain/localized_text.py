"""A text in the two languages of the site.

Program, Provider and Region keep their titles, names and descriptions as
LocalizedText, instead of pairs of attributes such as title_en and title_fr.
The rule for choosing a language then lives in one place.

See Lesson 4, section 3 (docs/Practical Guides/Aula-04-Design-de-objetos.pdf).
"""

from __future__ import annotations

from dataclasses import dataclass

from domain.vocabulary import Language


@dataclass(frozen=True)
class LocalizedText:
    """A text in English and French.

    It is a value object: two texts with the same words are equal, and a text
    never changes after it is created.

    Attributes:
        en (str): The English text. Never empty.
        fr (str): The French text. When the source has no French text, it
            holds the English text, so a page never shows a blank space.
    """

    en: str
    fr: str = ""

    def __post_init__(self) -> None:
        """Check the English text and fill a missing French text.

        Runs right after the object is created.

        Raises:
            ValueError: If the English text is empty or only spaces.
        """
        if not self.en or not self.en.strip():
            raise ValueError("A LocalizedText needs an English text.")
        if not self.fr or not self.fr.strip():
            # The object is frozen, so the usual "self.fr = ..." is refused;
            # this is the standard way to set a field while it is created.
            object.__setattr__(self, "fr", self.en)

    def in_language(self, language: Language) -> str:
        """The text in the language asked for.

        Args:
            language (Language): The language of the page.

        Returns:
            str: For example "Export support" for Language.EN and
            "Soutien à l'exportation" for Language.FR.
        """
        return self.fr if language is Language.FR else self.en
