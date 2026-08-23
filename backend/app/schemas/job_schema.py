from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class JobCreate(BaseModel):
    title: str = Field(..., description="Job Title e.g. Senior Backend Engineer")
    department: Optional[str] = Field(default="Engineering", description="Department")
    location: Optional[str] = Field(default="Remote", description="Location / Workplace type")
    employment_type: Optional[str] = Field(default="Full-time", description="Full-time, Contract, etc.")
    min_experience_years: Optional[float] = Field(default=0.0, description="Minimum years of experience")
    required_skills: List[str] = Field(default_factory=list, description="Must-have skills")
    preferred_skills: List[str] = Field(default_factory=list, description="Good-to-have skills")
    raw_description: str = Field(..., description="Full text job description")

class JobUpdate(BaseModel):
    title: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    min_experience_years: Optional[float] = None
    required_skills: Optional[List[str]] = None
    preferred_skills: Optional[List[str]] = None
    raw_description: Optional[str] = None

class JobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    department: str
    location: str
    employment_type: str
    min_experience_years: float
    required_skills: List[str]
    preferred_skills: List[str]
    raw_description: str
    created_at: datetime
    updated_at: datetime
    candidate_count: Optional[int] = 0
