from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict

class RoleTaxonomy(BaseModel):
    id: str
    title: str
    category: str
    description: str
    min_experience_years: float
    core_skills: List[str]
    preferred_skills: List[str]
    high_demand_keywords: List[str]
    industry_demand_index: float # 1.0 to 10.0
    avg_salary_range: str

class TrackMatchResult(BaseModel):
    track_id: str
    track_title: str
    category: str
    match_score: float # 1.0 to 10.0
    match_percentage: float # 0 to 100%
    fit_level: str # STRONG_FIT, MODERATE_FIT, LOW_FIT
    matched_skills: List[str]
    missing_high_demand_skills: List[str] # present in 70%+ jobs in this track
    bonus_skills: List[str]
    gap_severity: str # LOW, MEDIUM, HIGH
    summary_verdict: str

class BulletOptimization(BaseModel):
    original_bullet: str
    impact_score: int # 0 to 100
    detected_deficiencies: List[str] # e.g. "Lacks quantifiable metrics", "Passive duty-based phrasing", "No mention of tooling/impact"
    xyz_rewrites: List[str] # 2-3 Google XYZ / STAR formula revisions
    suggested_action_verb: str
    suggested_metrics: List[str]

class ProjectBlueprint(BaseModel):
    project_title: str
    target_role_track: str
    targeted_missing_skills: List[str]
    difficulty: str # Intermediate, Advanced, Portfolio-Grade
    estimated_build_time: str # e.g. "2-3 weeks"
    architecture_overview: str
    tech_stack: List[str]
    key_features: List[str]
    implementation_milestones: List[str]
    portfolio_pitch: str # How to present this on resume/interview

class CertificationPath(BaseModel):
    name: str
    provider: str # AWS, Linux Foundation, Google Cloud, Coursera, etc.
    targeted_skills: List[str]
    relevance_reason: str
    difficulty: str
    estimated_prep_hours: int
    url: Optional[str] = None

class ResumeHealthDiagnostics(BaseModel):
    overall_market_readiness_score: float # 0 to 100
    total_bullet_points_analyzed: int
    weak_bullets_count: int
    action_verb_diversity_score: int # 0 to 100
    quantifiable_metrics_density: float # % of bullets with metrics
    skills_in_experience_ratio: float # % of skills proven in work history vs just listed in skills section
    recency_depth_warnings: List[str]

class CareerReadinessReport(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    candidate_name: str
    candidate_experience_years: float
    primary_track_match: TrackMatchResult
    multi_track_comparisons: List[TrackMatchResult]
    diagnostics: ResumeHealthDiagnostics
    bullet_optimizations: List[BulletOptimization]
    project_blueprints: List[ProjectBlueprint]
    certification_roadmap: List[CertificationPath]
    tailoring_checklist: List[str]

class SingleBulletOptimizeRequest(BaseModel):
    bullet_point: str
    target_role: Optional[str] = "Software Engineer"
    skills_used: Optional[List[str]] = []

class SingleBulletOptimizeResponse(BaseModel):
    original_bullet: str
    impact_score: int
    detected_deficiencies: List[str]
    xyz_rewrites: List[str]
    suggested_action_verb: str
