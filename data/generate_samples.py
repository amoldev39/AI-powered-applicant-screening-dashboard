import os
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

# Directory setup
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RESUMES_DIR = os.path.join(BASE_DIR, "sample_resumes")
os.makedirs(RESUMES_DIR, exist_ok=True)

def generate_pdf(filename: str, candidate_name: str, subtitle: str, content_blocks: list):
    filepath = os.path.join(RESUMES_DIR, filename)
    doc = SimpleDocTemplate(filepath, pagesize=letter, rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40)
    styles = getSampleStyleSheet()
    
    name_style = ParagraphStyle(
        'DocName',
        parent=styles['Heading1'],
        fontSize=22,
        leading=26,
        textColor=colors.HexColor('#0f172a'),
        spaceAfter=2
    )

    sub_style = ParagraphStyle(
        'DocSub',
        parent=styles['Normal'],
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#0284c7'),
        spaceAfter=8
    )
    
    section_style = ParagraphStyle(
        'DocSection',
        parent=styles['Heading2'],
        fontSize=13,
        leading=16,
        textColor=colors.HexColor('#1e293b'),
        spaceBefore=10,
        spaceAfter=4
    )
    
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['Normal'],
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor('#334155'),
        spaceAfter=3
    )
    
    elements = [
        Paragraph(candidate_name, name_style),
        Paragraph(subtitle, sub_style),
        Spacer(1, 4)
    ]

    for header, items in content_blocks:
        elements.append(Paragraph(header, section_style))
        for item in items:
            elements.append(Paragraph(f"• {item}", body_style))
        elements.append(Spacer(1, 4))
        
    doc.build(elements)
    print(f"Generated PDF: {filepath}")

def generate_docx(filename: str, candidate_name: str, subtitle: str, content_blocks: list):
    import docx
    
    filepath = os.path.join(RESUMES_DIR, filename)
    doc = docx.Document()
    
    doc.add_heading(candidate_name, level=0)
    doc.add_paragraph(subtitle)
    
    for header, items in content_blocks:
        doc.add_heading(header, level=2)
        for item in items:
            doc.add_paragraph(item, style='List Bullet')
            
    doc.save(filepath)
    print(f"Generated DOCX: {filepath}")

def generate_txt(filename: str, candidate_name: str, subtitle: str, content_blocks: list):
    filepath = os.path.join(RESUMES_DIR, filename)
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(f"{candidate_name}\n")
        f.write(f"{subtitle}\n\n")
        for header, items in content_blocks:
            f.write(f"{header.upper()}\n")
            f.write("-" * len(header) + "\n")
            for item in items:
                f.write(f"* {item}\n")
            f.write("\n")
    print(f"Generated TXT: {filepath}")

