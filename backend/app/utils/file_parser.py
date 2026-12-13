import io
import pandas as pd
from typing import Dict, Any
from app.utils.validators import is_valid_email

def parse_recipient_file(filename: str, content: bytes) -> Dict[str, Any]:
    lower_name = filename.lower()
    rows = []

    if lower_name.endswith(".xlsx"):
        df = pd.read_excel(io.BytesIO(content), dtype=str).fillna("")
        df.columns = [str(c).strip().lower() for c in df.columns]
        if "email" not in df.columns:
            raise ValueError("Excel file must include an 'email' column in the header row.")
        for idx, row in df.iterrows():
            row_dict = row.to_dict()
            rows.append({
                "row_num": idx + 2,
                "name": row_dict.get("name", "").strip() or "there",
                "email": row_dict.get("email", "").strip(),
                "extra": {k: v for k, v in row_dict.items() if k not in ("name", "email")},
            })

    elif lower_name.endswith(".txt"):
        lines = content.decode("utf-8", errors="ignore").splitlines()
        for idx, line in enumerate(lines, start=1):
            stripped = line.strip()
            if not stripped:
                continue
            if "," in stripped:
                parts = [p.strip() for p in stripped.split(",", 1)]
                name_val = parts[0] or "there"
                email_val = parts[1]
            else:
                name_val = "there"
                email_val = stripped
            rows.append({
                "row_num": idx,
                "name": name_val,
                "email": email_val,
                "extra": {},
            })
    else:
        raise ValueError("Unsupported file type. Please upload an .xlsx or .txt file.")

    valid_records = []
    issues = []
    seen_emails = set()

    for r in rows:
        email_lower = r["email"].lower()
        if not is_valid_email(email_lower):
            issues.append({"row": r["row_num"], "email": r["email"], "reason": "Invalid email format"})
            continue
        if email_lower in seen_emails:
            issues.append({"row": r["row_num"], "email": r["email"], "reason": "Duplicate email"})
            continue
        seen_emails.add(email_lower)
        valid_records.append({
            "name": r["name"],
            "email": email_lower,
            "extra": r["extra"],
        })

    return {
        "total_rows": len(rows),
        "valid_count": len(valid_records),
        "invalid_count": len(issues),
        "valid_records": valid_records,
        "issues": issues,
    }

def render_template(template: str, name: str, extra: Dict[str, Any] | None = None) -> str:
    result = template.replace("{name}", name or "there")
    if extra:
        for key, val in extra.items():
            result = result.replace(f"{{{key}}}", str(val))
    return result