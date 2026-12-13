import smtplib
from pathlib import Path
from email.message import EmailMessage
from typing import List, Optional, Tuple
from app.config import settings
from app.utils.validators import validate_attachments

def build_mime_message(
    to_list: List[str],
    subject: str,
    body: str,
    cc_list: Optional[List[str]] = None,
    bcc_list: Optional[List[str]] = None,
    attachments: Optional[List[str]] = None,
    in_reply_to: Optional[str] = None,
) -> EmailMessage:
    msg = EmailMessage()
    msg["From"] = settings.ZOHO_EMAIL
    msg["To"] = ", ".join(to_list)
    if cc_list:
        msg["Cc"] = ", ".join(cc_list)
    if bcc_list:
        msg["Bcc"] = ", ".join(bcc_list)
    msg["Subject"] = subject
    if in_reply_to:
        msg["In-Reply-To"] = in_reply_to
        msg["References"] = in_reply_to

    msg.set_content(body)

    if attachments:
        for file_path in attachments:
            p = Path(file_path)
            with open(p, "rb") as f:
                data = f.read()
            msg.add_attachment(
                data,
                maintype="application",
                subtype="octet-stream",
                filename=p.name,
            )
    return msg

def send_via_zoho_smtp(
    to_list: List[str],
    subject: str,
    body: str,
    cc_list: Optional[List[str]] = None,
    bcc_list: Optional[List[str]] = None,
    attachments: Optional[List[str]] = None,
    in_reply_to: Optional[str] = None,
) -> Tuple[bool, str, Optional[bytes]]:
    if attachments:
        ok, err = validate_attachments(attachments)
        if not ok:
            return False, err, None

    msg = build_mime_message(to_list, subject, body, cc_list, bcc_list, attachments, in_reply_to)
    raw_bytes = bytes(msg)

    try:
        with smtplib.SMTP_SSL(settings.ZOHO_SMTP_HOST, settings.ZOHO_SMTP_PORT, timeout=20) as server:
            server.login(settings.ZOHO_EMAIL, settings.ZOHO_APP_PASSWORD)
            server.send_message(msg)
        return True, "Sent successfully", raw_bytes
    except smtplib.SMTPAuthenticationError:
        return False, "Zoho login failed, check the app password.", None
    except smtplib.SMTPException as e:
        return False, f"Zoho SMTP error: {str(e)}", None
    except Exception as e:
        return False, f"Connection error while sending email: {str(e)}", None