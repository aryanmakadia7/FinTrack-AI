
import logging

from fastapi import Request
from fastapi.responses import JSONResponse

from fastapi.exceptions import RequestValidationError

from starlette.exceptions import HTTPException as StarletteHTTPException

from sqlalchemy.exc import SQLAlchemyError


logger = logging.getLogger("fintrack.exceptions")


async def http_exception_handler(
    request: Request,
    exc: StarletteHTTPException
):
    """
    Handle HTTP errors such as 400, 401, 403 and 404.
    """

    logger.warning(
        "HTTP error | Method: %s | Path: %s | Status: %s",
        request.method,
        request.url.path,
        exc.status_code
    )

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": str(exc.detail)
        },
        headers=exc.headers
    )


async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):
    """
    Handle invalid request data.
    """

    errors = []

    for error in exc.errors():

        errors.append({
            "field": ".".join(
                str(part) for part in error.get("loc", [])
            ),
            "message": error.get("msg", "Invalid input."),
            "type": error.get("type", "validation_error")
        })

    logger.warning(
        "Validation error | Method: %s | Path: %s | Error count: %s",
        request.method,
        request.url.path,
        len(errors)
    )

    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "error": "Request validation failed.",
            "details": errors
        }
    )


async def database_exception_handler(
    request: Request,
    exc: SQLAlchemyError
):
    """
    Handle database-related errors without exposing
    internal database information.
    """

    logger.error(
        "Database error | Method: %s | Path: %s",
        request.method,
        request.url.path,
        exc_info=(type(exc), exc, exc.__traceback__)
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "A database error occurred. Please try again later."
        }
    )


async def general_exception_handler(
    request: Request,
    exc: Exception
):
    """
    Handle unexpected application errors.
    """

    logger.error(
        "Unexpected server error | Method: %s | Path: %s",
        request.method,
        request.url.path,
        exc_info=(type(exc), exc, exc.__traceback__)
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "An unexpected server error occurred."
        }
    )
