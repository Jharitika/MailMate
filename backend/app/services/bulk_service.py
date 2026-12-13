import time
import json
import csv
import io
from typing import List, Dict, Any, Optional
from app.database import db_cursor
from app.utils.file_parser import render_template
from app.services.zoho_smtp import send_via_zoho_smtp
from app.services.email_service import log_sent_mail

def create_bulk_job(
    file_name: str,
    subject_template: str,
    body_template: str,
    valid_records: List[Dict[str, Any]],
    scheduled_time: Optional[str] = None,
) -> int:
    with db_cursor() as cur:
        cur.execute(
            """
            INSERT INTO bulk_jobs (file_name, subject_template, body_template, total_valid, scheduled_time, status)
            VALUES (%s, %s, %s, %s, %s, 'Pending')
            """,
            (file_name, subject_template, body_template, len(valid_records), scheduled_time),
        )
        job_id = cur.lastrowid
        for rec in valid_records:
            cur.execute(
                """
                INSERT INTO bulk_job_recipients (job_id, recipient_name, recipient_email, extra_data_json, status)
                VALUES (%s, %s, %s, %s, 'Pending')
                """,
                (job_id, rec["name"], rec["email"], json.dumps(rec.get("extra", {}))),
            )
    return job_id

def execute_bulk_job(job_id: int) -> None:
    with db_cursor() as cur:
        cur.execute("SELECT * FROM bulk_jobs WHERE id = %s", (job_id,))
        job = cur.fetchone()
        if not job or job["status"] in ("Running", "Completed"):
            return
        cur.execute("UPDATE bulk_jobs SET status = 'Running' WHERE id = %s", (job_id,))
        cur.execute("SELECT * FROM bulk_job_recipients WHERE job_id = %s AND status = 'Pending'", (job_id,))
        recipients = cur.fetchall()

    sent_count = 0
    failed_count = 0

    for idx, r in enumerate(recipients):
        extra = json.loads(r["extra_data_json"]) if r["extra_data_json"] else {}
        subj = render_template(job["subject_template"], r["recipient_name"], extra)
        body = render_template(job["body_template"], r["recipient_name"], extra)

        ok, msg, _ = send_via_zoho_smtp(to_list=[r["recipient_email"]], subject=subj, body=body)

        if ok:
            sent_count += 1
            with db_cursor() as cur:
                cur.execute(
                    "UPDATE bulk_job_recipients SET status = 'Sent', sent_at = NOW() WHERE id = %s",
                    (r["id"],),
                )
                cur.execute("UPDATE bulk_jobs SET sent_count = %s WHERE id = %s", (sent_count, job_id))
            log_sent_mail(r["recipient_email"], subj, "Bulk", "Sent")
        else:
            failed_count += 1
            with db_cursor() as cur:
                cur.execute(
                    "UPDATE bulk_job_recipients SET status = 'Failed', error_reason = %s WHERE id = %s",
                    (msg, r["id"]),
                )
                cur.execute("UPDATE bulk_jobs SET failed_count = %s WHERE id = %s", (failed_count, job_id))
            log_sent_mail(r["recipient_email"], subj, "Bulk", "Failed", msg)

        # Wait 1.5s between emails to stay within Zoho sending limits
        if idx < len(recipients) - 1:
            time.sleep(1.5)

    with db_cursor() as cur:
        cur.execute("UPDATE bulk_jobs SET status = 'Completed' WHERE id = %s", (job_id,))

def get_bulk_job_status(job_id: int) -> Dict[str, Any]:
    with db_cursor() as cur:
        cur.execute("SELECT * FROM bulk_jobs WHERE id = %s", (job_id,))
        job = cur.fetchone()
        cur.execute(
            "SELECT recipient_name, recipient_email, status, error_reason, sent_at FROM bulk_job_recipients WHERE job_id = %s",
            (job_id,),
        )
        rows = cur.fetchall()
    return {"job": job, "recipients": rows}

def export_bulk_report_csv(job_id: int) -> str:
    data = get_bulk_job_status(job_id)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Name", "Email", "Status", "Error Reason", "Sent At"])
    for r in data["recipients"]:
        writer.writerow([r["recipient_name"], r["recipient_email"], r["status"], r["error_reason"] or "", r["sent_at"] or ""])
    return output.getvalue()