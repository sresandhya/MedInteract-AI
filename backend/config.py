from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # ==================== DATABASE ====================
    # Option 1: SQLite (default, no setup needed)
    DATABASE_URL: str = "sqlite:///./crm_hcp.db"
    # Option 2: Local PostgreSQL — uncomment below and comment SQLite above
    # DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/crm_hcp"

    # ==================== LLM PROVIDER ====================
    # Set to "cerebras" or "groq"
    LLM_PROVIDER: str = "groq"

    # Cerebras config
    CEREBRAS_API_KEY: str = ""
    CEREBRAS_MODEL: str = "llama3.1-8b"
    CEREBRAS_BASE_URL: str = "https://api.cerebras.ai/v1"

    # Groq config
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_BASE_URL: str = "https://api.groq.com/openai/v1"

    # ==================== FRONTEND ====================
    FRONTEND_URL: str = "http://localhost:3000"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
