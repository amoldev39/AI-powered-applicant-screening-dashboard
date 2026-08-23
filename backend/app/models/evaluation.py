import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Text, JSON, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class ResumeEvaluation(Base):
    __tablename__ = "resume_evaluations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    job_id = Column(String(36), ForeignKey("job_descriptions.id", ondelete="CASCADE"), nullable=False, index=True)
    resume_id = Column(String(36), ForeignKey("resumes.id", ondelete="CASCADE"), nullable=False, index=True)
    
    match_score = Column(Float, nullable=False) # Scale 1 - 10
    match_percentage = Column(Float, nullable=False) # Scale 0 - 100%
    fit_level = Column(String(50), nullable=False) # STRONG_FIT, MODERATE_FIT, LOW_FIT
    
    technical_score = Column(Float, default=0.0) # 1 - 10
    experience_score = Column(Float, default=0.0) # 1 - 10
    education_score = Column(Float, default=0.0) # 1 - 10
    
    executive_summary = Column(Text, nullable=False)
    justification = Column(Text, nullable=False)
    
    matched_skills = Column(JSON, default=list)
    missing_critical_skills = Column(JSON, default=list)
    bonus_skills = Column(JSON, default=list)
    strengths = Column(JSON, default=list)
    red_flags = Column(JSON, default=list)
    interview_questions = Column(JSON, default=list)
    
    evaluated_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    job = relationship("JobDescription", back_populates="evaluations")
    resume = relationship("Resume", back_populates="evaluations")
