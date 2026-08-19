"""Tests for the fail-loud configuration contract in settings.py.

These guard the rule that production must never silently fall back to a
development secret.
"""

# Test method names describe the behaviour under test; per-method
# docstrings would only restate them.
# pylint: disable=missing-function-docstring

import importlib
import sys
from unittest import mock

from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase

MODULE = "GrammerCorrection.settings"

PROD_ENV = {
    "DJANGO_DEBUG": "0",
    "DJANGO_SECRET_KEY": "a-real-secret",
    "DJANGO_ALLOWED_HOSTS": "example.com",
    "DJANGO_CORS_ALLOWED_ORIGINS": "https://app.example.com",
    "GROQ_API_KEY": "a-real-key",
}


def reload_settings(env):
    """Re-import the settings module under a replaced environment."""
    saved = sys.modules.pop(MODULE, None)
    try:
        with mock.patch.dict("os.environ", env, clear=True), mock.patch(
            "dotenv.load_dotenv", return_value=False
        ):
            return importlib.import_module(MODULE)
    finally:
        sys.modules.pop(MODULE, None)
        if saved is not None:
            sys.modules[MODULE] = saved


class ProductionFailsLoudlyTests(SimpleTestCase):
    """Missing production secrets must raise, not fall back."""

    def test_valid_production_env_loads(self):
        settings_module = reload_settings(PROD_ENV)
        self.assertFalse(settings_module.DEBUG)
        self.assertEqual(settings_module.SECRET_KEY, "a-real-secret")
        self.assertEqual(settings_module.ALLOWED_HOSTS, ["example.com"])

    def test_missing_secret_key_raises(self):
        env = {k: v for k, v in PROD_ENV.items() if k != "DJANGO_SECRET_KEY"}
        with self.assertRaises(ImproperlyConfigured):
            reload_settings(env)

    def test_missing_allowed_hosts_raises(self):
        env = {k: v for k, v in PROD_ENV.items() if k != "DJANGO_ALLOWED_HOSTS"}
        with self.assertRaises(ImproperlyConfigured):
            reload_settings(env)

    def test_missing_cors_origins_raises(self):
        env = {k: v for k, v in PROD_ENV.items() if k != "DJANGO_CORS_ALLOWED_ORIGINS"}
        with self.assertRaises(ImproperlyConfigured):
            reload_settings(env)

    def test_missing_groq_key_raises(self):
        env = {k: v for k, v in PROD_ENV.items() if k != "GROQ_API_KEY"}
        with self.assertRaises(ImproperlyConfigured):
            reload_settings(env)

    def test_non_sqlite_engine_without_credentials_raises(self):
        env = dict(PROD_ENV, DB_ENGINE="django.db.backends.postgresql")
        with self.assertRaises(ImproperlyConfigured):
            reload_settings(env)


class DevelopmentDefaultsTests(SimpleTestCase):
    """Debug mode may fall back, and must never inherit production hardening."""

    def test_debug_mode_supplies_a_dev_secret_key(self):
        settings_module = reload_settings({"DJANGO_DEBUG": "1"})
        self.assertTrue(settings_module.DEBUG)
        self.assertTrue(settings_module.SECRET_KEY.startswith("django-insecure-"))
        self.assertIn("localhost", settings_module.ALLOWED_HOSTS)

    def test_debug_defaults_to_off_when_unset(self):
        env = {k: v for k, v in PROD_ENV.items() if k != "DJANGO_DEBUG"}
        self.assertFalse(reload_settings(env).DEBUG)

    def test_no_wildcard_allowed_hosts_in_debug(self):
        self.assertNotIn("*", reload_settings({"DJANGO_DEBUG": "1"}).ALLOWED_HOSTS)

    def test_default_database_is_sqlite(self):
        settings_module = reload_settings({"DJANGO_DEBUG": "1"})
        self.assertTrue(
            settings_module.DATABASES["default"]["ENGINE"].endswith("sqlite3")
        )

    def test_production_sets_secure_cookies(self):
        settings_module = reload_settings(PROD_ENV)
        self.assertTrue(settings_module.SESSION_COOKIE_SECURE)
        self.assertTrue(settings_module.CSRF_COOKIE_SECURE)
