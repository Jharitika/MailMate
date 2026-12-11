
import os
from dotenv import load_dotenv

# Load environment variables from the project root
PROJECT_ROOT = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..")
)

load_dotenv(os.path.join(PROJECT_ROOT, ".env"))


class Settings:

    # Zoho configuration
    ZOHO_EMAIL = os.getenv("ZOHO_EMAIL")
    ZOHO_APP_PASSWORD = os.getenv("ZOHO_APP_PASSWORD")
    ZOHO_SMTP_HOST = os.getenv("ZOHO_SMTP_HOST")
    ZOHO_SMTP_PORT = int(os.getenv("ZOHO_SMTP_PORT", 465))
    ZOHO_IMAP_HOST = os.getenv("ZOHO_IMAP_HOST")
    ZOHO_IMAP_PORT = int(os.getenv("ZOHO_IMAP_PORT", 993))

    # Groq configuration
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")

    # MySQL configuration
    DB_HOST = os.getenv("DB_HOST")
    DB_PORT = int(os.getenv("DB_PORT", 3306))
    DB_USER = os.getenv("DB_USER")
    DB_PASSWORD = os.getenv("DB_PASSWORD")
    DB_NAME = os.getenv("DB_NAME")


settings = Settings()
