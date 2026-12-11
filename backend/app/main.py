
from fastapi import FastAPI

# Create FastAPI application
app = FastAPI(
    title="MailMate API",
    description="AI-powered Zoho Email Assistant",
    version="1.0.0"
)


# Root API
@app.get("/")
def home():
    return {
        "message": "Welcome to MailMate API",
        "status": "Running"
    }


# Health check API
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
