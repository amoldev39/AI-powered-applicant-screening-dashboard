import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.app.core.database import get_db
from backend.app.models.job import JobDescription
from backend.app.models.evaluation import ResumeEvaluation
from backend.app.schemas.job_schema import JobCreate, JobUpdate, JobResponse

router = APIRouter()

SAMPLE_JOBS = [
    {
        "title": "Senior Backend Python Engineer",
        "department": "Platform Engineering",
        "location": "Remote (US/Global)",
        "employment_type": "Full-time",
        "min_experience_years": 4.0,
        "required_skills": ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "Kubernetes"],
        "preferred_skills": ["Redis", "gRPC", "Terraform", "CI/CD", "Microservices"],
        "raw_description": """We are looking for a Senior Backend Python Engineer to design, build, and scale our core high-throughput microservices.
Key Responsibilities:
- Architect, build, and maintain mission-critical RESTful and gRPC APIs using Python and FastAPI.
- Optimize PostgreSQL database schemas, indexing, and query performance under high concurrency.
- Deploy and orchestrate containerized applications on AWS using Docker and Kubernetes.
- Implement caching strategies with Redis and asynchronous messaging queues.
Requirements:
- 4+ years of professional backend software development experience in Python.
- Strong hands-on experience with FastAPI, Django, or Flask.
- Solid experience with relational databases (PostgreSQL, MySQL) and ORMs (SQLAlchemy).
- Proficiency with Docker, Kubernetes, and Cloud infrastructure (AWS/GCP)."""
    },
    {
        "title": "Fullstack AI & React Developer",
        "department": "Product Innovation",
        "location": "San Francisco, CA / Remote",
        "employment_type": "Full-time",
        "min_experience_years": 3.0,
        "required_skills": ["React", "TypeScript", "Next.js", "Python", "FastAPI", "Tailwind CSS"],
        "preferred_skills": ["OpenAI API", "LangChain", "Vector Databases", "GraphQL"],
        "raw_description": """Join our fast-growing team building next-generation AI-powered products.
Key Responsibilities:
- Build responsive, accessible, and delightful web user interfaces using React, Next.js, and Tailwind CSS.
- Integrate LLM APIs (OpenAI, Gemini, Anthropic) into interactive web workflows.
- Develop backend API services using Python (FastAPI) or Node.js.
Requirements:
- 3+ years of web application development experience.
- Deep proficiency in TypeScript, React, and modern UI component frameworks.
- Familiarity with Prompt Engineering, LLM integrations, and modern fullstack patterns."""
    },
    {
        "title": "Machine Learning Engineer (NLP / LLMs)",
        "department": "AI Research & Development",
        "location": "Hybrid (New York, NY)",
        "employment_type": "Full-time",
        "min_experience_years": 3.0,
        "required_skills": ["Python", "PyTorch", "Transformers", "NLP", "Machine Learning", "Docker"],
        "preferred_skills": ["vLLM", "Hugging Face", "MLflow", "Kubernetes", "CUDA", "Fine-tuning"],
        "raw_description": """Seeking a talented Machine Learning Engineer to fine-tune, evaluate, and deploy Large Language Models (LLMs) and NLP pipelines.
Requirements:
- 3+ years of applied Machine Learning / NLP experience with Python and PyTorch.
- Strong expertise with Hugging Face Transformers, LLM fine-tuning (LoRA/QLoRA), and retrieval-augmented generation (RAG).
- Experience deploying ML models into high-throughput production environments with Docker and FastAPI."""
    }
]

@router.post("/", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(job_in: JobCreate, db: Session = Depends(get_db)):
    """Create a new Job Description."""
    db_job = JobDescription(
        id=str(uuid.uuid4()),
        title=job_in.title,
        department=job_in.department,
        location=job_in.location,
        employment_type=job_in.employment_type,
        min_experience_years=job_in.min_experience_years,
        required_skills=job_in.required_skills,
        preferred_skills=job_in.preferred_skills,
        raw_description=job_in.raw_description
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    db_job.candidate_count = 0
    return db_job

@router.get("/", response_model=List[JobResponse])
def list_jobs(db: Session = Depends(get_db)):
    """List all Job Descriptions with candidate evaluation counts."""
    jobs = db.query(JobDescription).order_by(JobDescription.created_at.desc()).all()
    
    # Attach candidate counts
    for j in jobs:
        count = db.query(func.count(ResumeEvaluation.id)).filter(ResumeEvaluation.job_id == j.id).scalar()
        j.candidate_count = count or 0
        
    return jobs

@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: str, db: Session = Depends(get_db)):
    """Get Job Description details by ID."""
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job Description not found")
    
    count = db.query(func.count(ResumeEvaluation.id)).filter(ResumeEvaluation.job_id == job.id).scalar()
    job.candidate_count = count or 0
    return job

@router.put("/{job_id}", response_model=JobResponse)
def update_job(job_id: str, job_in: JobUpdate, db: Session = Depends(get_db)):
    """Update a Job Description."""
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job Description not found")
    
    update_data = job_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(job, field, value)
        
    db.commit()
    db.refresh(job)
    return job

@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(job_id: str, db: Session = Depends(get_db)):
    """Delete a Job Description and associated evaluations."""
    job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job Description not found")
    
    db.delete(job)
    db.commit()
    return None

@router.post("/seed-sample-jobs", response_model=List[JobResponse])
def seed_sample_jobs(db: Session = Depends(get_db)):
    """Seeds default realistic job descriptions if none exist."""
    existing_count = db.query(JobDescription).count()
    if existing_count > 0:
        jobs = db.query(JobDescription).all()
        for j in jobs:
            j.candidate_count = db.query(func.count(ResumeEvaluation.id)).filter(ResumeEvaluation.job_id == j.id).scalar() or 0
        return jobs

    created = []
    for sample in SAMPLE_JOBS:
        db_job = JobDescription(
            id=str(uuid.uuid4()),
            **sample
        )
        db.add(db_job)
        created.append(db_job)
    
    db.commit()
    for j in created:
        db.refresh(j)
        j.candidate_count = 0
    return created
