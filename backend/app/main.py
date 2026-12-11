
import time
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from sqlalchemy.exc import SQLAlchemyError

from backend.app.core.config import settings
from backend.app.core.logging_config import setup_logging

from backend.app.api.v1.api_router import api_router

from backend.app.api.auth import router as auth_router
from backend.app.api.categories import router as categories_router
from backend.app.api.transactions import router as transactions_router
from backend.app.api.budgets import router as budgets_router
from backend.app.api.dashboard import router as dashboard_router
from backend.app.api.savings_goals import router as savings_goals_router
from backend.app.api.recurring import router as recurring_router
from backend.app.api.subscriptions import router as subscriptions_router
from backend.app.api.reports import router as reports_router
from backend.app.api.analytics import router as analytics_router
from backend.app.api.ml_features import router as ml_router
from backend.app.api.profile import router as profile_router
from backend.app.api.notifications import router as notifications_router
from backend.app.api.insights import router as insights_router
from backend.app.api.transaction_files import router as transaction_files_router

from backend.app.services.scheduler_service import (
    start_scheduler,
    stop_scheduler
)

from backend.app.exceptions.handlers import (
    http_exception_handler,
    validation_exception_handler,
    database_exception_handler,
    general_exception_handler,
)
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

from backend.app.core.rate_limiter import limiter
from backend.app.api.assistant import router as assistant_router

# ----------------------------------------
# LOGGING CONFIGURATION
# ----------------------------------------

setup_logging()

logger = logging.getLogger("fintrack")

logger.info("FinTrack AI logging initialized")


# ----------------------------------------
# FASTAPI APPLICATION
# ----------------------------------------

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI-powered personal finance management platform",
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ----------------------------------------
# RATE LIMITING CONFIGURATION
# ----------------------------------------

app.state.limiter = limiter

app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)

# ----------------------------------------
# API REQUEST LOGGING MIDDLEWARE
# ----------------------------------------

@app.middleware("http")
async def log_api_requests(request, call_next):
    start_time = time.perf_counter()

    method = request.method
    path = request.url.path

    try:
        response = await call_next(request)

        duration = time.perf_counter() - start_time

        logger.info(
            "API Request | Method: %s | Path: %s | "
            "Status: %s | Duration: %.4f seconds",
            method,
            path,
            response.status_code,
            duration,
        )

        return response

    except Exception:
        duration = time.perf_counter() - start_time

        logger.exception(
            "API Request Failed | Method: %s | Path: %s | "
            "Duration: %.4f seconds",
            method,
            path,
            duration,
        )

        raise


# ----------------------------------------
# SECURITY HEADERS MIDDLEWARE
# ----------------------------------------

@app.middleware("http")
async def security_headers_middleware(request, call_next):
    response = await call_next(request)

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = (
        "camera=(), microphone=(), geolocation=()"
    )

    return response

# ----------------------------------------
# EXCEPTION HANDLERS
# ----------------------------------------

app.add_exception_handler(
    RequestValidationError,
    validation_exception_handler
)

app.add_exception_handler(
    StarletteHTTPException,
    http_exception_handler
)

app.add_exception_handler(
    SQLAlchemyError,
    database_exception_handler
)

app.add_exception_handler(
    Exception,
    general_exception_handler
)


# ----------------------------------------
# CORS CONFIGURATION
# ----------------------------------------

if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


# ----------------------------------------
# REGISTER API ROUTERS
# ----------------------------------------

app.include_router(
    api_router,
    prefix=settings.API_V1_STR
)

app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(categories_router, prefix=settings.API_V1_STR)
app.include_router(transactions_router, prefix=settings.API_V1_STR)
app.include_router(budgets_router, prefix=settings.API_V1_STR)
app.include_router(dashboard_router, prefix=settings.API_V1_STR)
app.include_router(savings_goals_router, prefix=settings.API_V1_STR)
app.include_router(recurring_router, prefix=settings.API_V1_STR)
app.include_router(subscriptions_router, prefix=settings.API_V1_STR)
app.include_router(reports_router, prefix=settings.API_V1_STR)
app.include_router(analytics_router, prefix=settings.API_V1_STR)
app.include_router(ml_router, prefix=settings.API_V1_STR)
app.include_router(profile_router, prefix=settings.API_V1_STR)
app.include_router(notifications_router, prefix=settings.API_V1_STR)
app.include_router(insights_router, prefix=settings.API_V1_STR)
app.include_router(transaction_files_router, prefix=settings.API_V1_STR)
app.include_router(
    assistant_router,
    prefix=settings.API_V1_STR,
)

# ----------------------------------------
# STARTUP AND SHUTDOWN EVENTS
# ----------------------------------------

@app.on_event("startup")
def startup_event():
    logger.info("FinTrack AI backend started successfully")
    start_scheduler()


@app.on_event("shutdown")
def shutdown_event():
    logger.info("FinTrack AI backend is shutting down")
    stop_scheduler()


# ----------------------------------------
# ROOT ENDPOINT
# ----------------------------------------

@app.get("/")
def root():
    return {
        "message": f"Welcome to {settings.PROJECT_NAME} API Engine",
        "documentation": "/docs",
        "health": f"{settings.API_V1_STR}/health",
        "currency": settings.DEFAULT_CURRENCY,
        "timezone": settings.TIMEZONE
    }
