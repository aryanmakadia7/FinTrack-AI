
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.core.config import settings


# Main API router imported by backend/main.py
api_router = APIRouter()


@api_router.get("/health", tags=["Health"])
def health_check(db: Session = Depends(get_db)):
    """
    Check backend and database availability.
    """

    try:
        db.execute(text("SELECT 1"))

        return {
            "success": True,
            "status": "healthy",
            "service": settings.PROJECT_NAME,
            "database": "connected",
            "currency": settings.DEFAULT_CURRENCY,
            "timezone": settings.TIMEZONE
        }

    except Exception:
        db.rollback()

        return JSONResponse(
            status_code=503,
            content={
                "success": False,
                "status": "unhealthy",
                "service": settings.PROJECT_NAME,
                "database": "disconnected",
                "currency": settings.DEFAULT_CURRENCY,
                "timezone": settings.TIMEZONE
            }
        )
