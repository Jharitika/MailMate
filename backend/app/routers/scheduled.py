from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.database import db_cursor
from datetime import datetime
from app.scheduler.email_scheduler import (
    schedule_single_email,
    IST,
    now_ist_naive,
)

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
    updates = []
    values = []

    if req.subject is not None:
        updates.append("subject = %s")
        values.append(req.subject)

    if req.body is not None:
        updates.append("body = %s")
        values.append(req.body)

    if req.scheduled_time is not None:
        try:
            dt = datetime.fromisoformat(
                req.scheduled_time.replace("Z", "+00:00")
            )

            # Convert timezone-aware datetime to IST.
            # Treat timezone-naive datetime as IST.
            if dt.tzinfo is not None:
                dt = dt.astimezone(IST).replace(tzinfo=None)

        except ValueError:
            raise HTTPException(
                status_code=400,
                detail="Invalid scheduled datetime format."
            )

        if dt <= now_ist_naive():
            raise HTTPException(
                status_code=400,
                detail="Scheduled time must be in the future (Asia/Kolkata)."
            )

        updates.append("scheduled_time = %s")
        values.append(dt)

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for updating."
        )

    with db_cursor() as cur:
        cur.execute(
            "SELECT id FROM scheduled_emails WHERE id = %s AND status = 'Pending'",
            (item_id,)
        )

        if not cur.fetchone():
            raise HTTPException(
                status_code=404,
                detail="Pending scheduled email not found."
            )

        values.append(item_id)

        query = f"""
            UPDATE scheduled_emails
            SET {", ".join(updates)}
            WHERE id = %s AND status = 'Pending'
        """

        cur.execute(query, tuple(values))

    return {
        "success": True,
        "message": "Scheduled email updated successfully."
    }


@router.post("/{item_id}/cancel")
def cancel_scheduled(item_id: int):
    with db_cursor() as cur:
        cur.execute("UPDATE scheduled_emails SET status = 'Cancelled' WHERE id = %s AND status = 'Pending'", (item_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=400, detail="Only pending emails can be cancelled.")
    return {"success": True, "message": "Scheduled email cancelled."}