"""Unit tests for repositories/program_repository.py (no files read)."""

import pytest

from repositories.in_memory_program_repository import InMemoryProgramRepository
from repositories.json_program_repository import JsonProgramRepository
from repositories.program_repository import ProgramRepository


def test_the_interface_cannot_be_created():
    with pytest.raises(TypeError):
        ProgramRepository()


def test_a_class_that_skips_a_method_cannot_be_created():
    class Incomplete(ProgramRepository):
        def find_all(self):
            return []

    with pytest.raises(TypeError):
        Incomplete()


def test_both_repositories_implement_the_interface():
    assert issubclass(JsonProgramRepository, ProgramRepository)
    assert issubclass(InMemoryProgramRepository, ProgramRepository)
