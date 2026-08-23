import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Text, JSON, DateTime
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

class JobDescription(Base):
    __tablename__ = "job_descriptions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False, index=True)
    department = Column(String(100), default="Engineering")
    location = Column(String(100), default="Remote / Hybrid")
    employment_type = Column(String(50), default="Full-time")
    min_experience_years = Column(Float, default=0.0)
    required_skills = Column(JSON, default=list)
    preferred_skills = Column(JSON, default=list)
    raw_description = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    evaluations = relationship("ResumeEvaluation", back_populates="job", cascade="all, delete-orphan")
