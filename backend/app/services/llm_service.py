import os
import json
import re
import logging
from typing import Dict, Any, Optional, List
from backend.app.core.config import settings
from backend.app.schemas.resume_schema import ParsedResumeSchema
from backend.app.schemas.evaluation_schema import EvaluationResultSchema
from backend.app.services.prompts import (
    RESUME_EXTRACTION_SYSTEM_PROMPT,
    RESUME_EXTRACTION_USER_PROMPT,
    JOB_MATCHING_SYSTEM_PROMPT,
    JOB_MATCHING_USER_PROMPT
)

logger = logging.getLogger("ats.llm_service")
logging.basicConfig(level=logging.INFO)

class LLMService:
    def __init__(self):
        self.openai_key = os.getenv("OPENAI_API_KEY", settings.OPENAI_API_KEY)
        self.gemini_key = os.getenv("GEMINI_API_KEY", os.getenv("GOOGLE_API_KEY", settings.GEMINI_API_KEY))
        self.provider = self._detect_provider()

    def _detect_provider(self) -> str:
        pref = settings.PREFERRED_LLM_PROVIDER.lower()
        if pref == "gemini" and self.gemini_key:
            return "gemini"
        if pref == "openai" and self.openai_key:
            return "openai"
        if self.gemini_key:
            return "gemini"
        if self.openai_key:
            return "openai"
        return "fallback"

    def get_status(self) -> Dict[str, Any]:
        """Returns the current LLM connection status and active provider."""
        return {
            "active_provider": self.provider,
            "gemini_available": bool(self.gemini_key),
            "openai_available": bool(self.openai_key),
            "model_in_use": settings.GEMINI_MODEL if self.provider == "gemini" else (settings.OPENAI_MODEL if self.provider == "openai" else "Built-in Heuristic AI Engine")
        }

    def update_keys(self, gemini_key: Optional[str] = None, openai_key: Optional[str] = None):
        """Allows updating API keys dynamically at runtime."""
        if gemini_key:
            self.gemini_key = gemini_key
        if openai_key:
            self.openai_key = openai_key
        self.provider = self._detect_provider()

    @staticmethod
    def _clean_json_text(text: str) -> str:
        """Removes markdown code fences and cleans JSON response."""
        text = text.strip()
        # Remove ```json ... ``` blocks
        text = re.sub(r'^```(?:json)?\s*', '', text, flags=re.MULTILINE)
        text = re.sub(r'\s*```$', '', text, flags=re.MULTILINE)
        return text.strip()

    # ==========================================
    # 1. PARSE RESUME (STAGE 1)
    # ==========================================
    async def extract_resume_structured_data(self, resume_text: str, filename: str) -> Dict[str, Any]:
        """Extracts structured resume entities from unstructured text."""
        # Truncate text if excessively large (keep first 8000 chars)
        trimmed_text = resume_text[:8000]

        if self.provider == "gemini":
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.gemini_key)
                model = genai.GenerativeModel(
                    model_name=settings.GEMINI_MODEL,
                    generation_config={"response_mime_type": "application/json"}
                )
                user_msg = RESUME_EXTRACTION_USER_PROMPT.format(resume_text=trimmed_text)
                prompt = f"{RESUME_EXTRACTION_SYSTEM_PROMPT}\n\n{user_msg}"
                response = model.generate_content(prompt)
                parsed = json.loads(self._clean_json_text(response.text))
                return self._normalize_parsed_resume(parsed, filename)
            except Exception as e:
                logger.error(f"Gemini resume parsing failed: {e}. Using fallback.")

        elif self.provider == "openai":
            try:
                from openai import OpenAI
                client = OpenAI(api_key=self.openai_key)
                user_msg = RESUME_EXTRACTION_USER_PROMPT.format(resume_text=trimmed_text)
                response = client.chat.completions.create(
                    model=settings.OPENAI_MODEL,
                    response_format={"type": "json_object"},
                    messages=[
                        {"role": "system", "content": RESUME_EXTRACTION_SYSTEM_PROMPT},
                        {"role": "user", "content": user_msg}
                    ],
                    temperature=0.1
                )
                raw_json = response.choices[0].message.content
                parsed = json.loads(self._clean_json_text(raw_json))
                return self._normalize_parsed_resume(parsed, filename)
            except Exception as e:
                logger.error(f"OpenAI resume parsing failed: {e}. Using fallback.")

        # Built-in Heuristic Fallback
        return self._heuristic_parse_resume(resume_text, filename)

    # ==========================================
    # 2. EVALUATE MATCH (STAGE 2)
    # ==========================================
    async def evaluate_candidate_against_job(
        self,
        job_data: Dict[str, Any],
        resume_data: Dict[str, Any],
        resume_raw_text: str
    ) -> Dict[str, Any]:
        """Runs rubric-based semantic matching between candidate and job."""
        user_prompt = JOB_MATCHING_USER_PROMPT.format(
            job_title=job_data.get("title", "Software Engineer"),
            job_department=job_data.get("department", "Engineering"),
            min_experience_years=job_data.get("min_experience_years", 0),
            required_skills=", ".join(job_data.get("required_skills", [])) or "General Software Development",
            preferred_skills=", ".join(job_data.get("preferred_skills", [])) or "None specified",
            job_description=job_data.get("raw_description", ""),
            candidate_name=resume_data.get("candidate_name", "Candidate"),
            candidate_experience_years=resume_data.get("total_experience_years", 0),
            candidate_skills=", ".join(resume_data.get("technical_skills", [])) or "Not listed",
            candidate_education=json.dumps(resume_data.get("education", []), indent=2),
            candidate_work_history=json.dumps(resume_data.get("experience", []), indent=2),
            candidate_full_text=resume_raw_text[:4000]
        )

        if self.provider == "gemini":
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.gemini_key)
                model = genai.GenerativeModel(
                    model_name=settings.GEMINI_MODEL,
                    generation_config={"response_mime_type": "application/json"}
                )
                prompt = f"{JOB_MATCHING_SYSTEM_PROMPT}\n\n{user_prompt}"
                response = model.generate_content(prompt)
                parsed = json.loads(self._clean_json_text(response.text))
                return self._normalize_evaluation_result(parsed)
            except Exception as e:
                logger.error(f"Gemini evaluation failed: {e}. Using fallback.")

        elif self.provider == "openai":
            try:
                from openai import OpenAI
                client = OpenAI(api_key=self.openai_key)
                response = client.chat.completions.create(
                    model=settings.OPENAI_MODEL,
                    response_format={"type": "json_object"},
                    messages=[
                        {"role": "system", "content": JOB_MATCHING_SYSTEM_PROMPT},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.2
                )
                raw_json = response.choices[0].message.content
                parsed = json.loads(self._clean_json_text(raw_json))
                return self._normalize_evaluation_result(parsed)
            except Exception as e:
                logger.error(f"OpenAI evaluation failed: {e}. Using fallback.")

        # Built-in Heuristic Fallback
        return self._heuristic_evaluate_match(job_data, resume_data, resume_raw_text)

    # ==========================================
    # NORMALIZATION & VALIDATION HELPERS
    # ==========================================
    def _normalize_parsed_resume(self, parsed: Dict[str, Any], filename: str) -> Dict[str, Any]:
        """Ensures parsed JSON strictly adheres to ParsedResumeSchema."""
        name = parsed.get("candidate_name") or os.path.splitext(filename)[0].replace('_', ' ').replace('-', ' ').title()
        return {
            "candidate_name": name,
            "email": parsed.get("email"),
            "phone": parsed.get("phone"),
            "location": parsed.get("location"),
            "linkedin_url": parsed.get("linkedin_url"),
            "github_url": parsed.get("github_url"),
            "summary": parsed.get("summary", ""),
            "total_experience_years": float(parsed.get("total_experience_years") or 0.0),
            "technical_skills": list(set(parsed.get("technical_skills") or [])),
            "soft_skills": list(set(parsed.get("soft_skills") or [])),
            "domain_expertise": list(set(parsed.get("domain_expertise") or [])),
            "education": parsed.get("education") or [],
            "experience": parsed.get("experience") or [],
            "projects": parsed.get("projects") or [],
            "certifications": parsed.get("certifications") or []
        }

    def _normalize_evaluation_result(self, parsed: Dict[str, Any]) -> Dict[str, Any]:
        """Ensures evaluation JSON strictly conforms to EvaluationResultSchema."""
        score = float(parsed.get("match_score", 6.0))
        score = max(1.0, min(10.0, round(score, 1)))
        
        pct = float(parsed.get("match_percentage", score * 10))
        pct = max(10.0, min(100.0, round(pct, 1)))

        fit_level = parsed.get("fit_level")
        if not fit_level or fit_level not in ["STRONG_FIT", "MODERATE_FIT", "LOW_FIT"]:
            if score >= 8.5:
                fit_level = "STRONG_FIT"
            elif score >= 6.5:
                fit_level = "MODERATE_FIT"
            else:
                fit_level = "LOW_FIT"

        return {
            "match_score": score,
            "match_percentage": pct,
            "fit_level": fit_level,
            "technical_score": float(parsed.get("technical_score", score)),
            "experience_score": float(parsed.get("experience_score", score)),
            "education_score": float(parsed.get("education_score", score)),
            "executive_summary": parsed.get("executive_summary", "Candidate evaluated against role specifications."),
            "justification": parsed.get("justification", "Comprehensive evaluation based on technical, experience, and domain rubrics."),
            "matched_skills": parsed.get("matched_skills", []),
            "missing_critical_skills": parsed.get("missing_critical_skills", []),
            "bonus_skills": parsed.get("bonus_skills", []),
            "strengths": parsed.get("strengths", []),
            "red_flags": parsed.get("red_flags", []),
            "interview_questions": parsed.get("interview_questions", [])
        }

    # ==========================================
    # HEURISTIC & OFFLINE NLP ENGINES
    # ==========================================
    def _heuristic_parse_resume(self, text: str, filename: str) -> Dict[str, Any]:
        from backend.app.services.parser_service import DocumentParserService
        base_info = DocumentParserService.heuristic_extraction(text, filename)
        
        # Education pattern heuristics
        edu_list = []
        edu_patterns = [
            r'(Bachelor|Master|B\.?S|M\.?S|Ph\.?D|B\.?Tech|M\.?Tech|B\.?E)\.?\s+(?:of|in)?\s+([A-Za-z\s]+)',
        ]
        for pattern in edu_patterns:
            matches = re.finditer(pattern, text, re.IGNORECASE)
            for m in matches:
                edu_list.append({
                    "degree": m.group(0).strip(),
                    "institution": "University / Institute",
                    "field_of_study": m.group(2).strip() if len(m.groups()) > 1 else "Computer Science",
                    "grad_year": None
                })
        
        if not edu_list:
            edu_list = [{"degree": "B.S. in Computer Science or Equivalent", "institution": "Accredited University", "field_of_study": "Engineering", "grad_year": None}]
            
        base_info["education"] = edu_list[:2]
        return base_info

    def _heuristic_evaluate_match(
        self,
        job_data: Dict[str, Any],
        resume_data: Dict[str, Any],
        resume_raw_text: str
    ) -> Dict[str, Any]:
        """Calculates semantic match without external LLM API calls."""
        req_skills = [s.strip() for s in job_data.get("required_skills", []) if s.strip()]
        pref_skills = [s.strip() for s in job_data.get("preferred_skills", []) if s.strip()]
        cand_skills = [s.strip() for s in resume_data.get("technical_skills", []) if s.strip()]
        
        raw_lower = resume_raw_text.lower()
        cand_skills_lower = set([s.lower() for s in cand_skills])

        # Match skills (check both extracted skills list and full raw text)
        matched_req = []
        missing_req = []
        for s in req_skills:
            if s.lower() in cand_skills_lower or re.search(r'\b' + re.escape(s.lower()) + r'\b', raw_lower):
                matched_req.append(s)
            else:
                missing_req.append(s)

        matched_pref = []
        for s in pref_skills:
            if s.lower() in cand_skills_lower or re.search(r'\b' + re.escape(s.lower()) + r'\b', raw_lower):
                matched_pref.append(s)

        # 1. Technical Skill Score (0-10)
        req_ratio = len(matched_req) / len(req_skills) if req_skills else 1.0
        pref_bonus = (len(matched_pref) / len(pref_skills) * 1.5) if pref_skills else 0.5
        tech_score = round(min(10.0, (req_ratio * 8.5) + pref_bonus), 1)

        # 2. Experience Score (0-10)
        min_exp = float(job_data.get("min_experience_years") or 0.0)
        cand_exp = float(resume_data.get("total_experience_years") or 0.0)
        
        if min_exp == 0:
            exp_score = 9.0
        elif cand_exp >= min_exp:
            exp_score = round(min(10.0, 8.5 + (cand_exp - min_exp) * 0.3), 1)
        else:
            exp_ratio = cand_exp / min_exp
            exp_score = round(max(2.0, exp_ratio * 7.5), 1)

        # 3. Education / Domain Score
        edu_score = 8.5 if len(resume_data.get("education", [])) > 0 else 7.0

        # Overall weighted match score: 40% tech, 35% exp, 15% edu, 10% bonus
        total_score = round((tech_score * 0.40) + (exp_score * 0.35) + (edu_score * 0.15) + (min(10.0, len(matched_pref) * 2) * 0.10), 1)
        total_score = max(1.5, min(9.8, total_score))
        match_pct = round(total_score * 10, 1)

        # Determine fit level
        if total_score >= 8.0 and len(missing_req) <= 1:
            fit_level = "STRONG_FIT"
        elif total_score >= 6.0:
            fit_level = "MODERATE_FIT"
        else:
            fit_level = "LOW_FIT"

        candidate_name = resume_data.get("candidate_name", "The candidate")

        # Strengths & Red Flags
        strengths = []
        if matched_req:
            strengths.append(f"Demonstrated proficiency in core requirements: {', '.join(matched_req[:4])}")
        if cand_exp >= min_exp:
            strengths.append(f"Meets seniority benchmark with {cand_exp:.1f} years of relevant experience (required: {min_exp:.1f} yrs)")
        if matched_pref:
            strengths.append(f"Possesses preferred bonus capabilities in {', '.join(matched_pref[:3])}")
        if not strengths:
            strengths.append("Possesses foundational technical and software engineering background.")

        red_flags = []
        if missing_req:
            red_flags.append(f"Missing hands-on experience in critical required skills: {', '.join(missing_req)}")
        if cand_exp < min_exp:
            red_flags.append(f"Total experience of {cand_exp:.1f} years is below the role's {min_exp:.1f} years requirement")

        executive_summary = (
            f"{candidate_name} is a {fit_level.replace('_', ' ').title()} for the {job_data.get('title', 'role')} position with a {match_pct}% match. "
            f"Matches {len(matched_req)} of {len(req_skills)} essential skills with {cand_exp:.1f} years of experience."
        )

        justification = (
            f"The candidate scored {tech_score}/10 on technical stack compatibility. "
            f"They possess verified experience in {', '.join(matched_req) if matched_req else 'general engineering'} "
            f"while lacking demonstrable background in {', '.join(missing_req) if missing_req else 'none'}. "
            f"Their {cand_exp:.1f} years of experience aligns at {exp_score}/10 with the requested {min_exp:.1f} years seniority."
        )

        interview_questions = [
            f"How have you architected and scaled production applications using {matched_req[0] if matched_req else 'your primary stack'}?",
            f"The role relies on {missing_req[0] if missing_req else 'distributed systems'}. How would you onboard or adapt your existing background to this technology?",
            f"Can you walk through a complex technical roadblock you solved during your recent projects?"
        ]

        return {
            "match_score": total_score,
            "match_percentage": match_pct,
            "fit_level": fit_level,
            "technical_score": tech_score,
            "experience_score": exp_score,
            "education_score": edu_score,
            "executive_summary": executive_summary,
            "justification": justification,
            "matched_skills": matched_req + matched_pref,
            "missing_critical_skills": missing_req,
            "bonus_skills": matched_pref,
            "strengths": strengths,
            "red_flags": red_flags,
            "interview_questions": interview_questions
        }

llm_service = LLMService()
