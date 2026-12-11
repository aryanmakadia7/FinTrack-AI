
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from backend.app.core.database import engine


def check_database_connection():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "connected": True,
            "message": "Database connection successful"
        }

    except SQLAlchemyError:
        return {
            "connected": False,
            "message": "Database connection failed"
        }
