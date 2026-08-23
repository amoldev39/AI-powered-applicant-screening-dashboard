import io
import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.core.database import Base, engine

# Ensure tables exist for tests
Base.metadata.create_all(bind=engine)

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_create_and_list_jobs():
    job_payload = {
        "title": "Fullstack Test Engineer",
        "department": "QA & Automation",
        "location": "Remote",
        "employment_type": "Full-time",
        "min_experience_years": 2.0,
        "required_skills": ["Python", "Playwright", "FastAPI"],
        "preferred_skills": ["Docker", "CI/CD"],
        "raw_description": "Looking for a QA Automation Engineer proficient in Python and Playwright."
    }
    
    # Create Job
    post_res = client.post("/api/v1/jobs/", json=job_payload)
    assert post_res.status_code == 201
    job_data = post_res.json()
    assert job_data["title"] == "Fullstack Test Engineer"
    job_id = job_data["id"]

    # List Jobs
    get_res = client.get("/api/v1/jobs/")
    assert get_res.status_code == 200
    jobs = get_res.json()
    assert any(j["id"] == job_id for j in jobs)

def test_upload_resume_and_evaluate():
    # 1. Create a Job
    job_payload = {
        "title": "Backend API Developer",
        "department": "Platform",
        "min_experience_years": 3.0,
        "required_skills": ["Python", "FastAPI", "SQLAlchemy"],
        "preferred_skills": ["Docker", "Redis"],
        "raw_description": "We need an API developer with Python and FastAPI skills."
    }
    job_res = client.post("/api/v1/jobs/", json=job_payload)
    job_id = job_res.json()["id"]

    # 2. Upload a sample text resume
    sample_resume_content = b"""
    Jane Developer
    Email: jane.dev@example.com
    Phone: (555) 987-6543
    
    Summary:
    Backend Engineer with 4 years of hands-on experience developing REST APIs in Python using FastAPI and SQLAlchemy.
    
    Technical Skills:
    Python, FastAPI, SQLAlchemy, Docker, PostgreSQL, Redis, Git
    
    Experience:
    Backend Engineer - AppWorks (2020 - 2024)
    - Developed microservices with FastAPI and PostgreSQL.
    """
    
    files = [
        ("files", ("jane_developer_resume.txt", io.BytesIO(sample_resume_content), "text/plain"))
    ]
    
    upload_res = client.post("/api/v1/resumes/upload", files=files)
    assert upload_res.status_code == 201
    upload_data = upload_res.json()
    assert upload_data["uploaded_count"] >= 1
    resume_id = upload_data["resumes"][0]["id"]

    # 3. Evaluate Single Candidate
    eval_payload = {
        "job_id": job_id,
        "resume_id": resume_id
    }
    eval_res = client.post("/api/v1/evaluations/evaluate-single", json=eval_payload)
    assert eval_res.status_code == 200
    eval_data = eval_res.json()
    assert eval_data["match_score"] > 0
    assert "Python" in eval_data["matched_skills"]

    # 4. Check Leaderboard
    leaderboard_res = client.get(f"/api/v1/evaluations/job/{job_id}/leaderboard")
    assert leaderboard_res.status_code == 200
    leaderboard = leaderboard_res.json()
    assert leaderboard["total_evaluated"] >= 1

    # 5. Check CSV Export
    csv_res = client.get(f"/api/v1/analytics/export/{job_id}/csv")
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
