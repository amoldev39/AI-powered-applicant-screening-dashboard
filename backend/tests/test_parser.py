import os
import pytest
from backend.app.services.parser_service import DocumentParserService

def test_clean_text():
    dirty = "Hello World!  • Skill 1\n\n\n\n• Skill 2"
    cleaned = DocumentParserService.clean_text(dirty)
    assert "Hello World!" in cleaned
    assert "• Skill 1" in cleaned
    assert "\n\n\n\n" not in cleaned

def test_heuristic_extraction():
    sample_text = """
    John Doe
    Email: john.doe@techcorp.com
    Phone: (555) 123-4567
    LinkedIn: linkedin.com/in/johndoe
    
    Summary:
    Experienced Software Engineer with 5+ years of experience in Python, FastAPI, Docker, and PostgreSQL.
    
    Experience:
    Software Engineer - TechCorp (2019 - 2024)
    Built backend services using FastAPI and AWS.
    """
    
    extracted = DocumentParserService.heuristic_extraction(sample_text, "john_doe_resume.pdf")
    
    assert extracted["candidate_name"] == "John Doe"
    assert extracted["email"] == "john.doe@techcorp.com"
    assert extracted["phone"] == "(555) 123-4567"
    assert "Python" in extracted["technical_skills"]
    assert "FastAPI" in extracted["technical_skills"]
    assert extracted["total_experience_years"] >= 5.0
