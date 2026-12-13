from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.database import db_cursor
from app.scheduler.email_scheduler import schedule_single_email

router = APIRouter(prefix="/api/scheduled", tags=["Scheduled"])

class ScheduleRequest(BaseModel):
    to: str
    subject: str
    body: str
    scheduled_time: str  # ISO string
    cc: str = ""
    bcc: str = ""

class EditScheduleRequest(BaseModel):
    subject: Optional[str] = None
    body: Optional[str] = None
    scheduled_time: Optional[str] = None

@router.get("")
def list_scheduled():
    with db_cursor() as cur:
        cur.execute("SELECT * FROM scheduled_emails ORDER BY scheduled_time DESC")
        return {"items": cur.fetchall()}

@router.post("")
def create_scheduled(req: ScheduleRequest):
    res = schedule_single_email(req.to, req.subject, req.body, req.scheduled_time, req.cc, req.bcc)
    if not res["success"]:
        raise HTTPException(status_code=400, detail=res["message"])
    return res

@router.put("/{item_id}")
def update_scheduled(item_id: int, req: EditScheduleRequest):
    with db_cursor() as cur:
        cur.execute("SELECT * FROM scheduled_emails WHERE id = %s AND status = 'Pending'", (item_id,))
        if not cur.fetchone():
            raise HTTPException(status_code=404, detail="Pending scheduled email not found.")
        if req.subject is not None:
            cur.execute("UPDATE scheduled_emails SET subject = %s WHERE id = %s", (req.subject, item_id))
        if req.body is not None:
            cur.execute("UPDATE scheduled_emails SET body = %s WHERE id = %s", (req.body, item_id))
        if req.scheduled_time is not None:
            cur.execute("UPDATE scheduled_emails SET scheduled_time = %s WHERE id = %s", (req.scheduled_time, item_id))
    return {"success": True, "message": "Scheduled email updated."}

@router.post("/{item_id}/cancel")
def cancel_scheduled(item_id: int):
    with db_cursor() as cur:
        cur.execute("UPDATE scheduled_emails SET status = 'Cancelled' WHERE id = %s AND status = 'Pending'", (item_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=400, detail="Only pending emails can be cancelled.")
    return {"success": True, "message": "Scheduled email cancelled."}