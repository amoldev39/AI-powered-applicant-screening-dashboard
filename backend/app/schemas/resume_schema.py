from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class EducationItem(BaseModel):
    degree: str = Field(description="Degree type e.g. B.S., M.S., Ph.D.")
    institution: str = Field(description="University or institution name")
    field_of_study: Optional[str] = Field(default=None, description="Major or area of study")
    grad_year: Optional[str] = Field(default=None, description="Graduation year or date")

class ExperienceItem(BaseModel):
    company: str = Field(description="Company or organization name")
    title: str = Field(description="Job title or role")
    duration: Optional[str] = Field(default=None, description="Duration of employment e.g. 2021 - 2024")
    responsibilities: List[str] = Field(default_factory=list, description="Key duties and achievements")
    technologies_used: List[str] = Field(default_factory=list, description="Tech stack used in this role")

class ProjectItem(BaseModel):
    name: str = Field(description="Project title")
    description: Optional[str] = Field(default=None, description="Brief project overview")
    technologies: List[str] = Field(default_factory=list, description="Tech stack used")

class ParsedResumeSchema(BaseModel):
    candidate_name: str = Field(default="Candidate", description="Full name of candidate")
    email: Optional[str] = Field(default=None, description="Email address")
    phone: Optional[str] = Field(default=None, description="Phone number")
    location: Optional[str] = Field(default=None, description="Location/City/Country")
    linkedin_url: Optional[str] = Field(default=None, description="LinkedIn profile URL")
    github_url: Optional[str] = Field(default=None, description="GitHub profile URL")
    summary: str = Field(default="", description="Professional summary or bio")
    total_experience_years: float = Field(default=0.0, description="Estimated total years of relevant work experience")
    technical_skills: List[str] = Field(default_factory=list, description="Technical skills, languages, tools, frameworks")
    soft_skills: List[str] = Field(default_factory=list, description="Interpersonal and soft skills")
    domain_expertise: List[str] = Field(default_factory=list, description="Industry domains e.g. FinTech, Healthcare, E-Commerce")
    education: List[EducationItem] = Field(default_factory=list, description="Educational background")
    experience: List[ExperienceItem] = Field(default_factory=list, description="Work history")
    projects: List[ProjectItem] = Field(default_factory=list, description="Notable projects")
    certifications: List[str] = Field(default_factory=list, description="Certifications and licenses")

class ResumeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    candidate_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    total_experience_years: float
    file_name: str
    file_type: str
    structured_data: Dict[str, Any]
    created_at: datetime

class ResumeUploadResponse(BaseModel):
    message: str
    uploaded_count: int
    resumes: List[ResumeResponse]
