import os
from typing import List, Union
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AgriVanta Smart Agriculture"
    APP_NAME: str = "AgriVanta"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "0.0.0.0"
    API_PREFIX: str = "/api/v1"

    # Security & JWT
    SECRET_KEY: str = "agrivanta_super_secret_jwt_key_2026_change_in_production_89437298"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Database: PostgreSQL by default, with SQLite fallback
    DATABASE_URL: str = "sqlite:///./agrivanta.db"

    # CORS
    CORS_ORIGINS: str = "*"

    # External APIs
    OPENWEATHER_API_KEY: str = ""
    DEFAULT_LATITUDE: float = 12.9716
    DEFAULT_LONGITUDE: float = 77.5946
    DEFAULT_LOCATION_NAME: str = "Bengaluru"

    # AI Provider
    AI_PROVIDER: str = "openai"
    OPENAI_API_KEY: str = ""
    AI_API_KEY: str = ""
    AI_MODEL: str = "gpt-4o-mini"
    AI_TEMPERATURE: float = 0.5

    # Optional Plant Disease API
    PLANT_DISEASE_API_KEY: str = ""
    PLANT_DISEASE_API_URL: str = ""
    PLANT_DISEASE_MODEL_URL: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True
        extra = "ignore"

settings = Settings()
