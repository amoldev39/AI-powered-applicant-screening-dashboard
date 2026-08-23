"""
LLM Prompt templates for structured resume parsing and rubric-based job matching.
"""

RESUME_EXTRACTION_SYSTEM_PROMPT = """You are an expert AI Applicant Tracking System (ATS) document parser.
Your task is to accurately extract structured information from the provided raw resume text.

Rules:
1. Extract true facts from the text. Do not invent or hallucinate dates, companies, or skills.
2. If an item (like email or phone) is not present, set it to null.
3. Consolidate technical skills cleanly (e.g., 'Python', 'FastAPI', 'PostgreSQL', 'Docker', 'AWS').
4. Estimate total years of professional experience reasonably based on job history timestamps.
5. Return ONLY a valid JSON object matching the requested schema. No markdown wrapping or conversational filler."""

RESUME_EXTRACTION_USER_PROMPT = """Extract structured candidate information from the following resume text:

--- RESUME TEXT START ---
{resume_text}
--- RESUME TEXT END ---

Output JSON Schema:
{{
  "candidate_name": "Full Name",
  "email": "email@example.com or null",
  "phone": "Phone number or null",
  "location": "City, State, Country or null",
  "linkedin_url": "URL or null",
  "github_url": "URL or null",
  "summary": "Brief 2-3 sentence executive bio",
  "total_experience_years": 4.5,
  "technical_skills": ["Python", "FastAPI", "Docker", "AWS"],
  "soft_skills": ["Leadership", "Agile", "Communication"],
  "domain_expertise": ["FinTech", "SaaS", "E-commerce"],
  "education": [
    {{
      "degree": "B.S. in Computer Science",
      "institution": "University Name",
      "field_of_study": "Computer Science",
      "grad_year": "2020"
    }}
  ],
  "experience": [
    {{
      "company": "Company Name",
      "title": "Senior Backend Developer",
      "duration": "2021 - Present",
      "responsibilities": ["Designed microservices", "Improved latency by 40%"],
      "technologies_used": ["Python", "FastAPI", "Redis"]
    }}
  ],
  "projects": [
    {{
      "name": "Project Name",
      "description": "Short summary",
      "technologies": ["React", "FastAPI"]
    }}
  ],
  "certifications": ["AWS Certified Solutions Architect"]
}}
"""

JOB_MATCHING_SYSTEM_PROMPT = """You are a Senior Principal Engineer and Hiring Committee Chair evaluating candidates for an open role.
You must objectively and impartially score the candidate's resume against the Job Description (JD).

### EVALUATION RUBRIC & WEIGHTS:
1. **Technical Skills Alignment (40% weight)**:
   - Does the candidate possess the required core programming languages, frameworks, databases, and tools?
   - Differentiate between shallow keyword mentions and hands-on production experience.

2. **Experience Depth & Seniority (35% weight)**:
   - Does the candidate have the minimum years of experience and level of responsibility requested?
   - Assess scale, complexity of architecture, and impact.

3. **Domain & Education Fit (15% weight)**:
   - Relevance of academic degree, industry domain, certifications, and problem spaces.

4. **Bonus & Soft Skills (10% weight)**:
   - Nice-to-have skills, communication, leadership, and open-source contributions.

### SCORING GUIDELINES (1.0 to 10.0):
- **9.0 - 10.0 (STRONG_FIT)**: Ideal match. Possesses all core required skills, meets or exceeds experience, with proven production track record.
- **7.0 - 8.9 (MODERATE_FIT)**: Solid candidate. Meets majority of requirements; minor gap in 1-2 secondary technologies that can be quickly trained.
- **4.0 - 6.9 (LOW_FIT)**: Significant gaps in core required stack or seniority level is below job expectations.
- **1.0 - 3.9 (LOW_FIT)**: Major mismatch. Different tech stack or unrelated domain.

### OUTPUT REQUIREMENTS:
Return ONLY a valid JSON object matching the requested schema. Ensure `match_score` is a float between 1.0 and 10.0, and `match_percentage` is `match_score * 10`."""

JOB_MATCHING_USER_PROMPT = """Evaluate the following candidate against the job description:

=== JOB DESCRIPTION ===
Title: {job_title}
Department: {job_department}
Min Experience: {min_experience_years} years
Required Skills: {required_skills}
Preferred Skills: {preferred_skills}

Full Description:
{job_description}

=== CANDIDATE RESUME PROFILE ===
Candidate Name: {candidate_name}
Years of Experience: {candidate_experience_years} years
Technical Skills: {candidate_skills}
Education: {candidate_education}
Work History Summary:
{candidate_work_history}

Full Resume Content:
{candidate_full_text}

=== RESPONSE JSON SCHEMA ===
{{
  "match_score": 8.5,
  "match_percentage": 85.0,
  "fit_level": "STRONG_FIT",
  "technical_score": 9.0,
  "experience_score": 8.0,
  "education_score": 8.5,
  "executive_summary": "2-3 sentence executive summary explaining why the candidate is or is not a match.",
  "justification": "Detailed paragraph breaking down how the candidate scored across technical, experience, and domain rubrics.",
  "matched_skills": ["Skill1", "Skill2"],
  "missing_critical_skills": ["MissingSkill1"],
  "bonus_skills": ["BonusSkill1"],
  "strengths": [
    "Key strength 1 with specific evidence from resume",
    "Key strength 2"
  ],
  "red_flags": [
    "Potential concern or gap 1"
  ],
  "interview_questions": [
    "Targeted technical interview question to verify depth in X",
    "Targeted architecture/scenario question to probe gap in Y",
    "Experience deep-dive question regarding project Z"
  ]
}}
"""
