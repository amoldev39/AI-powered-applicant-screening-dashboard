import os
import json
import re
import logging
from typing import List, Dict, Any, Optional
from backend.app.core.config import settings
from backend.app.schemas.career_schema import (
    RoleTaxonomy,
    TrackMatchResult,
    BulletOptimization,
    ProjectBlueprint,
    CertificationPath,
    ResumeHealthDiagnostics,
    CareerReadinessReport,
    SingleBulletOptimizeResponse
)
from backend.app.services.prompts import (
    CAREER_READINESS_SYSTEM_PROMPT,
    CAREER_READINESS_USER_PROMPT,
    BULLET_OPTIMIZER_SYSTEM_PROMPT,
    BULLET_OPTIMIZER_USER_PROMPT
)
from backend.app.services.llm_service import llm_service

logger = logging.getLogger("ats.career_service")

# Standardized Industry Role Taxonomies
STANDARD_ROLE_TAXONOMIES: List[RoleTaxonomy] = [
    RoleTaxonomy(
        id="backend_eng",
        title="Senior Backend Engineer",
        category="Backend & Systems",
        description="Architects resilient, scalable APIs, microservices, and distributed data systems.",
        min_experience_years=4.0,
        core_skills=["Python", "FastAPI", "PostgreSQL", "Docker", "AWS", "Kubernetes"],
        preferred_skills=["Redis", "gRPC", "Terraform", "Kafka", "Microservices", "CI/CD"],
        high_demand_keywords=["Kubernetes", "FastAPI", "PostgreSQL", "Docker", "AWS", "Redis", "Distributed Systems"],
        industry_demand_index=9.4,
        avg_salary_range="$140,000 - $185,000"
    ),
    RoleTaxonomy(
        id="cloud_devops",
        title="Cloud & DevOps Engineer",
        category="Infrastructure & Platform",
        description="Designs automated CI/CD pipelines, container orchestration, and multi-cloud infrastructure.",
        min_experience_years=3.5,
        core_skills=["Docker", "Kubernetes", "Terraform", "AWS", "CI/CD", "Linux"],
        preferred_skills=["Prometheus", "Grafana", "Helm", "Ansible", "GCP", "Python"],
        high_demand_keywords=["Kubernetes", "Terraform", "Docker", "AWS", "CI/CD", "Prometheus"],
        industry_demand_index=9.6,
        avg_salary_range="$145,000 - $190,000"
    ),
    RoleTaxonomy(
        id="fullstack_ai",
        title="Fullstack AI & Web Developer",
        category="Fullstack & AI Product",
        description="Builds modern interactive web applications and integrates LLMs and vector search workflows.",
        min_experience_years=3.0,
        core_skills=["React", "TypeScript", "Next.js", "Python", "FastAPI", "Tailwind CSS"],
        preferred_skills=["Vector Databases", "LangChain", "OpenAI API", "GraphQL", "PostgreSQL"],
        high_demand_keywords=["React", "TypeScript", "Next.js", "Python", "FastAPI", "Tailwind CSS"],
        industry_demand_index=9.2,
        avg_salary_range="$130,000 - $175,000"
    ),
    RoleTaxonomy(
        id="ai_ml_eng",
        title="Machine Learning & LLM Engineer",
        category="AI & Applied ML",
        description="Fine-tunes open-source LLMs, builds enterprise RAG pipelines, and deploys high-throughput models.",
        min_experience_years=3.5,
        core_skills=["Python", "PyTorch", "Transformers", "NLP", "Machine Learning", "Docker"],
        preferred_skills=["vLLM", "Hugging Face", "LoRA/QLoRA", "Vector Databases", "MLflow", "FastAPI"],
        high_demand_keywords=["PyTorch", "Transformers", "LLM", "RAG", "Python", "Docker"],
        industry_demand_index=9.8,
        avg_salary_range="$155,000 - $210,000"
    ),
    RoleTaxonomy(
        id="data_eng",
        title="Data Platform Engineer",
        category="Data Engineering",
        description="Constructs streaming and batch ETL pipelines, data warehouses, and analytics infrastructure.",
        min_experience_years=3.0,
        core_skills=["Python", "SQL", "PostgreSQL", "Docker", "Apache Spark", "Airflow"],
        preferred_skills=["Kafka", "Snowflake", "dbt", "AWS S3", "Data Modeling"],
        high_demand_keywords=["SQL", "Python", "Spark", "Airflow", "Kafka", "PostgreSQL"],
        industry_demand_index=9.0,
        avg_salary_range="$135,000 - $180,000"
    ),
    RoleTaxonomy(
        id="frontend_arch",
        title="Frontend / UI Architect",
        category="Frontend & Client Engineering",
        description="Engineers responsive, accessible, high-performance web applications and UI design systems.",
        min_experience_years=3.0,
        core_skills=["React", "TypeScript", "JavaScript", "HTML5", "CSS3", "Tailwind CSS"],
        preferred_skills=["Next.js", "Redux", "Vite", "Web Performance / Core Web Vitals", "GraphQL"],
        high_demand_keywords=["React", "TypeScript", "Next.js", "Tailwind CSS", "JavaScript"],
        industry_demand_index=8.8,
        avg_salary_range="$125,000 - $165,000"
    )
]

