from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """
    Application configuration settings
    """
    # API Settings
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "AMR Robot Management System"
    VERSION: str = "1.0.0"
    
    # CORS Settings
    BACKEND_CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:8000"]
    
    # JWT Settings (Mock auth)
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Database
    DATABASE_URL: str = "sqlite:///./rms.db"
    
    # Simulator Settings
    TELEMETRY_UPDATE_INTERVAL: int = 3  # seconds
    ROBOT_MOVEMENT_SPEED: float = 1.0  # m/s
    BATTERY_DRAIN_RATE: float = 0.1  # % per minute
    
    class Config:
        case_sensitive = True


settings = Settings()
