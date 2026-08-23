export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  employment_type: string;
  min_experience_years: number;
  required_skills: string[];
  preferred_skills: string[];
  raw_description: string;
  created_at: string;
  updated_at: string;
  candidate_count: number;
}

export interface EducationItem {
  degree: string;
  institution: string;
  field_of_study?: string;
  grad_year?: string;
}

export interface ExperienceItem {
  company: string;
  title: string;
  duration?: string;
  responsibilities: string[];
  technologies_used: string[];
}

export interface ProjectItem {
  name: string;
  description?: string;
  technologies: string[];
}

export interface ParsedResumeData {
  candidate_name: string;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  summary: string;
  total_experience_years: number;
  technical_skills: string[];
  soft_skills: string[];
  domain_expertise: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: string[];
}

export interface Resume {
  id: string;
  candidate_name: string;
  email?: string | null;
  phone?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  total_experience_years: number;
  file_name: string;
  file_type: string;
  structured_data: ParsedResumeData;
  created_at: string;
}

export interface EvaluationDetail {
  id: string;
  job_id: string;
  resume_id: string;
  candidate_name: string;
  candidate_email?: string | null;
  candidate_phone?: string | null;
  candidate_experience_years: number;
  job_title: string;
  match_score: number;
  match_percentage: number;
  fit_level: 'STRONG_FIT' | 'MODERATE_FIT' | 'LOW_FIT';
  technical_score: number;
  experience_score: number;
  education_score: number;
  executive_summary: string;
  justification: string;
  matched_skills: string[];
  missing_critical_skills: string[];
  bonus_skills: string[];
  strengths: string[];
  red_flags: string[];
  interview_questions: string[];
  structured_data?: ParsedResumeData;
  evaluated_at: string;
}

export interface LeaderboardItem {
  evaluation_id: string;
  resume_id: string;
  candidate_name: string;
  email?: string | null;
  total_experience_years: number;
  match_score: number;
  match_percentage: number;
  fit_level: 'STRONG_FIT' | 'MODERATE_FIT' | 'LOW_FIT';
  technical_score: number;
  experience_score: number;
  education_score: number;
  matched_skills: string[];
  missing_critical_skills: string[];
  executive_summary: string;
  evaluated_at: string;
}

export interface JobLeaderboard {
  job_id: string;
  job_title: string;
  total_evaluated: number;
  strong_fit_count: number;
  moderate_fit_count: number;
  low_fit_count: number;
  candidates: LeaderboardItem[];
}

export interface CandidateComparison {
  job_id: string;
  job_title: string;
  required_skills: string[];
  candidates: EvaluationDetail[];
}

export interface LLMStatus {
  active_provider: string;
  gemini_available: boolean;
  openai_available: boolean;
  model_in_use: string;
}

export interface SystemStats {
  total_jobs: number;
  total_resumes: number;
  total_evaluations: number;
  average_match_score: number;
  fit_distribution: {
    strong_fit: number;
    moderate_fit: number;
    low_fit: number;
  };
}
