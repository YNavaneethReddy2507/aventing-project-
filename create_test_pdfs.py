import os
from pathlib import Path
import pymupdf as fitz
from src.config import TESTS_DIR

def create_pdf(filename: str, text_content: str):
    """Create a clean PDF file using PyMuPDF."""
    TESTS_DIR.mkdir(parents=True, exist_ok=True)
    pdf_path = TESTS_DIR / filename

    doc = fitz.open()
    page = doc.new_page()

    # Draw text lines
    y_pos = 50
    lines = text_content.split('\n')
    for line in lines:
        if line.strip():
            page.insert_text((50, y_pos), line.strip(), fontsize=11)
            y_pos += 18
        else:
            y_pos += 10

        # Create additional pages if content spills over
        if y_pos > 750:
            page = doc.new_page()
            y_pos = 50

    doc.save(str(pdf_path))
    doc.close()
    print(f"Created PDF: {pdf_path}")

def generate_all_test_files():
    TESTS_DIR.mkdir(parents=True, exist_ok=True)

    # 1. ML Resume
    ml_text = """
    ALEXANDER RIVERS
    Machine Learning Engineer & Data Scientist
    Email: alex.rivers@example.com | GitHub: github.com/alexrivers

    PROFESSIONAL SUMMARY
    Innovative Machine Learning Engineer with 4+ years of experience designing, training, and deploying neural network architectures, NLP models, and scalable ML pipelines. Skilled in Python, Scikit-learn, PyTorch, TensorFlow, Pandas, NumPy, and AWS cloud microservices.

    TECHNICAL SKILLS
    Programming: Python, C++, SQL, R
    Machine Learning & AI: Machine Learning, Deep Learning, Artificial Intelligence, NLP, Natural Language Processing, Computer Vision, TensorFlow, PyTorch, Scikit-learn, Pandas, NumPy, Matplotlib, Seaborn, Statistics
    Databases & Tools: PostgreSQL, MySQL, Docker, AWS, Git, REST API, Linux

    EXPERIENCE
    Senior ML Engineer | AI Tech Solutions (2022 - Present)
    - Developed transformer-based NLP models achieving 94% accuracy in sentiment classification.
    - Built automated data processing pipelines with Pandas, NumPy, and Scikit-learn.
    - Containerized and deployed machine learning microservices on AWS using Docker and FastAPI.

    Data Scientist | Data Analytics Corp (2020 - 2022)
    - Formulated predictive regression models and classification algorithms to reduce customer churn by 18%.
    - Created executive visual dashboards using Matplotlib and Seaborn.

    EDUCATION
    B.S. in Computer Science | Stanford University
    """
    create_pdf("sample_ml_resume.pdf", ml_text)

    # 2. Java Resume
    java_text = """
    MARCUS VANCE
    Senior Java Backend Developer
    Email: marcus.vance@example.com | LinkedIn: linkedin.com/in/marcusvance

    SUMMARY
    Results-driven Java Developer with 6 years of experience building enterprise microservices, robust REST APIs, and database solutions using Java, Spring Boot, MySQL, and PostgreSQL.

    TECHNICAL SKILLS
    Languages & Frameworks: Java, Spring Boot, C#, SQL, JavaScript
    Backend & Architecture: Microservices, REST API, MySQL, PostgreSQL, Hibernate, Redis
    DevOps & Tools: Docker, Git, Jenkins, Linux, Maven, Agile, Jira

    EXPERIENCE
    Senior Java Developer | Enterprise Systems Inc. (2021 - Present)
    - Architected scalable microservices using Java 17 and Spring Boot handling 5M daily requests.
    - Optimized relational SQL queries in MySQL and PostgreSQL, improving database performance by 35%.
    - Integrated Docker container deployments into CI/CD pipelines managed with Jenkins and Git.

    Java Software Engineer | FinTech Innovations (2018 - 2021)
    - Implemented secure RESTful APIs for mobile payment processing.

    EDUCATION
    B.S. in Software Engineering | University of Michigan
    """
    create_pdf("sample_java_resume.pdf", java_text)

    # 3. Frontend Resume
    frontend_text = """
    SARAH CHEN
    Frontend React Developer
    Email: sarah.chen@example.com | Portfolio: sarahchen.dev

    SUMMARY
    Passionate Frontend Developer specializing in React, TypeScript, modern JavaScript, HTML5, and CSS3. Experienced in building responsive single-page web applications and consuming REST APIs.

    TECHNICAL SKILLS
    Frontend: HTML, CSS, JavaScript, TypeScript, React, Vue, Redux, Vue.js, React.js
    Web & API: REST API, Node.js, Express, Tailwind CSS
    Tools & Version Control: Git, GitHub, Webpack, Agile

    EXPERIENCE
    Frontend React Developer | Web Craft Studios (2021 - Present)
    - Built responsive web interfaces using React, Redux Toolkit, and TypeScript.
    - Improved page load speeds by 40% through DOM optimization and bundle splitting.
    - Integrated asynchronous REST APIs and managed complex state management.

    EDUCATION
    B.S. in Information Technology | UC Berkeley
    """
    create_pdf("sample_frontend_resume.pdf", frontend_text)

    # 4. DevOps Resume
    devops_text = """
    DAVID MILLER
    DevOps & Cloud Engineer
    Email: david.miller@example.com | GitHub: github.com/dmiller-devops

    SUMMARY
    Certified AWS DevOps Engineer with expertise in automation, cloud architecture, infrastructure-as-code, and container orchestration. Skilled in AWS, Docker, Kubernetes, Terraform, Linux, Jenkins, and CI/CD.

    TECHNICAL SKILLS
    Cloud & Infrastructure: AWS, Azure, GCP, Terraform, Linux, Ansible
    Containers & CI/CD: Docker, Kubernetes, Jenkins, CI/CD, Git, GitHub
    Programming & Scripting: Python, Shell, Go

    EXPERIENCE
    Senior DevOps Engineer | Cloud Scale Inc. (2020 - Present)
    - Automated AWS cloud provisioning using Terraform and CloudFormation scripts.
    - Managed multi-cluster Kubernetes infrastructure running microservices.
    - Constructed zero-downtime CI/CD deployment pipelines using Jenkins and Git.

    EDUCATION
    B.S. in Computer Engineering | Georgia Tech
    """
    create_pdf("sample_devops_resume.pdf", devops_text)

    # 5. Minimal Resume
    minimal_text = """
    JOHN DOE
    Junior Developer
    Email: john@example.com

    SKILLS
    Python, SQL, HTML, Git

    EXPERIENCE
    Junior Software Assistant | Small Tech Company (2023 - Present)
    - Assisted in writing basic Python automation scripts and SQL queries.
    """
    create_pdf("sample_minimal_resume.pdf", minimal_text)

    # 6. Scanned/Image PDF (Empty text content)
    scanned_path = TESTS_DIR / "sample_scanned_resume.pdf"
    doc_scanned = fitz.open()
    doc_scanned.new_page()  # Empty blank page with 0 text
    doc_scanned.save(str(scanned_path))
    doc_scanned.close()
    print(f"Created Scanned/Empty PDF: {scanned_path}")

    # 7. Non-PDF invalid file
    docx_path = TESTS_DIR / "sample_invalid.docx"
    with open(docx_path, "w", encoding="utf-8") as f:
        f.write("This is a Word Document file format placeholder for testing invalid file rejection.")
    print(f"Created Invalid DOCX file: {docx_path}")

if __name__ == "__main__":
    generate_all_test_files()