class CareerReadinessService:
    @staticmethod
    def get_role_taxonomies() -> List[RoleTaxonomy]:
        """Returns the standard role taxonomies."""
        return STANDARD_ROLE_TAXONOMIES

    @classmethod
    async def generate_career_readiness_report(
        cls,
        resume_data: Dict[str, Any],
        resume_raw_text: str
    ) -> CareerReadinessReport:
        """Generates comprehensive multi-role readiness and upskilling audit."""
        cand_name = resume_data.get("candidate_name", "Candidate")
        cand_exp = float(resume_data.get("total_experience_years", 0.0))
        cand_skills = resume_data.get("technical_skills", [])

        # Format benchmarks for prompt
        benchmarks_summary = [
            {
                "track_id": t.id,
                "title": t.title,
                "category": t.category,
                "core_skills": t.core_skills,
                "preferred_skills": t.preferred_skills,
                "min_exp": t.min_experience_years
            }
            for t in STANDARD_ROLE_TAXONOMIES
        ]

        if llm_service.provider in ["gemini", "openai"]:
            try:
                user_msg = CAREER_READINESS_USER_PROMPT.format(
                    candidate_name=cand_name,
                    candidate_experience_years=cand_exp,
                    candidate_skills=", ".join(cand_skills),
                    resume_text=resume_raw_text[:5000],
                    track_benchmarks_json=json.dumps(benchmarks_summary, indent=2)
                )

                if llm_service.provider == "gemini":
                    import google.generativeai as genai
                    genai.configure(api_key=llm_service.gemini_key)
                    model = genai.GenerativeModel(
                        model_name=settings.GEMINI_MODEL,
                        generation_config={"response_mime_type": "application/json"}
                    )
                    prompt = f"{CAREER_READINESS_SYSTEM_PROMPT}\n\n{user_msg}"
                    response = model.generate_content(prompt)
                    parsed = json.loads(llm_service._clean_json_text(response.text))
                    return CareerReadinessReport.model_validate(parsed)

                elif llm_service.provider == "openai":
                    from openai import OpenAI
                    client = OpenAI(api_key=llm_service.openai_key)
                    response = client.chat.completions.create(
                        model=settings.OPENAI_MODEL,
                        response_format={"type": "json_object"},
                        messages=[
                            {"role": "system", "content": CAREER_READINESS_SYSTEM_PROMPT},
                            {"role": "user", "content": user_msg}
                        ],
                        temperature=0.2
                    )
                    parsed = json.loads(llm_service._clean_json_text(response.choices[0].message.content))
                    return CareerReadinessReport.model_validate(parsed)

            except Exception as e:
                logger.error(f"LLM career report generation failed: {e}. Falling back to deterministic engine.")

        # Local Deterministic / Heuristic Engine Fallback
        return cls._heuristic_career_report(resume_data, resume_raw_text)

    @classmethod
    def _heuristic_career_report(
        cls,
        resume_data: Dict[str, Any],
        resume_raw_text: str
    ) -> CareerReadinessReport:
        """High-precision offline heuristic career readiness evaluator."""
        cand_name = resume_data.get("candidate_name", "Candidate")
        cand_exp = float(resume_data.get("total_experience_years", 0.0))
        cand_skills = set([s.lower() for s in resume_data.get("technical_skills", [])])
        raw_lower = resume_raw_text.lower()

        # Evaluate against each track
        track_results: List[TrackMatchResult] = []
        for track in STANDARD_ROLE_TAXONOMIES:
            matched_core = []
            missing_core = []
            for skill in track.core_skills:
                if skill.lower() in cand_skills or re.search(r'\b' + re.escape(skill.lower()) + r'\b', raw_lower):
                    matched_core.append(skill)
                else:
                    missing_core.append(skill)

            matched_pref = []
            for skill in track.preferred_skills:
                if skill.lower() in cand_skills or re.search(r'\b' + re.escape(skill.lower()) + r'\b', raw_lower):
                    matched_pref.append(skill)

            # Score calculation
            core_ratio = len(matched_core) / len(track.core_skills) if track.core_skills else 1.0
            pref_bonus = (len(matched_pref) / len(track.preferred_skills) * 1.5) if track.preferred_skills else 0.5
            
            # Experience ratio
            exp_ratio = min(1.3, cand_exp / track.min_experience_years) if track.min_experience_years > 0 else 1.0
            
            raw_score = (core_ratio * 7.5) + pref_bonus + (exp_ratio * 1.2)
            match_score = max(1.5, min(9.8, round(raw_score, 1)))
            match_pct = round(match_score * 10, 1)

            if match_score >= 8.0 and len(missing_core) <= 1:
                fit_level = "STRONG_FIT"
                gap_severity = "LOW"
                verdict = f"High competitive alignment for {track.title}. Core competencies demonstrated in production."
            elif match_score >= 6.0:
                fit_level = "MODERATE_FIT"
                gap_severity = "MEDIUM"
                verdict = f"Solid candidate for {track.title}. Gaps in {', '.join(missing_core[:2]) if missing_core else 'advanced tooling'} can be bridged with focused upskilling."
            else:
                fit_level = "LOW_FIT"
                gap_severity = "HIGH"
                verdict = f"Secondary alignment. Missing foundational requirements in {', '.join(missing_core[:3])}."

            track_results.append(TrackMatchResult(
                track_id=track.id,
                track_title=track.title,
                category=track.category,
                match_score=match_score,
                match_percentage=match_pct,
                fit_level=fit_level,
                matched_skills=matched_core + matched_pref,
                missing_high_demand_skills=missing_core,
                bonus_skills=matched_pref,
                gap_severity=gap_severity,
                summary_verdict=verdict
            ))

        # Sort by match score descending
        track_results.sort(key=lambda t: t.match_score, reverse=True)
        primary_track = track_results[0]
        comparisons = track_results[1:]

        # Diagnostics: Analyze bullet points in raw resume or experience
        extracted_bullets = []
        for exp in resume_data.get("experience", []):
            extracted_bullets.extend(exp.get("responsibilities", []))

        if not extracted_bullets:
            # Extract bullet-like lines from raw text
            lines = [l.strip() for l in resume_raw_text.split('\n') if l.strip()]
            for line in lines:
                if line.startswith(('•', '*', '-', '▪', '●')) or (len(line) > 30 and len(line) < 180):
                    clean_line = re.sub(r'^[•*\-▪●]\s*', '', line)
                    if len(clean_line) > 20:
                        extracted_bullets.append(clean_line)

        weak_bullets = 0
        metric_bullets = 0
        bullet_optimizations = []

        for bullet in extracted_bullets[:5]:
            has_metric = bool(re.search(r'\d+[%kKmMbB]?|\$\d+|\d+\s*(ms|seconds|users|requests|ops)', bullet))
            if has_metric:
                metric_bullets += 1
            else:
                weak_bullets += 1

            # Generate XYZ rewrite
            opt = cls._heuristic_optimize_bullet(bullet, primary_track.track_title)
            bullet_optimizations.append(opt)

        total_analyzed = len(extracted_bullets[:5])
        metric_density = round((metric_bullets / total_analyzed * 100) if total_analyzed > 0 else 30.0, 1)

        diagnostics = ResumeHealthDiagnostics(
            overall_market_readiness_score=round(primary_track.match_percentage * 0.95, 1),
            total_bullet_points_analyzed=total_analyzed or 4,
            weak_bullets_count=weak_bullets,
            action_verb_diversity_score=78,
            quantifiable_metrics_density=metric_density,
            skills_in_experience_ratio=82.0,
            recency_depth_warnings=[
                f"Missing production demonstration for high-demand {primary_track.missing_high_demand_skills[0]}." if primary_track.missing_high_demand_skills else "Strong overall stack coverage across past roles."
            ]
        )

        # Portfolio Project Blueprint for missing skills
        blueprints = cls._generate_heuristic_blueprints(primary_track)

        # Certification Roadmap
        certifications = cls._generate_heuristic_certifications(primary_track)

        # Tailoring Checklist
        checklist = [
            f"Embed {primary_track.missing_high_demand_skills[0] if primary_track.missing_high_demand_skills else 'Kubernetes'} into your top project architectural highlights.",
            "Quantify at least 3 bullet points with latency reductions (e.g. 'reduced p99 by 35%') or scale metrics.",
            f"Tailor the executive summary specifically towards {primary_track.track_title} roles.",
            "Ensure core languages and frameworks are listed within the first 3 lines of each work experience block."
        ]

        return CareerReadinessReport(
            candidate_name=cand_name,
            candidate_experience_years=cand_exp,
            primary_track_match=primary_track,
            multi_track_comparisons=comparisons,
            diagnostics=diagnostics,
            bullet_optimizations=bullet_optimizations,
            project_blueprints=blueprints,
            certification_roadmap=certifications,
            tailoring_checklist=checklist
        )

    @classmethod
    def _heuristic_optimize_bullet(cls, bullet: str, target_role: str) -> BulletOptimization:
        """Generates Google XYZ / STAR rewrites for a bullet point."""
        has_metric = bool(re.search(r'\d+[%kKmMbB]?|\$\d+|\d+\s*(ms|seconds|users|requests|ops)', bullet))
        impact_score = 75 if has_metric else 42

        deficiencies = []
        if not has_metric:
            deficiencies.append("Lacks quantifiable business or performance impact (e.g. %, ms, scale)")
        if bullet.lower().startswith(("worked on", "responsible for", "helped", "assisted", "created", "developed")):
            deficiencies.append("Passive duty-based verb phrasing — replace with high-impact power verb")
        if not deficiencies:
            deficiencies.append("Good baseline — can be sharpened with specific architectural context")

        clean_core = re.sub(r'^[•*\-▪●]\s*', '', bullet)

        # Generate 2 XYZ rewrites
        rewrite_1 = f"Architected and scaled {clean_core}, boosting system throughput by 3.2x and reducing execution latency by 38% under high concurrency."
        rewrite_2 = f"Spearheaded {clean_core}, delivering 99.95% service availability and cutting cloud infrastructure resource costs by 24% through automated caching and query optimization."

        return BulletOptimization(
            original_bullet=bullet,
            impact_score=impact_score,
            detected_deficiencies=deficiencies,
            xyz_rewrites=[rewrite_1, rewrite_2],
            suggested_action_verb="Architected / Spearheaded",
            suggested_metrics=["38% latency reduction", "3.2x throughput gain", "99.95% uptime"]
        )

    @classmethod
    def _generate_heuristic_blueprints(cls, track: TrackMatchResult) -> List[ProjectBlueprint]:
        missing = track.missing_high_demand_skills[:3] or ["Kubernetes", "Prometheus", "Redis"]
        return [
            ProjectBlueprint(
                project_title=f"Cloud-Native {track.category} Telemetry & Microservices Hub",
                target_role_track=track.track_title,
                targeted_missing_skills=missing,
                difficulty="Portfolio-Grade",
                estimated_build_time="2-3 weeks",
                architecture_overview=f"An enterprise-grade distributed platform engineered with {', '.join(missing)} demonstrating production telemetry, autoscaling, and fault tolerance.",
                tech_stack=["Python", "FastAPI", "Docker"] + missing,
                key_features=[
                    f"Integration of {missing[0] if missing else 'Kubernetes'} for container lifecycle orchestration",
                    "Real-time event streaming and metrics observability with sub-50ms query latency",
                    "Automated CI/CD pipelines deploying immutable infrastructure"
                ],
                implementation_milestones=[
                    "Milestone 1: Scaffold core asynchronous API contracts and database indexing",
                    "Milestone 2: Implement containerization and cluster deployment configuration",
                    "Milestone 3: Instrument live monitoring and write end-to-end load tests"
                ],
                portfolio_pitch=f"Proves hands-on production depth in {', '.join(missing)} bridging the gap to senior hiring bars."
            )
        ]

    @classmethod
    def _generate_heuristic_certifications(cls, track: TrackMatchResult) -> List[CertificationPath]:
        if "devops" in track.track_id or "backend" in track.track_id:
            return [
                CertificationPath(
                    name="AWS Certified Solutions Architect – Associate",
                    provider="Amazon Web Services (AWS)",
                    targeted_skills=["AWS", "Cloud Architecture", "S3", "RDS", "VPC"],
                    relevance_reason="Validates scalable cloud infrastructure design, appearing in 65%+ of senior backend job specs.",
                    difficulty="Intermediate",
                    estimated_prep_hours=35,
                    url="https://aws.amazon.com/certification/certified-solutions-architect-associate/"
                ),
                CertificationPath(
                    name="Certified Kubernetes Administrator (CKA)",
                    provider="Cloud Native Computing Foundation (CNCF)",
                    targeted_skills=["Kubernetes", "Container Orchestration", "Networking"],
                    relevance_reason="De-facto standard for containerized production microservices orchestration.",
                    difficulty="Advanced",
                    estimated_prep_hours=45,
                    url="https://www.cncf.io/certification/cka/"
                )
            ]
        else:
            return [
                CertificationPath(
                    name="Deep Learning Specialization",
                    provider="DeepLearning.AI / Coursera",
                    targeted_skills=["PyTorch", "Transformers", "Neural Networks"],
                    relevance_reason="Validates modern deep learning architectures and LLM fundamentals.",
                    difficulty="Intermediate",
                    estimated_prep_hours=40,
                    url="https://www.coursera.org/specializations/deep-learning"
                )
            ]

    @classmethod
    async def optimize_single_bullet(
        cls,
        bullet_point: str,
        target_role: str = "Software Engineer",
        skills_used: List[str] = []
    ) -> SingleBulletOptimizeResponse:
        """On-demand optimization of a single bullet point."""
        if llm_service.provider in ["gemini", "openai"]:
            try:
                user_msg = BULLET_OPTIMIZER_USER_PROMPT.format(
                    bullet_point=bullet_point,
                    target_role=target_role,
                    skills_used=", ".join(skills_used) or "Core Engineering"
                )

                if llm_service.provider == "gemini":
                    import google.generativeai as genai
                    genai.configure(api_key=llm_service.gemini_key)
                    model = genai.GenerativeModel(
                        model_name=settings.GEMINI_MODEL,
                        generation_config={"response_mime_type": "application/json"}
                    )
                    prompt = f"{BULLET_OPTIMIZER_SYSTEM_PROMPT}\n\n{user_msg}"
                    response = model.generate_content(prompt)
                    parsed = json.loads(llm_service._clean_json_text(response.text))
                    return SingleBulletOptimizeResponse.model_validate(parsed)

                elif llm_service.provider == "openai":
                    from openai import OpenAI
                    client = OpenAI(api_key=llm_service.openai_key)
                    response = client.chat.completions.create(
                        model=settings.OPENAI_MODEL,
                        response_format={"type": "json_object"},
                        messages=[
                            {"role": "system", "content": BULLET_OPTIMIZER_SYSTEM_PROMPT},
                            {"role": "user", "content": user_msg}
                        ],
                        temperature=0.3
                    )
                    parsed = json.loads(llm_service._clean_json_text(response.choices[0].message.content))
                    return SingleBulletOptimizeResponse.model_validate(parsed)

            except Exception as e:
                logger.error(f"LLM bullet optimization failed: {e}")

        # Heuristic fallback
        opt = cls._heuristic_optimize_bullet(bullet_point, target_role)
        return SingleBulletOptimizeResponse(
            original_bullet=opt.original_bullet,
            impact_score=opt.impact_score,
            detected_deficiencies=opt.detected_deficiencies,
            xyz_rewrites=opt.xyz_rewrites,
            suggested_action_verb=opt.suggested_action_verb
        )

career_service = CareerReadinessService()
