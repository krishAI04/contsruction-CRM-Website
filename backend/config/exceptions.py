import logging

from rest_framework.views import exception_handler

logger = logging.getLogger("buildflow.api")


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    request = context.get("request")
    view = context.get("view")
    log_context = {
        "path": getattr(request, "path", ""),
        "method": getattr(request, "method", ""),
        "view": view.__class__.__name__ if view else "",
    }

    if response is None:
        logger.exception("Unhandled API exception", extra=log_context)
        return response

    if response.status_code >= 500:
        logger.error("API server error", extra={**log_context, "status_code": response.status_code})
    elif response.status_code >= 400:
        logger.info("API client error", extra={**log_context, "status_code": response.status_code})

    # Preserve DRF's normal response shape so existing frontend error handling keeps working.
    return response
