from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.scheduler.email_scheduler import start_scheduler, scheduler
from app.routers import chat, emails, drafts, scheduled, bulk

@asynccontextmanager
async def lifespan(app: FastAPI):
    start_scheduler()
    yield
    if scheduler.running:
        scheduler.shutdown()

app = FastAPI(title="MailMate AI Email Assistant", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router)
app.include_router(emails.router)
app.include_router(drafts.router)
app.include_router(scheduled.router)
app.include_router(bulk.router)

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "MailMate"}