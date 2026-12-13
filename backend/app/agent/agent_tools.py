import json
from typing import Optional
from agents import function_tool
from app.database import db_cursor
from app.services.email_service import (
    send_email_now,
    list_inbox,
    create_draft,
    list_drafts,
    send_existing_draft,
    reply_email,
)
from app.services.zoho_imap import read_email_by_uid
from app.scheduler.email_scheduler import schedule_single_email

@function_tool
def tool_send_email(to_emails: str, subject: str, body: str, cc: str = "", bcc: str = "") -> str:
    """Send an email immediately via Zoho Mail. Supports comma-separated recipients, CC, and BCC."""
    res = send_email_now(to_emails=to_emails, subject=subject, body=body, cc=cc, bcc=bcc)
    return json.dumps(res)

# @function_tool
@function_tool(strict_mode=False)
def tool_fetch_emails(
    limit: int = 10,
    unread_only: bool = False,
    sender: Optional[str] = None,
    keyword: Optional[str] = None,
    since_date: Optional[str] = None,
) -> str:
    """Fetch emails from Zoho INBOX (max 50). since_date format must be DD-Mon-YYYY e.g. '12-Dec-2026'."""
    mails = list_inbox(limit=limit, unread_only=unread_only, sender=sender, keyword=keyword, since_date=since_date)
    return json.dumps({"type": "email_list", "count": len(mails), "emails": mails})

# @function_tool
@function_tool(strict_mode=False)
def tool_read_email(uid: str, folder: str = "INBOX") -> str:
    """Open and read the full body of a single email by its UID."""
    mail = read_email_by_uid(uid=uid, folder=folder)
    return json.dumps({"type": "email_detail", "email": mail})

# @function_tool
@function_tool(strict_mode=False)
def tool_summarise_emails(limit: int = 10, unread_only: bool = False, since_date: Optional[str] = None) -> str:
    """Fetch recent emails with bodies so you can summarise them in a few lines."""
    headers = list_inbox(limit=min(limit, 15), unread_only=unread_only, since_date=since_date)
    detailed = [read_email_by_uid(h["uid"], "INBOX") for h in headers]
    return json.dumps({"type": "emails_for_summary", "emails": detailed})

@function_tool
def tool_reply_to_email(uid: str, reply_body: str) -> str:
    """Reply to an existing email in the same thread using its UID."""
    res = reply_email(uid=uid, reply_body=reply_body)
    return json.dumps(res)

# @function_tool
# def tool_create_draft(to_emails: str, subject: str, body: str, cc: str = "", bcc: str = "") -> str:
#     """Write an email and save it to the Zoho Drafts folder."""
#     res = create_draft(to_emails=to_emails, subject=subject, body=body, cc=cc, bcc=bcc)
#     return json.dumps(res)

@function_tool(strict_mode=False)
def tool_create_draft(to_emails: str, subject: str, body: str, cc: str = "", bcc: str = "") -> str:
    """Write an email and save it to the Zoho Drafts folder."""
    res = create_draft(
        to_emails=to_emails,
        subject=subject,
        body=body,
        cc=cc or "",
        bcc=bcc or "",
    )
    return json.dumps(res)

# @function_tool
@function_tool(strict_mode=False)
def tool_list_or_send_drafts(action: str = "list", draft_uid: Optional[str] = None) -> str:
    """List saved drafts (action='list') or send a specific draft by UID (action='send')."""
    if action == "send" and draft_uid:
        return json.dumps(send_existing_draft(draft_uid))
    drafts = list_drafts()
    return json.dumps({"type": "draft_list", "drafts": drafts})

# @function_tool
@function_tool(strict_mode=False)
def tool_schedule_email(to_emails: str, subject: str, body: str, scheduled_time_iso: str, cc: str = "", bcc: str = "") -> str:
    """Schedule an email for future delivery in Asia/Kolkata time. scheduled_time_iso format: YYYY-MM-DDTHH:MM:SS."""
    res = schedule_single_email(recipients=to_emails, subject=subject, body=body, scheduled_time_iso=scheduled_time_iso, cc=cc, bcc=bcc)
    return json.dumps(res)

# @function_tool
@function_tool(strict_mode=False)
def tool_list_or_cancel_scheduled(action: str = "list", scheduled_id: Optional[int] = None) -> str:
    """List pending scheduled emails (action='list') or cancel one by ID (action='cancel')."""
    with db_cursor() as cur:
        if action == "cancel" and scheduled_id:
            cur.execute("UPDATE scheduled_emails SET status = 'Cancelled' WHERE id = %s AND status = 'Pending'", (scheduled_id,))
            return json.dumps({"success": cur.rowcount > 0, "message": f"Cancelled scheduled email #{scheduled_id}." if cur.rowcount else "Pending item not found."})
        cur.execute("SELECT id, recipients, subject, scheduled_time, status FROM scheduled_emails WHERE status = 'Pending' ORDER BY scheduled_time ASC")
        rows = cur.fetchall()
        for r in rows:
            r["scheduled_time"] = str(r["scheduled_time"])
        return json.dumps({"type": "scheduled_list", "items": rows})


ALL_AGENT_TOOLS = [
    tool_send_email,
    tool_fetch_emails,
    tool_read_email,
    tool_summarise_emails,
    tool_reply_to_email,
    tool_create_draft,
    tool_list_or_send_drafts,
    tool_schedule_email,
    tool_list_or_cancel_scheduled,
]