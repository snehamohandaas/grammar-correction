"""Unit tests for the grammar correction service layer."""

# Test method names describe the behaviour under test; per-method
# docstrings would only restate them.
# pylint: disable=missing-function-docstring

import json
from unittest import mock

import groq
from django.test import SimpleTestCase, override_settings

from CorrectionAPP.services import GrammarCorrectionService
from CorrectionAPP.services.exceptions import (
    GrammarResponseInvalid,
    GrammarServiceNotConfigured,
    GrammarServiceUnavailable,
)


def _completion(content):
    """Build a stub mimicking the shape of a Groq chat completion."""
    message = mock.Mock()
    message.content = content
    choice = mock.Mock()
    choice.message = message
    completion = mock.Mock()
    completion.choices = [choice]
    return completion


def _api_status_error(status_code):
    """Build a groq.APIStatusError without going through the network."""
    response = mock.Mock()
    response.status_code = status_code
    response.headers = {}
    return groq.APIStatusError("boom", response=response, body=None)


@override_settings(GROQ_API_KEY="test-key", GROQ_MODEL="test-model")
class CorrectSentenceTests(SimpleTestCase):
    """Behaviour of GrammarCorrectionService.correct_sentence."""

    def setUp(self):
        self.service = GrammarCorrectionService()

    def _patch_client(self, **kwargs):
        client = mock.Mock()
        client.chat.completions.create = mock.Mock(**kwargs)
        return mock.patch.object(self.service, "_build_client", return_value=client)

    def test_returns_corrected_text_from_model_response(self):
        payload = json.dumps({"generated_text": "She goes to school."})
        with self._patch_client(return_value=_completion(payload)):
            result = self.service.correct_sentence("She go to school.")
        self.assertEqual(result, "She goes to school.")

    def test_uses_configured_model_name(self):
        payload = json.dumps({"generated_text": "ok"})
        client = mock.Mock()
        client.chat.completions.create = mock.Mock(return_value=_completion(payload))
        with mock.patch.object(self.service, "_build_client", return_value=client):
            self.service.correct_sentence("ok")
        self.assertEqual(
            client.chat.completions.create.call_args.kwargs["model"], "test-model"
        )

    def test_invalid_json_raises_instead_of_echoing_the_input(self):
        """A parse failure must not be reported as a successful correction."""
        with self._patch_client(return_value=_completion("not json at all")):
            with self.assertRaises(GrammarResponseInvalid):
                self.service.correct_sentence("She go to school.")

    def test_missing_generated_text_key_raises(self):
        payload = json.dumps({"unexpected": "shape"})
        with self._patch_client(return_value=_completion(payload)):
            with self.assertRaises(GrammarResponseInvalid):
                self.service.correct_sentence("She go to school.")

    def test_connection_error_maps_to_unavailable(self):
        error = groq.APIConnectionError(request=mock.Mock())
        with self._patch_client(side_effect=error):
            with self.assertRaises(GrammarServiceUnavailable):
                self.service.correct_sentence("She go to school.")

    def test_api_status_error_maps_to_unavailable(self):
        with self._patch_client(side_effect=_api_status_error(500)):
            with self.assertRaises(GrammarServiceUnavailable):
                self.service.correct_sentence("She go to school.")

    @override_settings(GROQ_API_KEY="")
    def test_missing_api_key_raises_not_configured(self):
        with self.assertRaises(GrammarServiceNotConfigured):
            self.service.correct_sentence("She go to school.")


@override_settings(GROQ_API_KEY="test-key")
class AnnotateTests(SimpleTestCase):
    """Behaviour of GrammarCorrectionService.annotate."""

    def test_annotate_maps_errant_edits_to_dicts(self):
        edit = mock.Mock(
            o_start=1, o_end=2, o_str="go", c_start=1, c_end=2, c_str="goes"
        )
        edit.type = "R:VERB:SVA"
        annotator = mock.Mock()
        annotator.parse = mock.Mock(side_effect=lambda text: text)
        annotator.annotate = mock.Mock(return_value=[edit])

        service = GrammarCorrectionService()
        with mock.patch.object(
            type(service), "annotator", mock.PropertyMock(return_value=annotator)
        ):
            result = service.annotate("She go.", "She goes.")

        self.assertEqual(
            result,
            [
                {
                    "o_start": 1,
                    "o_end": 2,
                    "o_str": "go",
                    "c_start": 1,
                    "c_end": 2,
                    "c_str": "goes",
                    "e_type": "R:VERB:SVA",
                }
            ],
        )


@override_settings(GROQ_API_KEY="test-key")
class CorrectTextTests(SimpleTestCase):
    """Behaviour of GrammarCorrectionService.correct_text."""

    def test_each_sentence_is_corrected_and_annotated(self):
        service = GrammarCorrectionService()
        with mock.patch(
            "CorrectionAPP.services.grammar.split_sentences",
            return_value=["A b.", "C d."],
        ), mock.patch.object(
            service, "correct_sentence", side_effect=["A B.", "C D."]
        ), mock.patch.object(
            service, "annotate", return_value=[]
        ):
            results = service.correct_text("A b. C d.")

        self.assertEqual(
            results,
            [
                {"Input": "A b.", "Correct": "A B.", "Errant": []},
                {"Input": "C d.", "Correct": "C D.", "Errant": []},
            ],
        )
