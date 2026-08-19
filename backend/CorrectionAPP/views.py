"""HTTP endpoints for grammar correction.

Views stay thin: they validate input via serializers, delegate to the service
layer, and translate domain errors into HTTP status codes.
"""

import logging

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .serializers import GrammarCorrectionSerializer
from .services import (
    GrammarCorrectionError,
    GrammarServiceNotConfigured,
    GrammarServiceUnavailable,
    correct_text,
)

logger = logging.getLogger(__name__)


@api_view(["POST"])
def grammar_correction(request):
    """Correct the grammar of the submitted text and annotate each edit."""
    serializer = GrammarCorrectionSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    try:
        results = correct_text(serializer.validated_data["text"])
    except GrammarServiceNotConfigured:
        logger.exception("Grammar correction is misconfigured")
        return Response(
            {"detail": "Grammar correction is not configured on this server."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    except GrammarServiceUnavailable as exc:
        logger.warning("Upstream grammar provider unavailable: %s", exc)
        return Response(
            {"detail": "The grammar correction provider is temporarily unavailable."},
            status=status.HTTP_502_BAD_GATEWAY,
        )
    except GrammarCorrectionError as exc:
        logger.warning("Grammar correction failed: %s", exc)
        return Response(
            {"detail": "The grammar correction provider returned an invalid response."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    return Response({"results": results}, status=status.HTTP_200_OK)


@api_view(["GET"])
def health(_request):
    """Liveness probe used by container orchestrators and CI smoke tests."""
    return Response({"status": "ok"}, status=status.HTTP_200_OK)
