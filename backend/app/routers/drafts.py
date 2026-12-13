from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.email_service import list_drafts, create_draft, send_existing_draft
from app.services.zoho_imap import read_email_by_uid, delete_message_imap

router = APIRouter(prefix="/api/drafts", tags=["Drafts"])

class DraftPayload(BaseModel):
    to: str
    subject: str
    body: str
    cc: str = ""
    bcc: str = ""

@router.get("")
def get_drafts():
    return {"drafts": list_drafts()}

@router.get("/{uid}")
def open_draft(uid: str):
    return read_email_by_uid(uid, folder="Drafts")

@router.post("")
def save_draft(payload: DraftPayload):
    res = create_draft(payload.to, payload.subject, payload.body, payload.cc, payload.bcc)
    if not res["success"]:
        raise HTTPException(status_code=400, detail=res["message"])
    return res

@router.post("/{uid}/send")
def dispatch_draft(uid: str):
    res = send_existing_draft(uid)
    if not res["success"]:
        raise HTTPException(status_code=400, detail=res["message"])
    return res

@router.delete("/{uid}")
def remove_draft(uid: str):
    ok, msg = delete_message_imap(uid, folder="Drafts")
    return {"success": ok, "message": msg}