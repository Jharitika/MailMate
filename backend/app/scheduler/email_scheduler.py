
import json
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
    """Return the current IST time without timezone information for MySQL."""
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
        dt = datetime.fromisoformat(
            scheduled_time_iso.replace("Z", "+00:00")
        )

        if dt.tzinfo is not None:
            dt = dt.astimezone(IST).replace(tzinfo=None)

    except ValueError:
        return {
            "success": False,
            "message": "Invalid datetime format. Use ISO format YYYY-MM-DDTHH:MM:SS.",
        }

    if dt <= now_ist_naive():
        return {
            "success": False,
            "message": "Scheduled time must be in the future (Asia/Kolkata).",
        }

    with db_cursor() as cur:
        cur.execute(
            """
            INSERT INTO scheduled_emails
            (recipients, cc, bcc, subject, body, scheduled_time, status)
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


def _claim_scheduled_email(email_id: int) -> bool:
    """
    Atomically claim a pending email.
    Only one scheduler/chatbot execution can claim it.
    """
    with db_cursor() as cur:
        cur.execute(
            """
            UPDATE scheduled_emails
            SET status = 'Processing', error_message = NULL
            WHERE id = %s AND status = 'Pending'
            """,
            (email_id,),
        )

        return cur.rowcount == 1


def _mark_scheduled_email(
    email_id: int,
    status: str,
    error_message: str = None,
) -> None:
    with db_cursor() as cur:
        cur.execute(
            """
            UPDATE scheduled_emails
            SET status = %s, error_message = %s
            WHERE id = %s AND status = 'Processing'
            """,
            (status, error_message, email_id),
        )



def _process_single_email(email_id: int) -> dict:
    """Send one already-claimed scheduled email."""

    with db_cursor() as cur:
        cur.execute(
            """
            SELECT *
            FROM scheduled_emails
            WHERE id = %s AND status = 'Processing'
            """,
            (email_id,),
        )
        item = cur.fetchone()

    if not item:
        return {
            "success": False,
            "message": f"Scheduled email #{email_id} could not be retrieved.",
        }

    try:
        attachments = []

        if item.get("attachments_json"):
            attachments = json.loads(item["attachments_json"])

            if not isinstance(attachments, list):
                raise ValueError("Scheduled attachment data must be a JSON list.")

        result = send_email_now(
            to_emails=item["recipients"],
            subject=item["subject"],
            body=item["body"],
            cc=item.get("cc") or "",
            bcc=item.get("bcc") or "",
            attachments=attachments,
            mail_type="Scheduled",
        )

        if result.get("success"):
            _mark_scheduled_email(email_id, "Sent")
            return {
                "success": True,
                "message": f"Scheduled email #{email_id} sent successfully.",
                "sent_to": result.get("sent_to", []),
                "subject": item["subject"],
            }

        error = result.get("message", "Email sending failed.")
        _mark_scheduled_email(email_id, "Failed", error)

        return {
            "success": False,
            "message": error,
            "subject": item["subject"],
        }

    except Exception as exc:
        _mark_scheduled_email(email_id, "Failed", str(exc))
        return {
            "success": False,
            "message": str(exc),
        }


def send_scheduled_email_now(email_id: int) -> dict:
    """Immediately send an existing pending scheduled email."""

    with db_cursor() as cur:
        cur.execute(
            "SELECT id, status, subject FROM scheduled_emails WHERE id = %s",
            (email_id,),
        )
        item = cur.fetchone()

    if not item:
        return {
            "success": False,
            "message": f"Scheduled email #{email_id} was not found.",
        }

    if item["status"] != "Pending":
        return {
            "success": False,
            "message": (
                f"Scheduled email #{email_id} cannot be sent because "
                f"its current status is {item['status']}."
            ),
        }

    if not _claim_scheduled_email(email_id):
        return {
            "success": False,
            "message": (
                f"Scheduled email #{email_id} could not be claimed. "
                "It may already be processing."
            ),
        }

    return _process_single_email(email_id)



def process_due_jobs() -> None:
    """Find due emails, claim them, and process scheduled bulk jobs."""

    current_ist = now_ist_naive()

    # 1. Find due single emails.
    with db_cursor() as cur:
        cur.execute(
            """
            SELECT id
            FROM scheduled_emails
            WHERE status = 'Pending'
              AND scheduled_time <= %s
            ORDER BY scheduled_time ASC
            """,
            (current_ist,),
        )

        due_emails = cur.fetchall()

    # 2. Claim and process each email independently.
    for item in due_emails:
        email_id = item["id"]

        try:
            if _claim_scheduled_email(email_id):
                _process_single_email(email_id)

        except Exception as exc:
            print(
                f"Error processing scheduled email #{email_id}: {exc}"
            )

    # 3. Process scheduled bulk jobs.
    with db_cursor() as cur:
        cur.execute(
            """
            SELECT id
            FROM bulk_jobs
            WHERE status = 'Pending'
              AND scheduled_time IS NOT NULL
              AND scheduled_time <= %s
            """,
            (current_ist,),
        )

        due_bulk = cur.fetchall()

    for bulk_item in due_bulk:
        try:
            execute_bulk_job(bulk_item["id"])
        except Exception as exc:
            print(
                f"Error processing scheduled bulk job #{bulk_item['id']}: {exc}"
            )


def start_scheduler() -> None:
    if not scheduler.running:

        # Process emails that became due while the backend was offline.
        process_due_jobs()

        # Check every 5 seconds instead of every 60 seconds.
        scheduler.add_job(
            process_due_jobs,
            trigger="interval",
            seconds=5,
            id="zoho_mail_poll",
            replace_existing=True,
            max_instances=1,
            coalesce=True,
        )

        scheduler.start()
