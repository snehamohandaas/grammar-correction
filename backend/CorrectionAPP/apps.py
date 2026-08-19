"""App configuration for CorrectionAPP."""

from django.apps import AppConfig


class CorrectionappConfig(AppConfig):
    """Django app config. The label is fixed by the historical package name."""

    default_auto_field = "django.db.models.BigAutoField"
    name = "CorrectionAPP"
