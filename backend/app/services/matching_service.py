import os
import uuid
import logging
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from backend.app.core.config import settings
from backend.app.models.job import JobDescription
from backend.app.models.resume import Resume
from backend.app.models.evaluation import ResumeEvaluation
from backend.app.services.parser_service import DocumentParserService
from backend.app.services.llm_service import llm_service
from backend.app.schemas.evaluation_schema import (
    JobLeaderboardResponse,
    LeaderboardItemResponse,
    EvaluationDetailResponse,
    CandidateComparisonResponse
)

logger = logging.getLogger("ats.matching_service")

class MatchingService:
    @staticmethod
    async def process_and_save_uploaded_resume(
        file_bytes: bytes,
        filename: str,
        db: Session
    ) -> Resume:
        """Saves uploaded resume to disk, extracts text, structures data via LLM, and persists in DB."""
        file_ext = os.path.splitext(filename)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}_{filename}"
        save_path = os.path.join(settings.UPLOAD_DIR, unique_filename)

        with open(save_path, "wb") as f:
            f.write(file_bytes)

        # 1. Document Text Extraction
        clean_text, detected_type = DocumentParserService.parse_file(save_path)

        # 2. LLM / Heuristic Structured Data Extraction
        structured_data = await llm_service.extract_resume_structured_data(clean_text, filename)

        # 3. Create Resume Database Record
        resume_record = Resume(
            id=str(uuid.uuid4()),
            candidate_name=structured_data.get("candidate_name", "Candidate"),
            email=structured_data.get("email"),
            phone=structured_data.get("phone"),
            linkedin_url=structured_data.get("linkedin_url"),
            github_url=structured_data.get("github_url"),
            total_experience_years=float(structured_data.get("total_experience_years", 0.0)),
            file_name=filename,
            file_path=save_path,
            file_type=detected_type,
            raw_text=clean_text,
            structured_data=structured_data
        )

        db.add(resume_record)
        db.commit()
        db.refresh(resume_record)
        return resume_record

    @staticmethod
    async def evaluate_single_candidate(
        job_id: str,
        resume_id: str,
        db: Session
    ) -> ResumeEvaluation:
        """Evaluates a single candidate resume against a Job Description."""
        job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
        if not job:
            raise ValueError(f"Job Description with ID {job_id} not found.")

        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise ValueError(f"Resume with ID {resume_id} not found.")

        job_data = {
            "title": job.title,
            "department": job.department,
            "min_experience_years": job.min_experience_years,
            "required_skills": job.required_skills or [],
            "preferred_skills": job.preferred_skills or [],
            "raw_description": job.raw_description
        }

        eval_result = await llm_service.evaluate_candidate_against_job(
            job_data=job_data,
            resume_data=resume.structured_data or {},
            resume_raw_text=resume.raw_text
        )

        # Check if evaluation already exists, update or create
        existing_eval = db.query(ResumeEvaluation).filter(
            ResumeEvaluation.job_id == job_id,
            ResumeEvaluation.resume_id == resume_id
        ).first()

        if existing_eval:
            for key, val in eval_result.items():
                setattr(existing_eval, key, val)
            db.commit()
            db.refresh(existing_eval)
            return existing_eval
        else:
            new_eval = ResumeEvaluation(
                id=str(uuid.uuid4()),
                job_id=job_id,
                resume_id=resume_id,
                **eval_result
            )
            db.add(new_eval)
            db.commit()
            db.refresh(new_eval)
            return new_eval

    @classmethod
    async def batch_evaluate_candidates(
        cls,
        job_id: str,
        resume_ids: Optional[List[str]],
        db: Session
    ) -> List[ResumeEvaluation]:
        """Evaluates multiple candidate resumes against a Job Description."""
        if not resume_ids:
            # Evaluate all uploaded resumes
            all_resumes = db.query(Resume).all()
            resume_ids = [r.id for r in all_resumes]

        evaluations = []
        for r_id in resume_ids:
            try:
                ev = await cls.evaluate_single_candidate(job_id, r_id, db)
                evaluations.append(ev)
            except Exception as e:
                logger.error(f"Error evaluating resume {r_id} for job {job_id}: {e}")

        return evaluations

    @staticmethod
    def get_job_leaderboard(job_id: str, db: Session) -> JobLeaderboardResponse:
        """Retrieves ranked candidate leaderboard for a specific job opening."""
        job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
        if not job:
            raise ValueError(f"Job Description with ID {job_id} not found.")

        evaluations = (
            db.query(ResumeEvaluation)
            .filter(ResumeEvaluation.job_id == job_id)
            .order_by(ResumeEvaluation.match_score.desc())
            .all()
        )

        candidates = []
        strong_count = 0
        mod_count = 0
        low_count = 0

        for ev in evaluations:
            resume = ev.resume
            if not resume:
                continue

            if ev.fit_level == "STRONG_FIT":
                strong_count += 1
            elif ev.fit_level == "MODERATE_FIT":
                mod_count += 1
            else:
                low_count += 1

            candidates.append(LeaderboardItemResponse(
                evaluation_id=ev.id,
                resume_id=resume.id,
                candidate_name=resume.candidate_name,
                email=resume.email,
                total_experience_years=resume.total_experience_years,
                match_score=ev.match_score,
                match_percentage=ev.match_percentage,
                fit_level=ev.fit_level,
                technical_score=ev.technical_score,
                experience_score=ev.experience_score,
                education_score=ev.education_score,
                matched_skills=ev.matched_skills or [],
                missing_critical_skills=ev.missing_critical_skills or [],
                executive_summary=ev.executive_summary,
                evaluated_at=ev.evaluated_at
            ))

        return JobLeaderboardResponse(
            job_id=job.id,
            job_title=job.title,
            total_evaluated=len(candidates),
            strong_fit_count=strong_count,
            moderate_fit_count=mod_count,
            low_fit_count=low_count,
            candidates=candidates
        )

    @staticmethod
    def get_evaluation_detail(evaluation_id: str, db: Session) -> EvaluationDetailResponse:
        """Returns deep-dive candidate audit report."""
        ev = db.query(ResumeEvaluation).filter(ResumeEvaluation.id == evaluation_id).first()
        if not ev:
            raise ValueError(f"Evaluation with ID {evaluation_id} not found.")

        resume = ev.resume
        job = ev.job

        return EvaluationDetailResponse(
            id=ev.id,
            job_id=ev.job_id,
            resume_id=ev.resume_id,
            candidate_name=resume.candidate_name,
            candidate_email=resume.email,
            candidate_phone=resume.phone,
            candidate_experience_years=resume.total_experience_years,
            job_title=job.title if job else "Role",
            match_score=ev.match_score,
            match_percentage=ev.match_percentage,
            fit_level=ev.fit_level,
            technical_score=ev.technical_score,
            experience_score=ev.experience_score,
            education_score=ev.education_score,
            executive_summary=ev.executive_summary,
            justification=ev.justification,
            matched_skills=ev.matched_skills or [],
            missing_critical_skills=ev.missing_critical_skills or [],
            bonus_skills=ev.bonus_skills or [],
            strengths=ev.strengths or [],
            red_flags=ev.red_flags or [],
            interview_questions=ev.interview_questions or [],
            structured_data=resume.structured_data or {},
            evaluated_at=ev.evaluated_at
        )

    @classmethod
    def compare_candidates(
        cls,
        job_id: str,
        evaluation_ids: List[str],
        db: Session
    ) -> CandidateComparisonResponse:
        """Returns multi-candidate side-by-side comparison."""
        job = db.query(JobDescription).filter(JobDescription.id == job_id).first()
        if not job:
            raise ValueError(f"Job with ID {job_id} not found.")

        candidates = [cls.get_evaluation_detail(eid, db) for eid in evaluation_ids]

        return CandidateComparisonResponse(
            job_id=job.id,
            job_title=job.title,
            required_skills=job.required_skills or [],
            candidates=candidates
        )
