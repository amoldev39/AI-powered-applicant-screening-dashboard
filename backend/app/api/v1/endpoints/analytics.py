import io
import csv
import json
from typing import Optional, Dict, Any
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.app.core.database import get_db
from backend.app.models.job import JobDescription
from backend.app.models.resume import Resume
from backend.app.models.evaluation import ResumeEvaluation
from backend.app.services.llm_service import llm_service

router = APIRouter()

class LLMConfigRequest(BaseModel):
    gemini_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None
    preferred_provider: Optional[str] = None

@router.get("/stats")
def get_system_stats(db: Session = Depends(get_db)):
    """Retrieves top-level ATS overview statistics."""
    total_jobs = db.query(JobDescription).count()
    total_resumes = db.query(Resume).count()
    total_evaluations = db.query(ResumeEvaluation).count()
    
    avg_score = db.query(func.avg(ResumeEvaluation.match_score)).scalar() or 0.0
    
    strong_count = db.query(ResumeEvaluation).filter(ResumeEvaluation.fit_level == "STRONG_FIT").count()
    moderate_count = db.query(ResumeEvaluation).filter(ResumeEvaluation.fit_level == "MODERATE_FIT").count()
    low_count = db.query(ResumeEvaluation).filter(ResumeEvaluation.fit_level == "LOW_FIT").count()

    return {
        "total_jobs": total_jobs,
        "total_resumes": total_resumes,
        "total_evaluations": total_evaluations,
        "average_match_score": round(float(avg_score), 1),
        "fit_distribution": {
            "strong_fit": strong_count,
            "moderate_fit": moderate_count,
            "low_fit": low_count
        }
    }

@router.get("/llm/status")
def get_llm_status():
    """Returns active LLM backend and connectivity."""
    return llm_service.get_status()

@router.post("/llm/config")
def update_llm_config(config: LLMConfigRequest):
    """Dynamically configure LLM API keys or provider preference."""
    llm_service.update_keys(
        gemini_key=config.gemini_api_key,
        openai_key=config.openai_api_key
    )
    return {
        "message": "LLM Configuration updated successfully",
        "status": llm_service.get_status()
    }

@router.get("/export/{job_id}/csv")
def export_leaderboard_csv(job_id: str, db: Session = Depends(get_db)):
    """Exports shortlisted candidate evaluations to CSV format."""
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    evaluations = (
        db.query(ResumeEvaluation)
        .filter(ResumeEvaluation.job_id == job_id)
        .order_by(ResumeEvaluation.match_score.desc())
        .all()
    )

    output = io.StringIO()
    writer = csv.writer(output)

    # Header
    writer.writerow([
        "Rank", "Candidate Name", "Email", "Experience (Years)",
        "Match Score (1-10)", "Match %", "Fit Level",
        "Technical Score", "Experience Score", "Education Score",
        "Matched Skills", "Missing Skills", "Executive Summary", "Justification"
    ])

    for rank, ev in enumerate(evaluations, 1):
        resume = ev.resume
        writer.writerow([
            rank,
            resume.candidate_name if resume else "N/A",
            resume.email if resume else "N/A",
            resume.total_experience_years if resume else 0,
            ev.match_score,
            f"{ev.match_percentage}%",
            ev.fit_level,
            ev.technical_score,
            ev.experience_score,
            ev.education_score,
            "; ".join(ev.matched_skills or []),
            "; ".join(ev.missing_critical_skills or []),
            ev.executive_summary,
            ev.justification
        ])

    output.seek(0)
    filename = f"ATS_Shortlist_{job.title.replace(' ', '_')}.csv"
    
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/export/{job_id}/json")
def export_leaderboard_json(job_id: str, db: Session = Depends(get_db)):
    """Exports candidate evaluations to structured JSON report."""
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    evaluations = (
        db.query(ResumeEvaluation)
        .filter(ResumeEvaluation.job_id == job_id)
        .order_by(ResumeEvaluation.match_score.desc())
        .all()
    )

    data = {
        "job_title": job.title,
        "department": job.department,
        "min_experience_years": job.min_experience_years,
        "required_skills": job.required_skills,
        "total_candidates": len(evaluations),
        "candidates": [
            {
                "candidate_name": ev.resume.candidate_name if ev.resume else "N/A",
                "email": ev.resume.email if ev.resume else None,
                "experience_years": ev.resume.total_experience_years if ev.resume else 0,
                "match_score": ev.match_score,
                "match_percentage": ev.match_percentage,
                "fit_level": ev.fit_level,
                "technical_score": ev.technical_score,
                "experience_score": ev.experience_score,
                "education_score": ev.education_score,
                "matched_skills": ev.matched_skills,
                "missing_critical_skills": ev.missing_critical_skills,
                "executive_summary": ev.executive_summary,
                "justification": ev.justification,
                "interview_questions": ev.interview_questions
            }
            for ev in evaluations
        ]
    }

    return Response(
        content=json.dumps(data, indent=2),
        media_type="application/json",
        headers={"Content-Disposition": f"attachment; filename=ATS_{job.title.replace(' ', '_')}.json"}
    )
