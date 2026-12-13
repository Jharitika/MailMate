from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolve MailMate/.env (two levels up from backend/app/config.py)
ROOT_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"

class Settings(BaseSettings):
    GROQ_API_KEY: str
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    ZOHO_EMAIL: str
    ZOHO_APP_PASSWORD: str
    ZOHO_SMTP_HOST: str = "smtp.zoho.in"
    ZOHO_SMTP_PORT: int = 465
    ZOHO_IMAP_HOST: str = "imap.zoho.in"
    ZOHO_IMAP_PORT: int = 993

    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_USER: str = "root"
    DB_PASSWORD: str = ""
    DB_NAME: str = "mailmate_db"

    TIMEZONE: str = "Asia/Kolkata"
    MAX_ATTACHMENT_MB: int = 10

    model_config = SettingsConfigDict(
        env_file=str(ROOT_ENV_PATH),
        env_file_encoding="utf-8",
        extra="ignore",
    )

settings = Settings()