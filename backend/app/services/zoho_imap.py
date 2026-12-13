import imaplib
import email
import time
from email.header import decode_header
from typing import List, Dict, Any, Optional, Tuple
from app.config import settings

def _decode_mime_words(value: Optional[str]) -> str:
    if not value:
        return ""
    decoded_parts = decode_header(value)
    result = []
    for part, encoding in decoded_parts:
        if isinstance(part, bytes):
            result.append(part.decode(encoding or "utf-8", errors="replace"))
        else:
            result.append(part)
    return "".join(result)

def _extract_body(msg: email.message.Message) -> str:
    if msg.is_multipart():
        for part in msg.walk():
            ctype = part.get_content_type()
            disp = str(part.get("Content-Disposition") or "")
            if ctype == "text/plain" and "attachment" not in disp:
                payload = part.get_payload(decode=True)
                if payload:
                    return payload.decode(part.get_content_charset() or "utf-8", errors="replace")
    else:
        payload = msg.get_payload(decode=True)
        if payload:
            return payload.decode(msg.get_content_charset() or "utf-8", errors="replace")
    return ""

def _connect_imap() -> imaplib.IMAP4_SSL:
    try:
        mail = imaplib.IMAP4_SSL(settings.ZOHO_IMAP_HOST, settings.ZOHO_IMAP_PORT)
        mail.login(settings.ZOHO_EMAIL, settings.ZOHO_APP_PASSWORD)
        return mail
    except imaplib.IMAP4.error:
        raise RuntimeError("Zoho login failed, check the app password.")

def fetch_emails_imap(
    folder: str = "INBOX",
    limit: int = 10,
    unread_only: bool = False,
    sender: Optional[str] = None,
    keyword: Optional[str] = None,
    since_date: Optional[str] = None,  # Format: DD-Mon-YYYY e.g. 12-Dec-2026
) -> List[Dict[str, Any]]:
    limit = min(max(1, limit), 50)  # Hard cap at 50 per spec
    mail = _connect_imap()
    try:
        status, _ = mail.select(f'"{folder}"')
        if status != "OK":
            raise RuntimeError(f"Could not open Zoho folder '{folder}'.")

        criteria = []
        if unread_only:
            criteria.append("UNSEEN")
        if sender:
            criteria.append(f'FROM "{sender}"')
        if keyword:
            criteria.append(f'TEXT "{keyword}"')
        if since_date:
            criteria.append(f'SINCE "{since_date}"')

        search_query = " ".join(criteria) if criteria else "ALL"
        status, data = mail.uid("search", None, search_query)
        if status != "OK" or not data[0]:
            return []

        uids = data[0].split()[-limit:]
        uids.reverse()  # Newest first

        results = []
        for uid in uids:
            _, msg_data = mail.uid("fetch", uid, "(FLAGS BODY.PEEK[HEADER.FIELDS (SUBJECT FROM TO DATE MESSAGE-ID)])")
            if not msg_data or not msg_data[0]:
                continue
            flags_str = msg_data[0][0].decode("utf-8", errors="ignore")
            raw_headers = msg_data[0][1]
            parsed = email.message_from_bytes(raw_headers)
            results.append({
                "uid": uid.decode(),
                "subject": _decode_mime_words(parsed.get("Subject")) or "(No Subject)",
                "from": _decode_mime_words(parsed.get("From")),
                "to": _decode_mime_words(parsed.get("To")),
                "date": parsed.get("Date", ""),
                "message_id": parsed.get("Message-ID", ""),
                "unread": "\\Seen" not in flags_str,
            })
        return results
    finally:
        try:
            mail.logout()
        except Exception:
            pass

def read_email_by_uid(uid: str, folder: str = "INBOX") -> Dict[str, Any]:
    mail = _connect_imap()
    try:
        mail.select(f'"{folder}"')
        status, msg_data = mail.uid("fetch", uid, "(RFC822)")
        if status != "OK" or not msg_data or not msg_data[0]:
            raise RuntimeError(f"Email UID {uid} not found in {folder}.")
        raw_email = msg_data[0][1]
        parsed = email.message_from_bytes(raw_email)
        return {
            "uid": uid,
            "subject": _decode_mime_words(parsed.get("Subject")) or "(No Subject)",
            "from": _decode_mime_words(parsed.get("From")),
            "to": _decode_mime_words(parsed.get("To")),
            "date": parsed.get("Date", ""),
            "message_id": parsed.get("Message-ID", ""),
            "body": _extract_body(parsed),
        }
    finally:
        try:
            mail.logout()
        except Exception:
            pass

def save_draft_imap(raw_msg_bytes: bytes) -> Tuple[bool, str]:
    mail = _connect_imap()
    try:
        status, _ = mail.append("Drafts", "\\Draft", imaplib.Time2Internaldate(time.time()), raw_msg_bytes)
        if status == "OK":
            return True, "Draft saved to Zoho Drafts folder."
        return False, "Failed to save draft to Zoho."
    finally:
        try:
            mail.logout()
        except Exception:
            pass

def append_sent_imap(raw_msg_bytes: bytes) -> None:
    try:
        mail = _connect_imap()
        mail.append("Sent", "\\Seen", imaplib.Time2Internaldate(time.time()), raw_msg_bytes)
        mail.logout()
    except Exception:
        pass  # Zoho SMTP usually auto-saves to Sent; fallback safeguard

def delete_message_imap(uid: str, folder: str = "Drafts") -> Tuple[bool, str]:
    mail = _connect_imap()
    try:
        mail.select(f'"{folder}"')
        mail.uid("store", uid, "+FLAGS", "(\\Deleted)")
        mail.expunge()
        return True, f"Deleted message {uid} from {folder}."
    except Exception as e:
        return False, str(e)
    finally:
        try:
            mail.logout()
        except Exception:
            pass