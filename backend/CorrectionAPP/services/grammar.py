"""Grammar correction using the Groq chat API and ERRANT edit annotation.

The Groq client and the ERRANT annotator are both built lazily on first use.
Building them at import time would freeze the configuration at process start
(making ``GROQ_API_KEY`` and ``GROQ_MODEL`` effectively unchangeable) and would
pull spaCy into every ``manage.py`` invocation, including ``check`` and
``migrate``.
"""

import json
import logging
import threading

import groq
from django.conf import settings

from .exceptions import (
    GrammarResponseInvalid,
    GrammarServiceNotConfigured,
    GrammarServiceUnavailable,
)

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = (
    "You are a grammar correcting assistant. Correct the grammar of the user's "
    'text and return a JSON object of the form {"generated_text": "corrected '
    'sentence"}. Preserve the original meaning and do not add commentary.'
)


class GrammarCorrectionService:
    """Correct sentences with an LLM and annotate the edits with ERRANT."""

    def __init__(self):
        self._annotator = None
        self._annotator_lock = threading.Lock()

    # -- lazily built collaborators ----------------------------------------

    def _build_client(self):
        """Create a Groq client from the current settings.

        Read per call rather than cached so that runtime settings changes (and
        test overrides) actually take effect.
        """
        api_key = settings.GROQ_API_KEY
        if not api_key:
            raise GrammarServiceNotConfigured(
                "GROQ_API_KEY is not configured; grammar correction is unavailable."
            )
        return groq.Groq(api_key=api_key, timeout=settings.GROQ_TIMEOUT_SECONDS)

    @property
    def annotator(self):
        """Return the ERRANT annotator, loading it once on first use."""
        if self._annotator is None:
            with self._annotator_lock:
                if self._annotator is None:
                    # Imported here: spaCy model loading is slow and is only
                    # needed when an annotation is actually requested.
                    import errant  # pylint: disable=import-outside-toplevel

                    try:
                        self._annotator = errant.load("en")
                    except OSError as exc:
                        raise GrammarServiceNotConfigured(
                            "The spaCy English model is not installed. Run: "
                            "python -m spacy download en_core_web_sm"
                        ) from exc
        return self._annotator

    # -- public API ---------------------------------------------------------

    def correct_sentence(self, text):
        """Return the corrected form of a single sentence.

        Raises:
            GrammarServiceNotConfigured: no API key is configured.
            GrammarServiceUnavailable: the upstream API could not be reached.
            GrammarResponseInvalid: the model returned unusable output.
        """
        client = self._build_client()
        try:
            completion = client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": text},
                ],
                temperature=0,
                max_completion_tokens=1024,
                top_p=1,
                stream=False,
                response_format={"type": "json_object"},
            )
        except groq.AuthenticationError as exc:
            raise GrammarServiceNotConfigured(
                "The configured GROQ_API_KEY was rejected by the Groq API."
            ) from exc
        except (groq.APIConnectionError, groq.APITimeoutError) as exc:
            raise GrammarServiceUnavailable(
                "Could not reach the Groq API."
            ) from exc
        except groq.RateLimitError as exc:
            raise GrammarServiceUnavailable(
                "The Groq API rate limit was exceeded; retry shortly."
            ) from exc
        except groq.APIStatusError as exc:
            raise GrammarServiceUnavailable(
                f"The Groq API returned an error (HTTP {exc.status_code})."
            ) from exc

        raw = completion.choices[0].message.content
        try:
            payload = json.loads(raw)
        except (json.JSONDecodeError, TypeError) as exc:
            # Do not fall back to returning the input as if it were corrected:
            # that turns a failure into a confident wrong answer.
            raise GrammarResponseInvalid(
                "The language model did not return valid JSON."
            ) from exc

        corrected = payload.get("generated_text") if isinstance(payload, dict) else None
        if not isinstance(corrected, str):
            raise GrammarResponseInvalid(
                "The language model response did not contain a 'generated_text' string."
            )
        return corrected

    def annotate(self, original, corrected):
        """Return ERRANT edit annotations between the original and corrected text."""
        annotator = self.annotator
        edits = annotator.annotate(
            annotator.parse(original), annotator.parse(corrected)
        )
        return [
            {
                "o_start": edit.o_start,
                "o_end": edit.o_end,
                "o_str": edit.o_str,
                "c_start": edit.c_start,
                "c_end": edit.c_end,
                "c_str": edit.c_str,
                "e_type": edit.type,
            }
            for edit in edits
        ]

    def correct_text(self, text):
        """Split text into sentences, correct each, and annotate the edits."""
        results = []
        for sentence in split_sentences(text):
            corrected = self.correct_sentence(sentence)
            results.append(
                {
                    "Input": sentence,
                    "Correct": corrected,
                    "Errant": self.annotate(sentence, corrected),
                }
            )
        return results


def split_sentences(text):
    """Split input into sentences, falling back to the whole text as one unit."""
    # Imported here so that NLTK data lookup failures surface at call time with
    # an actionable message rather than at Django startup.
    import nltk  # pylint: disable=import-outside-toplevel

    try:
        return nltk.sent_tokenize(text)
    except LookupError as exc:
        raise GrammarServiceNotConfigured(
            "NLTK sentence tokenizer data is missing. Run: "
            "python -m nltk.downloader punkt punkt_tab"
        ) from exc


_service = None
_service_lock = threading.Lock()


def get_service():
    """Return the process-wide service instance, creating it on first use."""
    global _service  # pylint: disable=global-statement
    if _service is None:
        with _service_lock:
            if _service is None:
                _service = GrammarCorrectionService()
    return _service


def correct_text(text):
    """Module-level convenience wrapper around the shared service instance."""
    return get_service().correct_text(text)
