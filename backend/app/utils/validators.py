import re
from pathlib import Path
from typing import List, Tuple
from app.config import settings

EMAIL_REGEX = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")

def is_valid_email(email: str) -> bool:
    if not email or not isinstance(email, str):
        return False
    return bool(EMAIL_REGEX.match(email.strip()))

def validate_email_list(raw_emails: str | List[str]) -> Tuple[List[str], List[str]]:
    if isinstance(raw_emails, str):
        items = [e.strip() for e in raw_emails.split(",") if e.strip()]
    else:
        items = [str(e).strip() for e in raw_emails if str(e).strip()]

    valid, invalid = [], []
    for item in items:
        if is_valid_email(item):
            valid.append(item)
        else:
            invalid.append(item)
    return valid, invalid

def validate_attachments(file_paths: List[str]) -> Tuple[bool, str]:
    max_bytes = settings.MAX_ATTACHMENT_MB * 1024 * 1024
    for fp in file_paths:
        p = Path(fp)
        if not p.exists():
            return False, f"Attachment not found: {p.name}"
        if p.stat().st_size > max_bytes:
            return False, f"Attachment '{p.name}' exceeds the {settings.MAX_ATTACHMENT_MB} MB limit."
    return True, "OK"