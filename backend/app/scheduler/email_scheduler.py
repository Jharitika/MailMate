from datetime import datetime
import pytz
from apscheduler.schedulers.background import BackgroundScheduler
from app.config import settings
from app.database import db_cursor
from app.services.email_service import send_email_now
from app.services.bulk_service import execute_bulk_job

IST = pytz.timezone(settings.TIMEZONE)
scheduler = BackgroundScheduler(timezone=IST)

def now_ist_naive() -> datetime:
    return datetime.now(IST).replace(tzinfo=None)

def schedule_single_email(
    recipients: str,
    subject: str,
    body: str,
    scheduled_time_iso: str,
    cc: str = "",
    bcc: str = "",
) -> dict:
    try:
        dt = datetime.fromisoformat(scheduled_time_iso.replace("Z", "+00:00"))
        if dt.tzinfo is not None:
            dt = dt.astimezone(IST).replace(tzinfo=None)
    except ValueError:
        return {"success": False, "message": "Invalid datetime format. Use ISO format YYYY-MM-DDTHH:MM:SS."}

    if dt <= now_ist_naive():
        return {"success": False, "message": "Scheduled time must be in the future (Asia/Kolkata)."}

    with db_cursor() as cur:
        cur.execute(
            """
            INSERT INTO scheduled_emails (recipients, cc, bcc, subject, body, scheduled_time, status)
            VALUES (%s, %s, %s, %s, %s, %s, 'Pending')
            """,
            (recipients, cc, bcc, subject, body, dt),
        )
        new_id = cur.lastrowid

    return {
        "success": True,
        "id": new_id,
        "message": f"Scheduled for {dt.strftime('%d %b %Y, %I:%M %p')} IST.",
    }

def process_due_jobs() -> None:
    current_ist = now_ist_naive()

    # 1. Process due single scheduled emails (including any missed during downtime)
    with db_cursor() as cur:
        cur.execute(
            "SELECT * FROM scheduled_emails WHERE status = 'Pending' AND scheduled_time <= %s",
            (current_ist,),
        )
        due_emails = cur.fetchall()

    for item in due_emails:
        res = send_email_now(
            to_emails=item["recipients"],
            subject=item["subject"],
            body=item["body"],
            cc=item["cc"],
            bcc=item["bcc"],
            mail_type="Scheduled",
        )
        new_status = "Sent" if res["success"] else "Failed"
        err_msg = None if res["success"] else res["message"]
        with db_cursor() as cur:
            cur.execute(
                "UPDATE scheduled_emails SET status = %s, error_message = %s WHERE id = %s",
                (new_status, err_msg, item["id"]),
            )

    # 2. Process due scheduled bulk jobs
    with db_cursor() as cur:
        cur.execute(
            "SELECT id FROM bulk_jobs WHERE status = 'Pending' AND scheduled_time IS NOT NULL AND scheduled_time <= %s",
            (current_ist,),
        )
        due_bulk = cur.fetchall()

    for b in due_bulk:
        execute_bulk_job(b["id"])

def start_scheduler() -> None:
    if not scheduler.running:
        # Run immediately on startup to catch any emails due during downtime
        process_due_jobs()
        scheduler.add_job(process_due_jobs, "interval", seconds=60, id="zoho_mail_poll", replace_existing=True)
        scheduler.start()