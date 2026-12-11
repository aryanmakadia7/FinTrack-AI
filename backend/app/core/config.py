
from typing import List
from urllib.parse import quote_plus

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    PROJECT_NAME: str = "FinTrack AI"

    API_V1_STR: str = "/api/v1"

    SECRET_KEY: str = Field(min_length=32)

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24

    # Regional defaults
    DEFAULT_CURRENCY: str = "INR"

    TIMEZONE: str = "Asia/Kolkata"

    # CORS configuration
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ]

    # PostgreSQL configuration
    POSTGRES_SERVER: str = "localhost"

    POSTGRES_USER: str = "postgres"

    POSTGRES_PASSWORD: str

    POSTGRES_DB: str = "fintrack_ai"

    POSTGRES_PORT: int = 5432

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:

        password = quote_plus(self.POSTGRES_PASSWORD)

        return (
            f"postgresql+psycopg2://"
            f"{self.POSTGRES_USER}:{password}"
            f"@{self.POSTGRES_SERVER}:"
            f"{self.POSTGRES_PORT}/"
            f"{self.POSTGRES_DB}"
        )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()
