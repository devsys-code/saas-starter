import logging

from django.db import IntegrityError
from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import APIException
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)

_CODES = {
    400: "bad_request",
    401: "unauthorized",
    403: "forbidden",
    404: "not_found",
    409: "conflict",
    429: "throttled",
    500: "internal_error",
}


class Conflict(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "A record with that unique value already exists"
    default_code = "conflict"


def _flatten(data) -> str | list[str]:
    if data is None:
        return "Error"
    if isinstance(data, str):
        return data
    if isinstance(data, list):
        messages: list[str] = []
        for item in data:
            flat = _flatten(item)
            if isinstance(flat, list):
                messages.extend(flat)
            else:
                messages.append(flat)
        return messages or ["Error"]
    if isinstance(data, dict):
        if "detail" in data and len(data) == 1:
            return _flatten(data["detail"])
        messages = []
        for key, value in data.items():
            flat = _flatten(value)
            items = flat if isinstance(flat, list) else [flat]
            for item in items:
                messages.append(item if key in ("detail", "non_field_errors") else f"{key}: {item}")
        return messages or ["Error"]
    return str(data)


def api_exception_handler(exc, context):
    request = context.get("request")
    path = getattr(request, "path", "")
    if isinstance(exc, IntegrityError):
        logger.info("integrity error on %s", path)
        response_status = status.HTTP_409_CONFLICT
        message: str | list[str] = "A record with that unique value already exists"
    else:
        response = exception_handler(exc, context)
        if response is None:
            logger.exception("unhandled error on %s", path)
            response_status = status.HTTP_500_INTERNAL_SERVER_ERROR
            message = "Internal server error"
        else:
            response_status = response.status_code
            message = _flatten(response.data)
            if response_status >= 500:
                logger.error("http %s on %s", response_status, path)
    body = {
        "statusCode": response_status,
        "message": message,
        "errorCode": _CODES.get(response_status, "error"),
        "path": path,
        "timestamp": timezone.now().isoformat().replace("+00:00", "Z"),
    }
    return Response(body, status=response_status)