def create_all_samples():
    # 1. Alex Chen - Senior Backend Engineer (Strong Fit)
    alex_blocks = [
        ("Contact Information", [
            "Email: alex.chen@example.com | Phone: (415) 555-0192",
            "Location: San Francisco, CA | LinkedIn: linkedin.com/in/alexchen-dev | GitHub: github.com/alexchen-cloud"
        ]),
        ("Professional Summary", [
            "Senior Backend Engineer with 6+ years of specialized experience in designing, building, and optimizing distributed cloud microservices with Python, FastAPI, and Kubernetes. Proven track record scaling systems to 15,000 requests/second."
        ]),
        ("Core Technical Skills", [
            "Languages: Python (Expert), SQL, Go (Intermediate), Bash",
            "Frameworks: FastAPI, SQLAlchemy, Alembic, Pydantic, Django",
            "Databases & Caching: PostgreSQL, Redis, DynamoDB, MongoDB",
            "Cloud & DevOps: Docker, Kubernetes, AWS (EKS, Lambda, S3, RDS), CI/CD (GitHub Actions), Terraform"
        ]),
        ("Professional Experience", [
            "Senior Backend Engineer - CloudScale Technologies (2021 - Present): Architected and deployed 12+ FastAPI microservices handling $50M+ ARR transactions. Migrated monolithic services to Kubernetes on AWS EKS, reducing deployment latency by 65%. Optimized PostgreSQL queries and connection pooling, boosting throughput by 300%.",
            "Backend Developer - DataPulse Labs (2018 - 2021): Built high-volume data ingestion REST APIs with Python and Flask. Engineered real-time caching layers with Redis, dropping average API p99 latency to under 35ms."
        ]),
        ("Education & Certifications", [
            "B.S. in Computer Science - University of California, Berkeley (2018)",
            "AWS Certified Solutions Architect – Associate (2022)"
        ])
    ]
    
    # 2. Sarah Miller - Mid Backend Developer (Moderate Fit)
    sarah_blocks = [
        ("Contact Information", [
            "Email: sarah.miller@example.com | Phone: (312) 555-4821",
            "Location: Chicago, IL | LinkedIn: linkedin.com/in/sarahmiller-py"
        ]),
        ("Professional Summary", [
            "Backend Python Developer with 3.5 years of experience building reliable web applications with Django and Flask. Passionate about API development, data modeling, and clean relational database design."
        ]),
        ("Technical Skills", [
            "Languages: Python, JavaScript, SQL, HTML/CSS",
            "Frameworks: Django, Flask, FastAPI, Celery",
            "Databases: MySQL, PostgreSQL, SQLite",
            "Tools: Docker, Git, Linux, Postman, Heroku"
        ]),
        ("Work History", [
            "Python Web Developer - NexaTech Solutions (2021 - Present): Developed REST APIs for customer-facing web apps using Django and MySQL. Implemented background job processing pipelines using Celery and Redis.",
            "Junior Software Engineer - BrightPath Media (2020 - 2021): Maintained legacy Flask applications and integrated Stripe payment processing webhooks."
        ]),
        ("Education", [
            "B.S. in Information Systems - University of Illinois (2020)"
        ])
    ]

    # 3. David Kim - Junior Frontend / Designer (Low Fit for Backend)
    david_blocks = [
        ("Contact Information", [
            "Email: david.kim@example.com | Phone: (206) 555-7381",
            "Location: Seattle, WA | Portfolio: davidkim.design"
        ]),
        ("Summary", [
            "Creative Frontend Developer & UI Designer with 1.5 years of experience crafting accessible, responsive user interfaces with React, CSS3, and Figma."
        ]),
        ("Skills", [
            "Frontend: React, JavaScript (ES6+), HTML5, CSS3, Tailwind CSS, Redux, Next.js",
            "Design: Figma, Adobe XD, Wireframing, User Research",
            "Tools: Git, Vite, Webpack, Vercel, npm"
        ]),
        ("Experience", [
            "Junior Frontend Developer - PixelCraft Studio (2023 - Present): Built modern landing pages and dashboard components using React and Tailwind CSS.",
            "Web Design Intern - CreativeFlow (2022 - 2023): Designed UI design systems and created interactive prototypes."
        ]),
        ("Education", [
            "B.A. in Digital Arts & Interactive Media - University of Washington (2022)"
        ])
    ]

    # 4. Elena Rostova - Machine Learning / NLP Engineer (Stellar for ML/NLP)
    elena_blocks = [
        ("Contact Information", [
            "Email: elena.rostova@example.com | Phone: (617) 555-9204",
            "Location: Boston, MA | GitHub: github.com/elena-ai"
        ]),
        ("Professional Summary", [
            "Applied Machine Learning Engineer with 5+ years specializing in Natural Language Processing (NLP), Large Language Model fine-tuning, and RAG pipeline architectures."
        ]),
        ("Technical Proficiencies", [
            "ML/AI: PyTorch, Transformers (Hugging Face), LangChain, vLLM, LoRA/QLoRA, Scikit-Learn",
            "Languages: Python, C++, SQL",
            "Infrastructure & Data: Docker, FastAPI, ChromaDB, Pinecone, MLflow, AWS S3",
            "Specializations: Semantic Search, LLM Evaluation, Embeddings, Tokenization"
        ]),
        ("Professional Experience", [
            "Lead ML Engineer - Synthetix AI (2021 - Present): Developed and deployed enterprise RAG pipelines using PyTorch, Hugging Face, and Vector DBs. Fine-tuned open-source LLMs (Llama 3, Mistral) with PEFT/LoRA.",
            "NLP Research Engineer - Cognita Labs (2019 - 2021): Built Named Entity Recognition (NER) models for unstructured medical text with BERT and spaCy."
        ]),
        ("Education", [
            "M.S. in Artificial Intelligence - Carnegie Mellon University (2019)",
            "B.S. in Computer Science - MIT (2017)"
        ])
    ]

    try:
        generate_pdf("alex_chen_senior_backend.pdf", "Alex Chen", "Senior Backend Engineer", alex_blocks)
        generate_docx("sarah_miller_mid_backend.docx", "Sarah Miller", "Python Developer", sarah_blocks)
        generate_pdf("david_kim_frontend_junior.pdf", "David Kim", "Frontend Developer", david_blocks)
        generate_txt("elena_rostova_ai_engineer.txt", "Elena Rostova", "Senior ML/NLP Engineer", elena_blocks)
        print("\nAll sample resumes successfully generated!")
    except Exception as e:
        print(f"Error during sample generation: {e}")

if __name__ == "__main__":
    create_all_samples()
