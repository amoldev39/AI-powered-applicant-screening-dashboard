import pytest
from backend.app.services.llm_service import llm_service

def test_llm_status():
    status = llm_service.get_status()
    assert "active_provider" in status
    assert "model_in_use" in status

def test_normalize_evaluation_result():
    raw_eval = {
        "match_score": 8.7,
        "match_percentage": 87.0,
        "fit_level": "STRONG_FIT",
        "technical_score": 9.0,
        "experience_score": 8.5,
        "executive_summary": "Strong candidate with comprehensive stack coverage.",
        "justification": "Candidate has 5 years experience matching FastAPI and PostgreSQL.",
        "matched_skills": ["Python", "FastAPI", "PostgreSQL"],
        "missing_critical_skills": ["Kubernetes"],
        "strengths": ["Strong FastAPI experience"],
        "red_flags": [],
        "interview_questions": ["How do you handle async database queries in FastAPI?"]
    }
    
    normalized = llm_service._normalize_evaluation_result(raw_eval)
    assert normalized["match_score"] == 8.7
    assert normalized["fit_level"] == "STRONG_FIT"
    assert "Python" in normalized["matched_skills"]
    assert len(normalized["interview_questions"]) > 0

def test_heuristic_evaluate_match():
    job_data = {
        "title": "Backend Python Developer",
        "min_experience_years": 3.0,
        "required_skills": ["Python", "FastAPI", "Docker", "PostgreSQL"],
        "preferred_skills": ["Redis", "Kubernetes"],
        "raw_description": "We need a Python developer with FastAPI and PostgreSQL experience."
    }
    
    resume_data = {
        "candidate_name": "Alice Smith",
        "total_experience_years": 4.0,
        "technical_skills": ["Python", "FastAPI", "Docker", "PostgreSQL", "Redis", "Git"],
        "education": [{"degree": "B.S. in CS"}],
        "experience": []
    }
    
    resume_text = "Alice Smith. 4 years of experience with Python, FastAPI, Docker, PostgreSQL, Redis."
    
    eval_result = llm_service._heuristic_evaluate_match(job_data, resume_data, resume_text)
    
    assert eval_result["match_score"] >= 8.0
    assert eval_result["fit_level"] == "STRONG_FIT"
    assert "FastAPI" in eval_result["matched_skills"]
    assert "PostgreSQL" in eval_result["matched_skills"]
    assert len(eval_result["strengths"]) > 0
    assert len(eval_result["interview_questions"]) > 0
