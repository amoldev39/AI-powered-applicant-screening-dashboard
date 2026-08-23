# 🤖 Smart Resume Screener & Applicant Tracking System (ATS)

An intelligent, production-ready AI Resume Screener and Applicant Tracking System (ATS). It parses resumes across multiple formats (**PDF, DOCX, TXT**), extracts structured candidate data, performs semantic skill matching against Job Descriptions (JDs), and produces explainable fit scores (**1–10 / 0–100%**) with detailed justifications, skill gap matrices, and AI-tailored technical interview questions.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph UI["1. Modern Frontend Dashboard (React + TypeScript + Tailwind)"]
        A1["File Dropzone\n(PDF / DOCX / TXT)"]
        A2["Job Description Selector\n(Presets & Custom JD Creator)"]
        A3["Candidate Leaderboard\n(Scores, Badges & Skill Chips)"]
        A4["Deep Audit Modal\n(Justification, Gap Matrix, Interview Qs)"]
    end

    subgraph API["2. Backend Application Layer (FastAPI)"]
        B1["FastAPI REST Endpoints\n(/jobs, /resumes, /evaluations, /analytics)"]
        B2["Lifespan DB & Sample Seeder"]
        B3["CORS & Request Validation Middleware"]
    end

    subgraph Pipeline["3. Ingestion & Document Processing Pipeline"]
        C1["PyMuPDF (fitz) Engine\n(Layout-aware PDF parsing)"]
        C2["python-docx Engine\n(Word Doc & Table parsing)"]
        C3["Sanitizer & Regex Normalizer\n(Unicode fix, Contact info, Timestamps)"]
    end

    subgraph AI["4. AI & Semantic Evaluation Engine"]
        D1["Stage 1: Structured Entity Extractor\n(Pydantic Schema Normalization)"]
        D2["Stage 2: Rubric-Based Match Evaluator\n(CoT Multi-dimensional Scoring)"]
        D3["Multi-Provider Router\n(Google Gemini 1.5 / OpenAI GPT-4o / Local AI)"]
    end

    subgraph Storage["5. Persistence & Storage Layer"]
        E1[("SQLite / PostgreSQL\n(SQLAlchemy 2.0 ORM)")]
        E2[("Uploads File Repository\n(Local Disk / S3 compatible)")]
    end

    A1 -->|Multipart Upload| B1
    A2 -->|Select / Create JD| B1
    B1 --> Pipeline
    Pipeline --> AI
    AI --> B1
    B1 <--> E1
    B1 <--> E2
    E1 --> A3
    E1 --> A4
```

---

## 🌟 Key Features

* **Multi-Format Ingestion:** Instant extraction from `.pdf`, `.docx`, and `.txt` files with robust text sanitization and unicode normalization.
* **Two-Stage AI Pipeline:**
  1. *Stage 1: Entity Normalization:* Converts free-form resumes into strict Pydantic schemas (Contact, Total Experience, Technical Skills, Education, Work History).
  2. *Stage 2: Semantic Rubric Matching:* Evaluates candidate experience depth, required tech stack alignment, and domain relevance against the JD.
* **Multi-Provider LLM Engine:** Native support for **Google Gemini (`gemini-1.5-flash`)**, **OpenAI (`gpt-4o-mini`)**, and a **Built-in Local Heuristic AI Engine** for offline, zero-configuration evaluation.
* **Explainable AI (XAI):** Clear 4-part score breakdown (Technical 40%, Experience 35%, Education 15%, Bonus 10%), executive summary, strengths, and potential red flags.
* **Visual Skill Gap Analysis:** Instant badges for *Matched Skills*, *Missing Critical Skills*, and *Bonus Capabilities*.
* **Custom Interview Questions:** Generates targeted technical and architectural interview questions tailored specifically to test the candidate's gaps and project claims.
* **Candidate Comparison & Export:** Side-by-side modal for comparing 2–3 shortlisted candidates and 1-click CSV/JSON export.

---

## 🧠 LLM Prompt Engineering & Scoring Rubric

The matching engine uses a chain-of-thought rubric:

$$\text{Match Score} = (S_{\text{tech}} \times 0.40) + (S_{\text{exp}} \times 0.35) + (S_{\text{edu}} \times 0.15) + (S_{\text{bonus}} \times 0.10)$$

### 1. System Prompt
```text
You are a Senior Principal Engineer and Hiring Committee Chair evaluating candidates for an open role.
You must objectively and impartially score the candidate's resume against the Job Description (JD).

