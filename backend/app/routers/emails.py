import shutil
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.services.email_service import list_inbox, send_email_now, reply_email
from app.services.zoho_imap import read_email_by_uid
from app.database import db_cursor

router = APIRouter(prefix="/api/emails", tags=["Emails"])
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

@router.get("/inbox")
def get_inbox(limit: int = 30, unread_only: bool = False, keyword: Optional[str] = None):
    try:
        return {"emails": list_inbox(limit=limit, unread_only=unread_only, keyword=keyword)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/read/{uid}")
def get_email_detail(uid: str, folder: str = "INBOX"):
    try:
        return read_email_by_uid(uid=uid, folder=folder)
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/send")
async def send_email_endpoint(
    to: str = Form(...),
    subject: str = Form(...),
    body: str = Form(...),
    cc: str = Form(""),
    bcc: str = Form(""),
    files: List[UploadFile] = File(default=[]),
):
    saved_paths = []
    try:
        for f in files:
            if f.filename:
                dest = UPLOAD_DIR / f.filename
                with open(dest, "wb") as buffer:
                    shutil.copyfileobj(f.file, buffer)
                saved_paths.append(str(dest))

        res = send_email_now(to_emails=to, subject=subject, body=body, cc=cc, bcc=bcc, attachments=saved_paths)
        if not res["success"]:
            raise HTTPException(status_code=400, detail=res["message"])
        return res
    finally:
        for p in saved_paths:
            Path(p).unlink(missing_ok=True)

@router.post("/reply/{uid}")
def reply_email_endpoint(uid: str, body: str = Form(...)):
    res = reply_email(uid=uid, reply_body=body)
    if not res["success"]:
        raise HTTPException(status_code=400, detail=res["message"])
    return res

@router.get("/sent-log")
def get_sent_log():
    with db_cursor() as cur:
        cur.execute("SELECT * FROM sent_mail_log ORDER BY sent_at DESC LIMIT 100")
        return {"logs": cur.fetchall()}