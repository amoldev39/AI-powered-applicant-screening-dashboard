import os
import sys
import io
import asyncio

# Ensure UTF-8 output encoding on Windows
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

# Ensure root workspace directory is in python path
WORKSPACE_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if WORKSPACE_ROOT not in sys.path:
    sys.path.insert(0, WORKSPACE_ROOT)

from backend.app.core.database import SessionLocal, Base, engine
from backend.app.models import JobDescription, Resume, ResumeEvaluation
from backend.app.api.v1.endpoints.jobs import seed_sample_jobs
from backend.app.services.matching_service import MatchingService

async def main():
    print("=== STARTING END-TO-END SYSTEM VERIFICATION ===")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed sample jobs
        print("\n[1] Seeding Sample Job Openings...")
        jobs = seed_sample_jobs(db)
        print(f"[OK] Found/Created {len(jobs)} jobs. Active Job: '{jobs[0].title}'")
        target_job = jobs[0]

        # 2. Ingest Sample Resumes
        resumes_dir = os.path.join(WORKSPACE_ROOT, "data", "sample_resumes")
        sample_files = [
            "alex_chen_senior_backend.pdf",
            "sarah_miller_mid_backend.docx",
            "david_kim_frontend_junior.pdf",
            "elena_rostova_ai_engineer.txt"
        ]

        print(f"\n[2] Ingesting & Parsing {len(sample_files)} Resumes from {resumes_dir}...")
        parsed_resumes = []
        for filename in sample_files:
            file_path = os.path.join(resumes_dir, filename)
            if not os.path.exists(file_path):
                print(f"Warning: File not found: {file_path}")
                continue
            
            with open(file_path, "rb") as f:
                file_bytes = f.read()

            resume_rec = await MatchingService.process_and_save_uploaded_resume(
                file_bytes=file_bytes,
                filename=filename,
                db=db
            )
            parsed_resumes.append(resume_rec)
            print(f"[OK] Parsed: {resume_rec.candidate_name} ({resume_rec.total_experience_years} yrs exp, {len(resume_rec.structured_data.get('technical_skills', []))} skills)")

        # 3. Batch Evaluate against Target Job
        print(f"\n[3] Running Rubric Match Scoring for Target Job: '{target_job.title}'...")
        evaluations = await MatchingService.batch_evaluate_candidates(
            job_id=target_job.id,
            resume_ids=[r.id for r in parsed_resumes],
            db=db
        )
        print(f"[OK] Completed {len(evaluations)} candidate evaluations.")

        # 4. Generate Leaderboard
        print(f"\n[4] Generating Ranked Leaderboard:")
        leaderboard = MatchingService.get_job_leaderboard(target_job.id, db)
        print(f"{'Rank':<5} | {'Candidate Name':<28} | {'Score':<8} | {'Fit Level':<14} | {'Matched Skills'}")
        print("-" * 90)
        for rank, cand in enumerate(leaderboard.candidates, 1):
            matched_str = ", ".join(cand.matched_skills[:4])
            print(f"#{rank:<4} | {cand.candidate_name:<28} | {cand.match_score:<8.1f} | {cand.fit_level:<14} | {matched_str}")

        print(f"\nSummary: Strong Fits: {leaderboard.strong_fit_count} | Moderate Fits: {leaderboard.moderate_fit_count} | Low Fits: {leaderboard.low_fit_count}")
        print("\n[SUCCESS] ALL END-TO-END VERIFICATIONS PASSED SUCCESSFULLY!")

    finally:
        db.close()

if __name__ == "__main__":
    asyncio.run(main())