RUBRIC WEIGHTS:
1. Technical Skills Alignment (40% weight) - Core languages, frameworks, DBs, and tools.
2. Experience Depth & Seniority (35% weight) - Years of experience, scale, and past responsibilities.
3. Domain & Education Fit (15% weight) - Relevance of degree, certifications, and domain expertise.
4. Bonus & Soft Skills (10% weight) - Preferred skills, leadership, open-source contributions.

SCORING BENCHMARKS (1.0 to 10.0):
- 9.0 - 10.0 (STRONG_FIT): Exceeds core requirements, proven production track record.
- 7.0 - 8.9 (MODERATE_FIT): Solid candidate, meets majority of requirements, minor easily bridgeable gaps.
- 1.0 - 6.9 (LOW_FIT): Significant gaps in core required stack or insufficient seniority.
```

### 2. Output Schema (Pydantic Enforced)
```json
{
  "match_score": 8.5,
  "match_percentage": 85.0,
  "fit_level": "STRONG_FIT",
  "technical_score": 9.0,
  "experience_score": 8.0,
  "education_score": 8.5,
  "executive_summary": "Candidate has 6+ years in backend Python/FastAPI with strong cloud skills, but lacks Kubernetes experience.",
  "justification": "Candidate has hands-on experience in 4 of 5 core required technologies...",
  "matched_skills": ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS"],
  "missing_critical_skills": ["Kubernetes"],
  "bonus_skills": ["Redis", "CI/CD"],
  "strengths": ["Architected 12+ microservices handling high concurrency"],
  "red_flags": ["No demonstrated production experience in Kubernetes orchestration"],
  "interview_questions": [
    "How have you handled database connection pooling under high load in FastAPI?"
  ]
}
```

---

## 🚀 Quickstart Guide

### Prerequisites
* Python 3.10+
* Node.js v18+ & npm

### 1. Backend Setup
```bash
cd backend

# Create & activate virtual environment (optional)
python -m venv venv
# Windows: venv\Scripts\activate | Linux/macOS: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Add your Gemini or OpenAI API Key in backend/.env
# GEMINI_API_KEY="AIzaSy..."

# Start FastAPI server
uvicorn backend.app.main:app --reload --port 8000
```
API will be live at: `http://localhost:8000` (Interactive Swagger Docs at `http://localhost:8000/docs`).

### 2. Frontend Setup
```bash
cd frontend

# Install packages
npm install

# Start Vite development server
npm run dev
```
Dashboard will be live at: `http://localhost:5173`.

---

## 🧪 Running Automated Tests

```bash
# Run unit and integration tests
python -m pytest backend/tests -v
```

---

## 📁 Sample Resumes Dataset

Pre-generated realistic test resumes are available in `data/sample_resumes/`:
1. `alex_chen_senior_backend.pdf`: Senior Backend Engineer (6 yrs exp, Python, FastAPI, AWS, K8s) — **Strong Fit (~9.2/10)**
2. `sarah_miller_mid_backend.docx`: Mid Python Developer (3.5 yrs exp, Django, Flask, MySQL) — **Moderate Fit (~6.8/10)**
3. `david_kim_frontend_junior.pdf`: Frontend Developer (1.5 yrs exp, React, CSS) — **Low Fit for Backend (~2.5/10)**
4. `elena_rostova_ai_engineer.txt`: Senior ML/NLP Engineer (5 yrs exp, PyTorch, Transformers, LLMs) — **Strong Fit for AI roles**

---

## 📹 2–3 Minute Demo Video Script

| Timestamp | Screen / Visual | Voiceover Script |
| :--- | :--- | :--- |
| **0:00 – 0:30** | **App Overview & Target Job Selection** | *"Welcome to the Smart Resume Screener. In this demo, we select a Senior Backend Python Engineer role requiring FastAPI, PostgreSQL, Docker, AWS, and Kubernetes."* |
| **0:30 – 1:15** | **Batch Resume Ingestion** | *"We drag and drop multiple resumes in PDF, DOCX, and TXT formats. PyMuPDF and our parsing engine extract candidate contact info, years of experience, and technical skill sets in real time."* |
| **1:15 – 2:00** | **AI Match Scoring & Leaderboard** | *"We click 'Run AI Match Screening'. The system evaluates each candidate using our 4-dimension scoring rubric. Alex Chen ranks #1 as a Strong Fit with 9.2/10, Sarah Miller ranks as Moderate Fit, and David Kim is flagged as Low Fit."* |
| **2:00 – 2:30** | **Audit Modal & Interview Questions** | *"Clicking 'Audit' opens an in-depth candidate report showing matched skills, missing critical gaps, executive AI justification, and 3 custom technical interview questions."* |
| **2:30 – 3:00** | **Candidate Comparison & Export** | *"We select Alex and Sarah for side-by-side comparison, and export the shortlist report to CSV. Thank you for watching!"* |
