from typing import List, Optional, Dict, Any
from app.database import db_cursor
from app.utils.validators import validate_email_list
from app.services.zoho_smtp import send_via_zoho_smtp, build_mime_message
from app.services.zoho_imap import (
    fetch_emails_imap,
    read_email_by_uid,
    save_draft_imap,
    delete_message_imap,
)

def log_sent_mail(
    recipient: str,
    subject: str,
    mail_type: str,
    status: str,
    error_message: Optional[str] = None,
) -> None:
    with db_cursor() as cur:
        cur.execute(
            """
            INSERT INTO sent_mail_log (recipient, subject, mail_type, status, error_message)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (recipient, subject, mail_type, status, error_message),
        )

def send_email_now(
    to_emails: str | List[str],
    subject: str,
    body: str,
    cc: Optional[str | List[str]] = None,
    bcc: Optional[str | List[str]] = None,
    attachments: Optional[List[str]] = None,
    in_reply_to: Optional[str] = None,
    mail_type: str = "Single",
) -> Dict[str, Any]:
    valid_to, invalid_to = validate_email_list(to_emails)
    valid_cc, invalid_cc = validate_email_list(cc) if cc else ([], [])
    valid_bcc, invalid_bcc = validate_email_list(bcc) if bcc else ([], [])

    invalid_all = invalid_to + invalid_cc + invalid_bcc
    if not valid_to:
        return {
            "success": False,
            "message": f"No valid recipient email addresses provided. Invalid: {', '.join(invalid_all)}",
            "invalid": invalid_all,
        }

    ok, msg, _ = send_via_zoho_smtp(
        to_list=valid_to,
        subject=subject,
        body=body,
        cc_list=valid_cc,
        bcc_list=valid_bcc,
        attachments=attachments,
        in_reply_to=in_reply_to,
    )

    for recipient in valid_to:
        log_sent_mail(
            recipient=recipient,
            subject=subject,
            mail_type=mail_type,
            status="Sent" if ok else "Failed",
            error_message=None if ok else msg,
        )

    return {
        "success": ok,
        "message": msg if not ok else f"Sent to {len(valid_to)} recipient(s).",
        "sent_to": valid_to if ok else [],
        "invalid_skipped": invalid_all,
    }

def create_draft(to_emails: str, subject: str, body: str, cc: str = "", bcc: str = "") -> Dict[str, Any]:
    valid_to, invalid_to = validate_email_list(to_emails)
    if not valid_to:
        return {"success": False, "message": f"Invalid recipient address(es): {', '.join(invalid_to)}"}
    valid_cc, _ = validate_email_list(cc) if cc else ([], [])
    valid_bcc, _ = validate_email_list(bcc) if bcc else ([], [])

    msg = build_mime_message(valid_to, subject, body, valid_cc, valid_bcc)
    ok, status_msg = save_draft_imap(bytes(msg))
    return {"success": ok, "message": status_msg}

def send_existing_draft(uid: str) -> Dict[str, Any]:
    draft = read_email_by_uid(uid, folder="Drafts")

    res = send_email_now(
        to_emails=draft["to"],
        subject=draft["subject"],
        body=draft["body"],
    )

    if not res["success"]:
        return res

    deleted, delete_message = delete_message_imap(
        uid,
        folder="Drafts",
    )

    if deleted:
        return {
            **res,
            "draft_deleted": True,
            "message": (
                "Email sent successfully and the original draft "
                "was deleted from Zoho Drafts."
            ),
        }

    return {
        **res,
        "draft_deleted": False,
        "message": (
            "Email was sent successfully, but the original draft "
            f"could not be deleted: {delete_message}"
        ),
    }

def reply_email(uid: str, reply_body: str, folder: str = "INBOX") -> Dict[str, Any]:
    original = read_email_by_uid(uid, folder=folder)
    subj = original["subject"]
    if not subj.lower().startswith("re:"):
        subj = f"Re: {subj}"
    # Extract raw address if formatted as "Name <email@domain.com>"
    sender_raw = original["from"]
    if "<" in sender_raw and ">" in sender_raw:
        sender_email = sender_raw.split("<")[1].split(">")[0].strip()
    else:
        sender_email = sender_raw.strip()

    return send_email_now(
        to_emails=sender_email,
        subject=subj,
        body=reply_body,
        in_reply_to=original.get("message_id"),
    )

def list_inbox(limit: int = 10, unread_only: bool = False, sender: str = None, keyword: str = None, since_date: str = None):
    return fetch_emails_imap("INBOX", limit=limit, unread_only=unread_only, sender=sender, keyword=keyword, since_date=since_date)

def list_drafts(limit: int = 25):
    return fetch_emails_imap("Drafts", limit=limit)