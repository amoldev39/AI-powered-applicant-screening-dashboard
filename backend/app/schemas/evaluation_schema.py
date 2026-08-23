from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class EvaluationResultSchema(BaseModel):
    match_score: float = Field(..., ge=1.0, le=10.0, description="Overall match score on a 1.0 - 10.0 scale")
    match_percentage: float = Field(..., ge=0.0, le=100.0, description="Match score expressed as 0 - 100%")
    fit_level: str = Field(..., description="STRONG_FIT, MODERATE_FIT, or LOW_FIT")
    
    technical_score: float = Field(default=5.0, ge=1.0, le=10.0, description="Hard skills & tech stack alignment (1-10)")
    experience_score: float = Field(default=5.0, ge=1.0, le=10.0, description="Seniority, depth & relevance of past experience (1-10)")
    education_score: float = Field(default=5.0, ge=1.0, le=10.0, description="Education, certifications & domain fit (1-10)")
    
    executive_summary: str = Field(..., description="Concise 2-3 sentence overview of candidate suitability")
    justification: str = Field(..., description="Detailed analytical justification for the score")
    
    matched_skills: List[str] = Field(default_factory=list, description="Skills present in both JD and candidate resume")
    missing_critical_skills: List[str] = Field(default_factory=list, description="Mandatory skills from JD absent in resume")
    bonus_skills: List[str] = Field(default_factory=list, description="Valuable bonus or adjacent skills found in resume")
    
    strengths: List[str] = Field(default_factory=list, description="Top positive highlights & differentiators")
    red_flags: List[str] = Field(default_factory=list, description="Potential risks, gaps, or concerns")
    interview_questions: List[str] = Field(default_factory=list, description="Tailored deep-dive interview questions for this candidate")

class EvaluateCandidateRequest(BaseModel):
    job_id: str
    resume_id: str

class BatchEvaluateRequest(BaseModel):
    job_id: str
    resume_ids: Optional[List[str]] = None # If None, evaluates all uploaded resumes

class EvaluationDetailResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    job_id: str
    resume_id: str
    candidate_name: str
    candidate_email: Optional[str] = None
    candidate_phone: Optional[str] = None
    candidate_experience_years: float
    job_title: str
    
    match_score: float
    match_percentage: float
    fit_level: str
    technical_score: float
    experience_score: float
    education_score: float
    
    executive_summary: str
    justification: str
    matched_skills: List[str]
    missing_critical_skills: List[str]
    bonus_skills: List[str]
    strengths: List[str]
    red_flags: List[str]
    interview_questions: List[str]
    
    structured_data: Optional[Dict[str, Any]] = None
    evaluated_at: datetime

class LeaderboardItemResponse(BaseModel):
    evaluation_id: str
    resume_id: str
    candidate_name: str
    email: Optional[str] = None
    total_experience_years: float
    match_score: float
    match_percentage: float
    fit_level: str
    technical_score: float
    experience_score: float
    education_score: float
    matched_skills: List[str]
    missing_critical_skills: List[str]
    executive_summary: str
    evaluated_at: datetime

class JobLeaderboardResponse(BaseModel):
    job_id: str
    job_title: str
    total_evaluated: int
    strong_fit_count: int
    moderate_fit_count: int
    low_fit_count: int
    candidates: List[LeaderboardItemResponse]

class CandidateComparisonResponse(BaseModel):
    job_id: str
    job_title: str
    required_skills: List[str]
    candidates: List[EvaluationDetailResponse]
