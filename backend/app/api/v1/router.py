from fastapi import APIRouter
from backend.app.api.v1.endpoints import jobs, resumes, evaluations, analytics, career

api_router = APIRouter()

api_router.include_router(jobs.router, prefix="/jobs", tags=["Job Descriptions"])
api_router.include_router(resumes.router, prefix="/resumes", tags=["Resumes & Candidates"])
api_router.include_router(evaluations.router, prefix="/evaluations", tags=["LLM Evaluations & Matching"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics & Exports"])
api_router.include_router(career.router, prefix="/career", tags=["Career Readiness & Upskilling"])
