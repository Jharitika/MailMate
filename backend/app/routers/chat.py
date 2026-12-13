from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict
from app.agent.email_agent import run_chat_turn

router = APIRouter(prefix="/api/chat", tags=["Chat"])

class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, str]] = []

@router.post("")
async def chat_with_agent(req: ChatRequest):
    try:
        return await run_chat_turn(req.message, req.history)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))