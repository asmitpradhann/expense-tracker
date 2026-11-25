"""Make every API error a JSON response.

DRF already turns validation / auth / 404 errors into JSON. Anything else (a bug, a database
problem) would normally become an HTML error page, which the React app can't show nicely.
"""

import logging

from django.db import IntegrityError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        if response.status_code == status.HTTP_429_TOO_MANY_REQUESTS:
            wait = getattr(exc, "wait", None)
            seconds = f" Please wait {int(wait) + 1} seconds and try again." if wait else " Please try again later."
            response.data = {"detail": "Too many attempts." + seconds}
        return response

    view = context.get("view")
    if isinstance(exc, IntegrityError):
        # e.g. two identical requests at the same moment both passing the duplicate check
        logger.warning("Integrity error in %s: %s", view.__class__.__name__, exc)
        return Response(
            {"detail": "This conflicts with data that already exists. Please refresh and try again."},
            status=status.HTTP_409_CONFLICT,
        )

    logger.exception("Unhandled error in %s", view.__class__.__name__ if view else "API", exc_info=exc)
    return Response(
        {"detail": "Something went wrong on our side. Please try again."},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
