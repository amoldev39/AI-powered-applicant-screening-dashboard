import os
import re
from typing import Tuple, Dict, Any, List

HEADER_IGNORE_TERMS = {
    "contact information", "contact info", "curriculum vitae", "resume",
    "professional summary", "summary", "work experience", "experience",
    "education", "technical skills", "skills", "projects", "certifications",
    "profile", "personal info", "objective", "references"
}

class DocumentParserService:
    @staticmethod
    def clean_text(text: str) -> str:
        """Sanitizes and normalizes extracted document text."""
        if not text:
            return ""
        
        # Normalize line endings
        text = text.replace("\r\n", "\n").replace("\r", "\n")
        
        # Replace non-standard bullets and symbols
        text = re.sub(r'[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25CF\u25CB\u25A0]', ' • ', text)
        
        # Replace non-breaking spaces and smart quotes
        text = text.replace('\xa0', ' ').replace('\u2018', "'").replace('\u2019', "'")
        text = text.replace('\u201c', '"').replace('\u201d', '"')
        
        # Remove consecutive blank lines
        text = re.sub(r'\n\s*\n+', '\n\n', text)
        
        # Remove repeated horizontal whitespace
        text = re.sub(r'[ \t]+', ' ', text)
        
        return text.strip()

    @staticmethod
    def extract_from_pdf(file_path: str) -> str:
        """Extracts text from PDF using pymupdf with layout preservation."""
        try:
            import pymupdf as fitz
            doc = fitz.open(file_path)
            full_text = []
            
            for page_num in range(len(doc)):
                page = doc[page_num]
                text = page.get_text("text")
                if text.strip():
                    full_text.append(text)
            
            doc.close()
            return "\n\n".join(full_text)
        except Exception as e:
            return f"Error extracting PDF text: {str(e)}"

    @staticmethod
    def extract_from_docx(file_path: str) -> str:
        """Extracts text from Microsoft Word (.docx) files."""
        try:
            import docx
            doc = docx.Document(file_path)
            full_text = []
            
            for para in doc.paragraphs:
                if para.text.strip():
                    full_text.append(para.text.strip())
            
            for table in doc.tables:
                for row in table.rows:
                    row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    if row_text:
                        full_text.append(" | ".join(row_text))
                        
            return "\n".join(full_text)
        except Exception as e:
            return f"Error extracting DOCX text: {str(e)}"

    @staticmethod
    def extract_from_txt(file_path: str) -> str:
        """Extracts text from plain text files."""
        encodings = ['utf-8', 'latin-1', 'cp1252', 'iso-8859-1']
        for enc in encodings:
            try:
                with open(file_path, 'r', encoding=enc) as f:
                    return f.read()
            except UnicodeDecodeError:
                continue
            except Exception as e:
                return f"Error extracting TXT text: {str(e)}"
        return "Error: Unable to decode text file with standard encodings."

    @classmethod
    def parse_file(cls, file_path: str) -> Tuple[str, str]:
        """
        Parses document based on extension and returns (clean_text, file_type).
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")
            
        ext = os.path.splitext(file_path)[1].lower().replace('.', '')
        raw_text = ""
        
        if ext == 'pdf':
            raw_text = cls.extract_from_pdf(file_path)
        elif ext in ['docx', 'doc']:
            raw_text = cls.extract_from_docx(file_path)
        elif ext in ['txt', 'md', 'rtf']:
            raw_text = cls.extract_from_txt(file_path)
        else:
            raw_text = cls.extract_from_txt(file_path)
            ext = 'txt'
            
        cleaned_text = cls.clean_text(raw_text)
        return cleaned_text, ext

    @staticmethod
    def heuristic_extraction(text: str, filename: str) -> Dict[str, Any]:
        """
        Rule-based heuristic extractor as a robust fallback or enhancement for LLM.
        """
        # Clean basename for fallback name
        clean_file_name = os.path.splitext(filename)[0]
        # Strip common prefixes/suffixes like resume, senior, backend, etc.
        name_from_file = re.sub(r'(_|-)(resume|cv|senior|junior|mid|backend|frontend|ai|ml|engineer|dev).*$', '', clean_file_name, flags=re.IGNORECASE)
        candidate_name = name_from_file.replace('_', ' ').replace('-', ' ').title().strip()
        if not candidate_name or len(candidate_name) < 3:
            candidate_name = clean_file_name.replace('_', ' ').replace('-', ' ').title()

        # Check first 5 non-empty lines for an explicit human name
        lines = [line.strip() for line in text.split('\n') if line.strip()]
        name_candidate_pattern = r'^[A-Z][a-z]+(\s+[A-Z][a-z]+){1,3}$'
        
        for line in lines[:6]:
            lower_line = line.lower().strip()
            # If it's a section header, skip
            if lower_line in HEADER_IGNORE_TERMS or any(term in lower_line for term in ["resume", "curriculum", "contact"]):
                continue
            # If line matches a name pattern and is not a section title
            if len(line) < 35 and re.match(name_candidate_pattern, line):
                candidate_name = line
                break

        # Email regex
        email_match = re.search(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+', text)
        email = email_match.group(0) if email_match else None
        
        # Phone regex
        phone_match = re.search(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
        phone = phone_match.group(0) if phone_match else None

        # LinkedIn & GitHub regex
        linkedin_match = re.search(r'linkedin\.com/in/([\w-]+)', text, re.IGNORECASE)
        linkedin_url = f"https://{linkedin_match.group(0)}" if linkedin_match else None
        
        github_match = re.search(r'github\.com/([\w-]+)', text, re.IGNORECASE)
        github_url = f"https://{github_match.group(0)}" if github_match else None

        # Experience heuristic
        years_found = [int(y) for y in re.findall(r'\b(20[0-2][0-9]|19[8-9][0-9])\b', text)]
        exp_years = 3.0
        if years_found and (max(years_found) - min(years_found)) > 0:
            span = max(years_found) - min(years_found)
            exp_years = float(max(1.0, min(25.0, span)))
        
        exp_mention = re.search(r'(\d+)\+?\s*years?(?:\s+of)?\s+experience', text, re.IGNORECASE)
        if exp_mention:
            try:
                exp_years = float(exp_mention.group(1))
            except:
                pass

        # Skill dictionary scanning
        common_skills = [
            "Python", "FastAPI", "Django", "Flask", "JavaScript", "TypeScript", "React", "Next.js",
            "Node.js", "Express", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker", "Kubernetes",
            "AWS", "GCP", "Azure", "CI/CD", "Git", "REST API", "GraphQL", "Microservices", "Kafka",
            "SQLAlchemy", "PyTorch", "TensorFlow", "Pandas", "Scikit-Learn", "Machine Learning", "NLP",
            "HTML5", "CSS3", "Tailwind CSS", "Redux", "Linux", "Terraform", "Prompt Engineering"
        ]
        
        found_skills = []
        text_lower = text.lower()
        for skill in common_skills:
            pattern = r'(?<!\w)' + re.escape(skill.lower()) + r'(?!\w)'
            if re.search(pattern, text_lower):
                found_skills.append(skill)

        return {
            "candidate_name": candidate_name,
            "email": email,
            "phone": phone,
            "linkedin_url": linkedin_url,
            "github_url": github_url,
            "total_experience_years": exp_years,
            "technical_skills": found_skills,
            "soft_skills": ["Problem Solving", "Collaboration", "Agile Methodologies"],
            "summary": lines[0] if lines else "Candidate Profile",
            "education": [],
            "experience": [],
            "projects": [],
            "certifications": []
        }
