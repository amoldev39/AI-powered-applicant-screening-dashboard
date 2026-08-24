# ✦ Atelier ATS & Intelligent Career-Readiness Platform

An intelligent, full-lifecycle **Applicant Tracking System (ATS)** and **Career-Readiness Platform**. It pairs high-precision resume parsing (**PDF, DOCX, TXT**) and rubric-based screening with a dynamic **Multi-Track Role Pipeline**, **Resume Disadvantage Diagnostics**, **Google XYZ Bullet Point Rewriting**, and **Targeted Portfolio Project Blueprints**.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client["1. Editorial Web Dashboard (React + TypeScript + Tailwind)"]
        A1["Recruiter ATS View\n(Job Openings, Dropzone, Leaderboard, Audit Modal)"]
        A2["Candidate Studio View\n(Cross-Track Matrix, XYZ Rewriter, Capstones, Checklist)"]
    end

    subgraph API["2. Backend REST Application Layer (FastAPI)"]
        B1["/jobs & /resumes Ingestion Router"]
        B2["/evaluations Matching Router"]
        B3["/career Multi-Track & Upskilling Router"]
        B4["/analytics Metrics & CSV/JSON Export Router"]
    end

    subgraph Pipeline["3. Document Extraction & NLP Engine"]
        C1["PyMuPDF (fitz) Layout-Aware PDF Parser"]
        C2["python-docx Word Parser"]
        C3["Sanitizer & Regex Heuristic Metadata Extractor"]
    end

    subgraph AI["4. Multi-Provider AI Intelligence Engine"]
        D1["Stage 1: Pydantic Structured Entity Extractor"]
        D2["Stage 2: 4-Dimension Rubric Scorer (CoT)"]
        D3["Stage 3: Multi-Track Compatibility Benchmarker"]
        D4["Stage 4: Google XYZ / STAR Bullet Point Rewriter"]
        D5["Stage 5: Portfolio Project Blueprint Synthesizer"]
        D6["Router: Google Gemini 1.5 / OpenAI GPT-4o / Local AI"]
    end

    subgraph Storage["5. Persistence Layer"]
        E1[("SQLite / PostgreSQL\n(SQLAlchemy 2.0 ORM)")]
        E2[("Uploads File Repository")]
    end

    A1 & A2 <--> API
    API --> Pipeline
    Pipeline --> AI
    AI --> API
    API <--> Storage
```

---

## 🌟 Core Pillars & Key Capabilities

### 1. Dynamic Role Pipeline & Multi-Track Benchmarking
* **6 Standardized Role Taxonomies:**
  1. *Senior Backend Engineer* (FastAPI, Go, PostgreSQL, Redis, Kubernetes, AWS, Distributed Systems)
  2. *Cloud & DevOps Engineer* (Terraform, Kubernetes, Docker, AWS, CI/CD, Prometheus, Linux)
  3. *Fullstack AI & Web Developer* (React, TypeScript, Next.js, Python, FastAPI, Vector DBs)
  4. *Machine Learning & LLM Engineer* (PyTorch, Transformers, RAG, Fine-Tuning, vLLM, Docker)
  5. *Data Platform Engineer* (Python, SQL, Apache Spark, Kafka, Airflow, Snowflake)
  6. *Frontend / UI Architect* (React, TypeScript, Next.js, Performance Optimization, Tailwind)
* **Cross-Track Compatibility Matrix:** Instant fit score comparison across all tracks with salary benchmarks and demand indexes.

### 2. Deep Resume Disadvantage & Gap Diagnostics
* **Missing High-Demand Skills:** Identifies hard skills present in 70%+ of target roles absent from the resume.
* **Impact & Metric Deficiency Scoring:** Detects passive, duty-based lines (e.g. *"Created REST APIs"*) vs outcome-based lines with measurable scale (0–100 impact score).
* **Recency & Depth Auditing:** Flags superficial skill listings without supporting production project evidence.

### 3. Actionable Upgrade & Upskilling Engine
* **Google XYZ / STAR Bullet Point Rewriter:**
  $$\text{Accomplished } [X] \text{ as measured by } [Y] \text{ by doing } [Z]$$
  Generates 2–3 ATS-optimized revisions with action verbs, scale context, and latency/uptime metrics.
* **Targeted Portfolio Project Blueprints:** Suggests complete capstone project specifications (Architecture, Tech Stack, Key Features, Milestones, Portfolio Pitch) engineered to prove mastery in missing skills.
* **Targeted Certification Path:** Maps gaps to high-ROI credentials (e.g. AWS Solutions Architect, CKAD, Deep Learning Specialization).
* **Role Tailoring Checklist:** Interactive checklist customized for the candidate's top target roles.

---

## 🧠 Rubric & Prompt Architecture

### 1. Match Scoring Formula
$$\text{Match Score} = (S_{\text{tech}} \times 0.40) + (S_{\text{exp}} \times 0.35) + (S_{\text{edu}} \times 0.15) + (S_{\text{bonus}} \times 0.10)$$

### 2. Multi-Provider Router
* **Google Gemini (`gemini-1.5-flash`)**
* **OpenAI (`gpt-4o-mini`)**
* **Local Deterministic Heuristic AI Engine:** 100% offline, zero-setup execution.

---

## 🚀 Quickstart Guide

### 1. Start Backend API Server
```powershell
python -m uvicorn backend.app.main:app --reload --port 8000
```
* Interactive Swagger Docs: `http://localhost:8000/docs`

### 2. Start Frontend UI
```powershell
cd frontend
npm run dev
```
* Web Dashboard: `http://localhost:5173`

---

## 🧪 Automated Test Suite

```powershell
python -m pytest backend/tests -v
```
* **12/12 unit and integration tests passing** covering parsers, match scoring, multi-track benchmarking, and Google XYZ rewriters.
