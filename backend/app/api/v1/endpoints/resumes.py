import os
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.resume import Resume
from backend.app.schemas.resume_schema import ResumeResponse, ResumeUploadResponse
from backend.app.services.matching_service import MatchingService

router = APIRouter()

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}

@router.post("/upload", response_model=ResumeUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_resumes(
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload one or multiple resumes (.pdf, .docx, .txt).
    Extracts text, normalizes data with LLM, and persists in database.
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files provided for upload.")

    processed_resumes = []
    
    for file in files:
        filename = file.filename or "resume.pdf"
        ext = os.path.splitext(filename)[1].lower()
        
        if ext not in ALLOWED_EXTENSIONS:
            # Skip unsupported formats gracefully
            continue
        
        file_bytes = await file.read()
        if not file_bytes:
            continue

        try:
            resume_record = await MatchingService.process_and_save_uploaded_resume(
                file_bytes=file_bytes,
                filename=filename,
                db=db
            )
            processed_resumes.append(resume_record)
        except Exception as e:
            # Continue processing others even if one file is corrupt
            continue

    if not processed_resumes:
        raise HTTPException(status_code=400, detail="Could not process any of the uploaded files. Check formats.")

    return ResumeUploadResponse(
        message=f"Successfully processed and indexed {len(processed_resumes)} resume(s).",
        uploaded_count=len(processed_resumes),
        resumes=[ResumeResponse.model_validate(r) for r in processed_resumes]
    )

@router.get("/", response_model=List[ResumeResponse])
def list_resumes(db: Session = Depends(get_db)):
    """List all parsed candidate resumes."""
    resumes = db.query(Resume).order_by(Resume.created_at.desc()).all()
    return [ResumeResponse.model_validate(r) for r in resumes]

@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(resume_id: str, db: Session = Depends(get_db)):
    """Get single candidate resume with structured information."""
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return ResumeResponse.model_validate(resume)

@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(resume_id: str, db: Session = Depends(get_db)):
    """Delete a resume and its stored file."""
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # Remove physical file if present
    if resume.file_path and os.path.exists(resume.file_path):
        try:
            os.remove(resume.file_path)
        except:
            pass
            
    db.delete(resume)
    db.commit()
    return None
