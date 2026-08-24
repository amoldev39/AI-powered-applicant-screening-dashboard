import pytest
from backend.app.services.career_service import career_service

def test_get_role_taxonomies():
    taxonomies = career_service.get_role_taxonomies()
    assert len(taxonomies) >= 5
    track_ids = [t.id for t in taxonomies]
    assert "backend_eng" in track_ids
    assert "cloud_devops" in track_ids
    assert "ai_ml_eng" in track_ids

@pytest.mark.asyncio
async def test_career_readiness_report_generation():
    resume_data = {
        "candidate_name": "Alex Chen",
        "total_experience_years": 6.0,
        "technical_skills": ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "Redis"],
        "experience": [
            {
                "title": "Backend Engineer",
                "company": "CloudScale",
                "responsibilities": [
                    "Developed REST APIs using FastAPI and PostgreSQL.",
                    "Implemented Redis caching."
                ]
            }
        ]
    }
    resume_text = "Alex Chen. 6 years experience. Python, FastAPI, PostgreSQL, Docker, AWS, Redis."

    report = await career_service.generate_career_readiness_report(resume_data, resume_text)
    
    assert report.candidate_name == "Alex Chen"
    assert report.primary_track_match.match_score >= 8.0
    assert len(report.multi_track_comparisons) > 0
    assert len(report.bullet_optimizations) > 0
    assert len(report.project_blueprints) > 0
    assert len(report.certification_roadmap) > 0
    assert len(report.tailoring_checklist) > 0

@pytest.mark.asyncio
async def test_single_bullet_optimization():
    bullet = "Built APIs using Python and PostgreSQL."
    opt = await career_service.optimize_single_bullet(bullet, "Senior Backend Engineer")
    
    assert opt.original_bullet == bullet
    assert len(opt.xyz_rewrites) >= 1
    assert "Architected" in opt.suggested_action_verb or "Spearheaded" in opt.suggested_action_verb
    assert len(opt.detected_deficiencies) > 0
