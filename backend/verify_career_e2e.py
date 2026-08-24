import os
import sys
import asyncio

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

WORKSPACE_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if WORKSPACE_ROOT not in sys.path:
    sys.path.insert(0, WORKSPACE_ROOT)

from backend.app.core.database import SessionLocal, Base, engine
from backend.app.models import Resume
from backend.app.services.matching_service import MatchingService
from backend.app.services.career_service import career_service

async def main():
    print("=== STARTING CAREER-READINESS E2E VERIFICATION ===")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check resumes
        resumes = db.query(Resume).all()
        if not resumes:
            print("Indexing sample resume for test...")
            sample_path = os.path.join(WORKSPACE_ROOT, "data", "sample_resumes", "alex_chen_senior_backend.pdf")
            with open(sample_path, "rb") as f:
                r = await MatchingService.process_and_save_uploaded_resume(f.read(), "alex_chen_senior_backend.pdf", db)
                resumes = [r]

        target_resume = resumes[0]
        print(f"\n[1] Running Multi-Track Career Readiness for: '{target_resume.candidate_name}' ({target_resume.total_experience_years} yrs exp)")
        
        report = await career_service.generate_career_readiness_report(
            resume_data=target_resume.structured_data or {},
            resume_raw_text=target_resume.raw_text
        )

        print(f"\n[2] Primary Match: {report.primary_track_match.track_title} ({report.primary_track_match.match_score}/10, {report.primary_track_match.fit_level})")
        print(f"    Matched Skills: {', '.join(report.primary_track_match.matched_skills[:5])}")
        print(f"    High-Demand Gaps: {', '.join(report.primary_track_match.missing_high_demand_skills[:3]) or 'None'}")

        print(f"\n[3] Multi-Track Compatibility Matrix:")
        for t in report.multi_track_comparisons:
            print(f"    • {t.track_title:<32} | Score: {t.match_score:<4.1f} | {t.fit_level:<14}")

        print(f"\n[4] Google XYZ Bullet Optimizations ({len(report.bullet_optimizations)} analyzed):")
        for idx, opt in enumerate(report.bullet_optimizations[:2], 1):
            print(f"    Original #{idx}: {opt.original_bullet}")
            print(f"    XYZ Rewrite : {opt.xyz_rewrites[0]}")

        print(f"\n[5] Portfolio Project Blueprints ({len(report.project_blueprints)} generated):")
        for bp in report.project_blueprints:
            print(f"    • Project: {bp.project_title}")
            print(f"      Missing Stack Covered: {', '.join(bp.targeted_missing_skills)}")

        print("\n[SUCCESS] CAREER-READINESS PIPELINE VERIFIED SUCCESSFULLY!")

    finally:
        db.close()

if __name__ == "__main__":
    asyncio.run(main())
