"""Domain exceptions for the grammar correction service.

These let the view layer map failures onto honest HTTP status codes instead of
returning a plausible-looking default when something went wrong.
"""


class GrammarCorrectionError(Exception):
    """Base class for grammar correction failures."""


class GrammarServiceNotConfigured(GrammarCorrectionError):
    """Raised when a required credential or model is missing."""


class GrammarServiceUnavailable(GrammarCorrectionError):
    """Raised when the upstream language model cannot be reached."""


class GrammarResponseInvalid(GrammarCorrectionError):
    """Raised when the upstream model returns something we cannot parse."""
