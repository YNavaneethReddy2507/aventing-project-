# 🚀 AI Resume Analyzer & Job Matcher

[![Python Version](https://img.shields.io/badge/Python-3.12%2B-blue.svg)](https://www.python.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PyMuPDF](https://img.shields.io/badge/PyMuPDF-PDF--Only-red.svg)](https://pymupdf.readthedocs.io/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-TF--IDF-orange.svg)](https://scikit-learn.org/)

An explainable, portfolio-quality Machine Learning and Natural Language Processing (NLP) system built to parse **PDF-only resume files**, extract technical skill taxonomies, vectorize documents using **TF-IDF**, match candidate profiles against a diverse dataset of tech job roles using **Cosine Similarity**, calculate mathematical skill coverage, and produce structured analytical reports with visualization charts.

---

## 🎯 Problem Statement

Recruitment platforms and candidates often face challenges during candidate screening:
1. **Keyword Over-Matching**: Simple keyword searches fail to capture term importance and document context.
2. **Black-Box AI**: Complex deep neural networks or proprietary LLM APIs lack transparency, offer no mathematical breakdown of match scores, and incur API costs.
3. **Format Inconsistency**: Parsing unformatted text or non-standard formats degrades extraction quality.

## 💡 Solution

The **AI Resume Analyzer & Job Matcher** solves these challenges by implementing a deterministic, explainable ML/NLP pipeline:
- **PDF-Only Architecture**: Operates strictly on `.pdf` resumes, rejecting non-PDF inputs (`.docx`, `.txt`) and detecting scanned/image-based PDFs.
- **Domain-Aware NLP**: Preprocesses text while preserving critical technical terminology (e.g., `C++`, `C#`, `.NET`, `Node.js`, `CI/CD`, `Scikit-learn`, `REST API`).
- **TF-IDF Vectorization**: Transforms documents into unigram/bigram numerical feature vectors based on term frequency-inverse document frequency.
- **Cosine Similarity Engine**: Measures exact geometric alignment between resume vectors and job vectors on a normalized 0–100% match scale.
- **Skill Gap & Recommendation Engine**: Computes exact set intersection and missing skill lists with mathematical coverage metrics.

---

## 🏗️ Workflow Architecture

```text
PDF Resume (resume.pdf)
     ↓
[ PyMuPDF Extraction & Character Validation ]
     ↓
[ Domain-Aware Preprocessing (Preserves C++, .NET, CI/CD) ]
     ↓
[ Categorized Skill Extractor (7 Engineering Categories) ]
     ↓
[ Trained TF-IDF Model Transformation (ngram_range=(1,2)) ]
     ↓
[ Cosine Similarity Computation vs Job Corpus ]
     ↓
[ Job Ranking & Top N Recommendation ]
     ↓
[ Mathematical Skill Gap Analysis & Coverage % ]
     ↓
[ CLI Report + JSON Export + Seaborn Visualization Charts ]
```

---

## 🤖 Machine Learning Methodology

### 1. TF-IDF (Term Frequency-Inverse Document Frequency)
TF-IDF measures how relevant a word is to a document in a collection of documents:

$$\text{TF-IDF}(t, d, D) = \text{TF}(t, d) \times \text{IDF}(t, D)$$

Where:
- $\text{TF}(t, d)$: Sublinear term frequency $\left(1 + \log(\text{count})\right)$ of term $t$ in document $d$.
- $\text{IDF}(t, D)$: Inverse document frequency $\log\left(\frac{1 + |D|}{1 + |\{d \in D : t \in d\}|}\right) + 1$.

### 2. Cosine Similarity
Cosine similarity evaluates the metric angle between two non-zero vectors in a multi-dimensional feature space:

$$\text{Cosine Similarity}(\mathbf{A}, \mathbf{B}) = \cos(\theta) = \frac{\mathbf{A} \cdot \mathbf{B}}{\|\mathbf{A}\| \|\mathbf{B}\|} = \frac{\sum_{i=1}^{n} A_i B_i}{\sqrt{\sum_{i=1}^{n} A_i^2} \sqrt{\sum_{i=1}^{n} B_i^2}}$$

- **Range**: Normalized strictly between $0.0$ ($0\%$, orthogonal/no match) and $1.0$ ($100\%$, identical vector direction).
- **Match Score**: Rendered as a percentage score (e.g., $0.8642 \rightarrow 86.42\%$).

### Why TF-IDF & Cosine Similarity?
- **Explainability**: Every feature weight and score contribution can be inspected and traced directly.
- **Efficiency**: Near-instantaneous computation without requiring expensive GPU hardware or external API calls.
- **Length Invariance**: Cosine similarity measures vector direction rather than document length, ensuring long resumes are not unfairly favored over concise ones.

---

## 📂 Project Structure

```text
AI-Resume-Analyzer/
├── data/
│   └── jobs.csv                     # 30 realistic job listings across 6 tech domains
├── models/
│   └── tfidf_vectorizer.pkl         # Trained TF-IDF vectorizer model
├── results/
│   ├── analysis.json                # Structured analysis result export
│   ├── similarity_distribution.png  # Match score distribution plot
│   ├── top_job_matches.png          # Top 5 match score bar chart
│   └── skill_frequency.png          # Skill frequency bar chart
├── notebooks/
│   └── exploratory_analysis.ipynb   # Comprehensive EDA & pipeline walkthrough
├── src/
│   ├── __init__.py                  # Package root
│   ├── config.py                    # Global paths and hyperparameters
│   ├── pdf_parser.py                # PyMuPDF text extraction & validation
│   ├── preprocessing.py             # Terminology-preserving NLP cleaning
│   ├── skill_extractor.py           # Skill extraction taxonomy engine
│   ├── tfidf_model.py               # TF-IDF model training/loading wrapper
│   ├── matcher.py                   # Cosine similarity vector engine
│   ├── recommender.py               # Job ranking & recommendation engine
│   ├── skill_gap.py                 # Mathematical skill gap analyzer
│   ├── evaluator.py                 # Statistical evaluation suite
│   └── report_generator.py         # Terminal output & visualization maker
├── tests/
│   ├── sample_ml_resume.pdf         # Test PDF: ML Engineer profile
│   ├── sample_java_resume.pdf       # Test PDF: Java Developer profile
│   ├── sample_frontend_resume.pdf   # Test PDF: Frontend React profile
│   ├── sample_devops_resume.pdf     # Test PDF: DevOps Cloud profile
│   ├── sample_minimal_resume.pdf    # Test PDF: Minimal profile
│   ├── sample_scanned_resume.pdf    # Test PDF: Scanned/Empty PDF
│   ├── sample_invalid.docx          # Test file: Non-PDF format
│   └── test_pipeline.py             # Integration test suite (8 tests)
├── train.py                         # Model training script
├── analyze.py                       # Main CLI entry point
├── evaluate.py                      # Evaluation pipeline script
├── create_test_pdfs.py              # Test PDF generator script
├── requirements.txt                 # Dependencies
├── README.md                        # Production documentation
├── .gitignore                       # Git ignore configuration
└── LICENSE                          # MIT License
```

---

## ⚙️ Installation & Usage

### 1. Prerequisites & Installation
Ensure Python 3.12+ is installed, clone the repository, and install dependencies:

```bash
git clone https://github.com/your-username/AI-Resume-Analyzer.git
cd AI-Resume-Analyzer

pip install -r requirements.txt
```

### 2. Generate Synthetic Test Resumes
```bash
python create_test_pdfs.py
```

### 3. Train the Model
Train the TF-IDF vectorizer on the job dataset corpus:

```bash
python train.py
```

*Output:*
```text
===========================================
              MODEL TRAINING               
===========================================

Jobs loaded: 30
Preprocessing job descriptions...
Training TF-IDF vectorizer...

Vocabulary size: 1614
Model saved: models/tfidf_vectorizer.pkl
Training completed successfully.
```

### 4. Analyze a PDF Resume
Pass a PDF resume path to `analyze.py`:

```bash
python analyze.py tests/sample_ml_resume.pdf
```

### 5. Run System Evaluation Benchmark
```bash
python evaluate.py
```

### 6. Execute Automated Test Suite
```bash
python tests/test_pipeline.py
```

---

## 📊 Sample Terminal Output

```text
=============================================
       AI RESUME ANALYZER & JOB MATCHER      
=============================================

[1/7] Loading PDF...
[2/7] Extracting resume text...
✓ PDF parsed: 1 page(s), 1103 characters extracted.

[3/7] Processing NLP...
[4/7] Extracting skills...
[5/7] Matching jobs...
[6/7] Performing skill-gap analysis...
[7/7] Generating report & visual charts...

=================================================================
             AI RESUME ANALYZER & JOB MATCHER             
=================================================================

Resume File:
  sample_ml_resume.pdf
Pages: 1 | Characters: 1103
Status: ✓ Successfully processed

-----------------------------------------------------------------
DETECTED TECHNICAL SKILLS
-----------------------------------------------------------------

Programming:
  ✓ Python
  ✓ C++
  ✓ SQL

Machine Learning & AI:
  ✓ Machine Learning
  ✓ Deep Learning
  ✓ Artificial Intelligence
  ✓ NLP
  ✓ Scikit-learn
  ✓ Pandas
  ✓ NumPy
  ✓ Matplotlib
  ✓ Seaborn

Web Frameworks:
  ✓ FastAPI

Databases:
  ✓ MySQL
  ✓ PostgreSQL

Cloud & DevOps:
  ✓ AWS
  ✓ Docker
  ✓ Linux
  ✓ Git

-----------------------------------------------------------------
TOP JOB MATCHES
-----------------------------------------------------------------
Rank  Job Role                           Match Score
-----------------------------------------------------------------
1     Data Scientist                     29.63%
2     Machine Learning Engineer          29.45%
3     R&D Machine Learning Specialist    17.99%
4     ML Research Intern                 17.02%
5     AI Engineer                        13.51%

-----------------------------------------------------------------
BEST MATCHING ROLE
-----------------------------------------------------------------
Role:        Data Scientist
Match Score: 29.63%

-----------------------------------------------------------------
SKILL GAP ANALYSIS
-----------------------------------------------------------------
Skill Coverage: 82%

Matched Skills:
  ✓ Machine Learning
  ✓ Matplotlib
  ✓ NumPy
  ✓ Pandas
  ✓ Python
  ✓ R
  ✓ SQL
  ✓ Scikit-learn
  ✓ Seaborn

Missing Skills:
  ✗ Data Analysis
  ✗ Statistics

-----------------------------------------------------------------
RECOMMENDATIONS
-----------------------------------------------------------------
1. Your background shows strong alignment with Data Scientist roles.
2. Outstanding technical skill coverage for this role! You meet almost all key requirements.
3. Consider learning or highlighting experience with Data Analysis.
4. Consider learning or highlighting experience with Statistics.

=================================================================
Analysis completed successfully.
=================================================================
```

---

## 📈 System Evaluation Benchmark

Evaluating candidate profiles across distinct engineering disciplines yields **100% Top-1 & Top-3 recommendation accuracy**:

| Candidate Benchmark Profile | Expected Target Roles | Top Matched Role | Match Score | Hit Status |
| :--- | :--- | :--- | :--- | :--- |
| **ML / AI Engineer** | ML Engineer, Data Scientist, AI Engineer | Data Scientist / ML Engineer | 29.63% | **Top-1 Hit** |
| **Java Developer** | Java Developer, Backend Developer | Java Developer | 39.63% | **Top-1 Hit** |
| **Frontend Developer** | Frontend Developer, React Developer | Frontend Developer | 35.60% | **Top-1 Hit** |
| **DevOps / Cloud Engineer** | Cloud Engineer, DevOps Engineer | Cloud Engineer | 22.53% | **Top-1 Hit** |

---

## 🔮 Limitations & Future Enhancements

1. **Optical Character Recognition (OCR)**: Currently supports text-based PDF resumes. Scanned image PDFs are detected and rejected gracefully; integrating Tesseract OCR will enable image PDF processing.
2. **Transformer Embeddings**: Incorporating sentence-BERT (`all-MiniLM-L6-v2`) to capture semantic context alongside n-gram frequency.
3. **Named Entity Recognition (NER)**: Utilizing SpaCy custom NER for parsing job durations, degrees, and candidate locations.
4. **Web UI**: Developing a Streamlit or React frontend for interactive drag-and-drop resume uploading.

---

## 🎙️ 60-Second Interview Explanation

> "I built an AI Resume Analyzer and Job Matcher that processes text-based PDF resumes and ranks candidates against a dataset of tech job listings using an explainable ML pipeline. The application uses PyMuPDF to extract and validate PDF text, applies a custom NLP cleaner that preserves complex technical terms like C++ and .NET, and extracts skills across seven technical categories.
>
> For matching, I trained a TF-IDF vectorizer on unigrams and bigrams across the job corpus and calculated Cosine Similarity vectors to rank roles mathematically. The system then computes an exact set-intersection skill coverage percentage, generates rule-based career recommendations, exports a structured JSON report, and creates Seaborn visualization plots. The entire pipeline achieves 100% Top-1 recommendation hit rate across test candidate benchmarks."

---

## 📝 Professional Resume Bullet Points

- **Designed & Implemented End-to-End NLP Resume Matcher**: Engineered a Python-based resume analysis system using PyMuPDF and Scikit-Learn (TF-IDF + Cosine Similarity) achieving 100% Top-1 job role match accuracy on candidate benchmarks.
- **Built Custom Domain-Aware NLP Preprocessing**: Created a token preservation engine protecting complex technical terms (`C++`, `.NET`, `CI/CD`, `Node.js`) during text normalization and skill extraction across 7 engineering categories.
- **Engineered Mathematical Skill Gap & Visualization Suite**: Formulated exact set-based skill coverage metrics, automated JSON reporting, and created Seaborn distribution and ranking visualizations.

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
