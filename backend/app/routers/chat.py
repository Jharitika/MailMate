
import json
import uuid

from typing import List, Dict, Optional

from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel, Field

from app.agent.email_agent import run_chat_turn
from app.database import db_cursor
from app.utils.file_parser import parse_recipient_file


router = APIRouter(prefix="/api/chat", tags=["Chat"])


class ChatRequest(BaseModel):
    message: str
    history: List[Dict[str, str]] = Field(default_factory=list)
    bulk_upload_id: Optional[str] = None


@router.post("/upload-bulk")
async def upload_chat_bulk_file(file: UploadFile = File(...)):
    """
    Upload and validate an Excel or text recipient file for AI chat.
    Stores validated records in MySQL and returns a unique upload ID.
    """
    try:
        if not file.filename:
            raise HTTPException(status_code=400, detail="No filename provided.")

        content = await file.read()

        if not content:
            raise HTTPException(status_code=400, detail="The uploaded file is empty.")

        parsed = parse_recipient_file(file.filename, content)

        if parsed["valid_count"] == 0:
            raise HTTPException(
                status_code=400,
                detail={
                    "message": "No valid email recipients found.",
                    "issues": parsed["issues"],
                    "total_rows": parsed["total_rows"],
                },
            )

        upload_id = str(uuid.uuid4())

        with db_cursor() as cur:
            cur.execute(
                """
                INSERT INTO chat_bulk_uploads (
                    id,
                    file_name,
                    valid_records_json,
                    issues_json,
                    total_rows,
                    valid_count,
                    invalid_count,
                    status
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, 'Uploaded')
                """,
                (
                    upload_id,
                    file.filename,
                    json.dumps(parsed["valid_records"]),
                    json.dumps(parsed["issues"]),
                    parsed["total_rows"],
                    parsed["valid_count"],
                    parsed["invalid_count"],
                ),
            )

        return {
            "upload_id": upload_id,
            "file_name": file.filename,
            "total_rows": parsed["total_rows"],
            "valid_count": parsed["valid_count"],
            "invalid_count": parsed["invalid_count"],
            "issues": parsed["issues"],
            "message": (
                f"Validated {parsed['valid_count']} recipients. "
                f"{parsed['invalid_count']} invalid or duplicate rows skipped."
            ),
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("")
async def chat_with_agent(req: ChatRequest):
    try:
        message = req.message

        # Pass the validated upload reference to the agent.
        if req.bulk_upload_id:
            message += (
                "\n\nValidated bulk recipient upload context:\n"
                f"upload_id: {req.bulk_upload_id}\n"
                "Use this upload only if the user requests a bulk campaign. "
                "Do not invent or modify the recipient list."
            )

        return await run_chat_turn(message, req.history)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
