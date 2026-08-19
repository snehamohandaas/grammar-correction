"""End-to-end tests for the HTTP API, with the language model stubbed out."""

# Test method names describe the behaviour under test; per-method
# docstrings would only restate them.
# pylint: disable=missing-function-docstring

from unittest import mock

from django.test import SimpleTestCase, override_settings
from django.urls import reverse

from CorrectionAPP.services.exceptions import (
    GrammarResponseInvalid,
    GrammarServiceNotConfigured,
    GrammarServiceUnavailable,
)

CORRECT_TEXT = "CorrectionAPP.views.correct_text"


@override_settings(
    GROQ_API_KEY="test-key",
    REST_FRAMEWORK={"DEFAULT_THROTTLE_CLASSES": [], "DEFAULT_THROTTLE_RATES": {}},
)
class GrammarCorrectionEndpointTests(SimpleTestCase):
    """POST /grammar_check/grammar_correction/"""

    def setUp(self):
        self.url = reverse("grammar-correction")

    def test_successful_correction_returns_200_with_results(self):
        payload = [{"Input": "She go.", "Correct": "She goes.", "Errant": []}]
        with mock.patch(CORRECT_TEXT, return_value=payload) as corrector:
            response = self.client.post(
                self.url, {"text": "She go."}, content_type="application/json"
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"results": payload})
        corrector.assert_called_once_with("She go.")

    def test_missing_text_field_returns_400(self):
        response = self.client.post(self.url, {}, content_type="application/json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("text", response.json())

    def test_blank_text_returns_400(self):
        response = self.client.post(
            self.url, {"text": "   "}, content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)

    @override_settings(GRAMMAR_MAX_INPUT_CHARS=10)
    def test_overlong_text_returns_400(self):
        response = self.client.post(
            self.url, {"text": "x" * 50}, content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)

    def test_get_is_not_allowed(self):
        self.assertEqual(self.client.get(self.url).status_code, 405)

    def test_unconfigured_service_returns_503(self):
        with mock.patch(CORRECT_TEXT, side_effect=GrammarServiceNotConfigured("no key")):
            response = self.client.post(
                self.url, {"text": "She go."}, content_type="application/json"
            )
        self.assertEqual(response.status_code, 503)
        self.assertIn("detail", response.json())

    def test_upstream_outage_returns_502(self):
        with mock.patch(CORRECT_TEXT, side_effect=GrammarServiceUnavailable("down")):
            response = self.client.post(
                self.url, {"text": "She go."}, content_type="application/json"
            )
        self.assertEqual(response.status_code, 502)

    def test_invalid_model_response_returns_502_not_the_original_text(self):
        """A bad upstream response must surface as an error, not a fake success."""
        with mock.patch(CORRECT_TEXT, side_effect=GrammarResponseInvalid("bad json")):
            response = self.client.post(
                self.url, {"text": "She go."}, content_type="application/json"
            )
        self.assertEqual(response.status_code, 502)
        self.assertNotIn("results", response.json())


@override_settings(GROQ_API_KEY="test-key")
class HealthEndpointTests(SimpleTestCase):
    """GET /grammar_check/health/"""

    def test_health_returns_ok(self):
        response = self.client.get(reverse("health"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})


@override_settings(GROQ_API_KEY="test-key")
class RemovedEndpointTests(SimpleTestCase):
    """The Connect Us lead-capture endpoint was removed; it must stay gone."""

    def test_submit_form_endpoint_is_absent(self):
        response = self.client.post("/grammar_check/submit_form/", {})
        self.assertEqual(response.status_code, 404)
