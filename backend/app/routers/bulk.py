import json
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, BackgroundTasks, HTTPException
from fastapi.responses import PlainTextResponse
from app.utils.file_parser import parse_recipient_file
from app.services.bulk_service import (
    create_bulk_job,
    execute_bulk_job,
    get_bulk_job_status,
    export_bulk_report_csv,
)

router = APIRouter(prefix="/api/bulk", tags=["Bulk Mail"])

@router.post("/validate")
async def validate_bulk_upload(file: UploadFile = File(...)):
    try:
        content = await file.read()
        parsed = parse_recipient_file(file.filename, content)
        return {"file_name": file.filename, **parsed}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/start")
def start_bulk_send(
    background_tasks: BackgroundTasks,
    file_name: str = Form(...),
    subject_template: str = Form(...),
    body_template: str = Form(...),
    records_json: str = Form(...),
    scheduled_time: Optional[str] = Form(None),
):
    valid_records = json.loads(records_json)
    if not valid_records:
        raise HTTPException(status_code=400, detail="No valid recipients to send to.")

    job_id = create_bulk_job(file_name, subject_template, body_template, valid_records, scheduled_time)
    if not scheduled_time:
        background_tasks.add_task(execute_bulk_job, job_id)
        return {"job_id": job_id, "message": f"Started sending to {len(valid_records)} recipients."}
    return {"job_id": job_id, "message": f"Bulk campaign scheduled for {scheduled_time}."}

@router.get("/status/{job_id}")
def bulk_status(job_id: int):
    return get_bulk_job_status(job_id)

@router.get("/report/{job_id}.csv", response_class=PlainTextResponse)
def download_bulk_csv(job_id: int):
    csv_text = export_bulk_report_csv(job_id)
    return PlainTextResponse(
        content=csv_text,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=bulk_report_{job_id}.csv"},
    )