"""Service layer for CorrectionAPP.

Business logic lives here so that views stay thin and transport-agnostic.
"""

from .exceptions import (
    GrammarCorrectionError,
    GrammarServiceNotConfigured,
    GrammarServiceUnavailable,
)
from .grammar import GrammarCorrectionService, correct_text, get_service

__all__ = [
    "GrammarCorrectionError",
    "GrammarCorrectionService",
    "GrammarServiceNotConfigured",
    "GrammarServiceUnavailable",
    "correct_text",
    "get_service",
]
