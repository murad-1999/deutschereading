from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    db_host: str = "db"
    db_port: str = "5432"
    postgres_db: str = "deutschereading"
    postgres_user: str = "postgres"
    postgres_password: str = "postgres"
    cors_origins: str = "http://localhost:5173"  # Comma-separated list of origins

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
