"""Run with:  python -m data_import   (from the backend folder)."""
from pathlib import Path

from data_import.benefits_finder import run

if __name__ == "__main__":
    run(Path(__file__).resolve().parents[2])
