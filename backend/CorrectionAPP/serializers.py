"""Request validation for the grammar correction API."""

from django.conf import settings
from rest_framework import serializers


class GrammarCorrectionSerializer(serializers.Serializer):
    """Validate a grammar correction request body."""

    text = serializers.CharField(
        trim_whitespace=True,
        allow_blank=False,
        error_messages={"blank": "Provide some text to correct."},
    )

    def validate_text(self, value):
        """Enforce the length limit.

        Checked here rather than via ``max_length`` on the field so the limit is
        read from settings on every request; a field argument would freeze the
        value at import time and make GRAMMAR_MAX_INPUT_CHARS unconfigurable.
        """
        limit = settings.GRAMMAR_MAX_INPUT_CHARS
        if len(value) > limit:
            raise serializers.ValidationError(
                f"Text must be {limit} characters or fewer."
            )
        return value

    def create(self, validated_data):  # pragma: no cover - not a model serializer
        raise NotImplementedError("GrammarCorrectionSerializer is read-only.")

    def update(self, instance, validated_data):  # pragma: no cover
        raise NotImplementedError("GrammarCorrectionSerializer is read-only.")
