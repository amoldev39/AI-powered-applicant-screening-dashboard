from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.resume import Resume
from backend.app.schemas.career_schema import (
    RoleTaxonomy,
    CareerReadinessReport,
    SingleBulletOptimizeRequest,
    SingleBulletOptimizeResponse
)
from backend.app.services.career_service import career_service

router = APIRouter()

@router.get("/tracks", response_model=List[RoleTaxonomy])
def list_role_taxonomies():
    """Retrieve standard industry role taxonomies and skill benchmarks."""
    return career_service.get_role_taxonomies()

@router.get("/readiness-report/{resume_id}", response_model=CareerReadinessReport)
async def get_candidate_career_readiness(
    resume_id: str,
    db: Session = Depends(get_db)
):
    """
    Generates a comprehensive Multi-Track Career Readiness & Upskilling Report for a candidate resume.
    Includes role benchmarking, Google XYZ bullet rewriting, gap diagnostics, and project blueprints.
    """
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Candidate resume not found")

    try:
        report = await career_service.generate_career_readiness_report(
            resume_data=resume.structured_data or {
                "candidate_name": resume.candidate_name,
                "total_experience_years": resume.total_experience_years,
                "technical_skills": []
            },
            resume_raw_text=resume.raw_text
        )
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Career readiness evaluation failed: {str(e)}")

@router.post("/optimize-bullet", response_model=SingleBulletOptimizeResponse)
async def optimize_bullet_point(
    request: SingleBulletOptimizeRequest
):
    """
    Optimizes a single resume bullet point into high-impact Google XYZ / STAR format.
    """
    try:
        return await career_service.optimize_single_bullet(
            bullet_point=request.bullet_point,
            target_role=request.target_role or "Software Engineer",
            skills_used=request.skills_used or []
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Bullet optimization failed: {str(e)}")
