from typing import List
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.schemas.evaluation_schema import (
    EvaluateCandidateRequest,
    BatchEvaluateRequest,
    EvaluationDetailResponse,
    JobLeaderboardResponse,
    CandidateComparisonResponse
)
from backend.app.services.matching_service import MatchingService

router = APIRouter()

class CompareRequest(BaseModel):
    job_id: str
    evaluation_ids: List[str]

@router.post("/evaluate-single", response_model=EvaluationDetailResponse, status_code=status.HTTP_200_OK)
async def evaluate_single(
    request: EvaluateCandidateRequest,
    db: Session = Depends(get_db)
):
    """Evaluates a single candidate resume against a Job Description."""
    try:
        ev = await MatchingService.evaluate_single_candidate(
            job_id=request.job_id,
            resume_id=request.resume_id,
            db=db
        )
        return MatchingService.get_evaluation_detail(ev.id, db)
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Evaluation failed: {str(e)}")

@router.post("/batch-evaluate", response_model=JobLeaderboardResponse)
async def batch_evaluate(
    request: BatchEvaluateRequest,
    db: Session = Depends(get_db)
):
    """
    Evaluates candidate resumes in batch against a Job Description.
    If resume_ids is omitted or empty, all uploaded resumes are evaluated.
    """
    try:
        await MatchingService.batch_evaluate_candidates(
            job_id=request.job_id,
            resume_ids=request.resume_ids,
            db=db
        )
        return MatchingService.get_job_leaderboard(request.job_id, db)
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch evaluation failed: {str(e)}")

@router.get("/job/{job_id}/leaderboard", response_model=JobLeaderboardResponse)
def get_leaderboard(
    job_id: str,
    db: Session = Depends(get_db)
):
    """Retrieves ranked candidate leaderboard for a specific job opening."""
    try:
        return MatchingService.get_job_leaderboard(job_id, db)
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))

@router.get("/{evaluation_id}", response_model=EvaluationDetailResponse)
def get_evaluation(
    evaluation_id: str,
    db: Session = Depends(get_db)
):
    """Retrieves deep-dive evaluation report for a candidate."""
    try:
        return MatchingService.get_evaluation_detail(evaluation_id, db)
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))

@router.post("/compare", response_model=CandidateComparisonResponse)
def compare_candidates(
    request: CompareRequest,
    db: Session = Depends(get_db)
):
    """Side-by-side comparison of 2 or more shortlisted candidates."""
    try:
        return MatchingService.compare_candidates(
            job_id=request.job_id,
            evaluation_ids=request.evaluation_ids,
            db=db
        )
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
