import json
from pathlib import Path
from src.config import PROJECT_ROOT

notebook_path = PROJECT_ROOT / "notebooks" / "exploratory_analysis.ipynb"
notebook_path.parent.mkdir(parents=True, exist_ok=True)

nb_data = {
 "cells": [
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "# AI Resume Analyzer & Job Matcher - Exploratory Data Analysis & ML Pipeline\n",
    "\n",
    "This notebook demonstrates the end-to-end Machine Learning & NLP pipeline powering the **AI Resume Analyzer & Job Matcher**.\n",
    "\n",
    "## Notebook Contents\n",
    "1. **Dataset Loading & Overview**: Examining `data/jobs.csv` corpus.\n",
    "2. **NLP Text Preprocessing**: Domain-aware text cleaning preserving `C++`, `.NET`, `CI/CD`, `Node.js`, `REST API`, etc.\n",
    "3. **Categorized Skill Extraction Engine**: Extracting skills across 7 engineering categories.\n",
    "4. **TF-IDF Vectorization**: Document representation using unigrams and bigrams.\n",
    "5. **Cosine Similarity & Recommendation**: Mathematical similarity ranking between resumes and job roles.\n",
    "6. **Skill Gap Analysis**: Mathematical skill set intersection and coverage computation.\n",
    "7. **Visualizations**: Skill frequencies and similarity distributions."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "import sys\n",
    "import pandas as pd\n",
    "import numpy as np\n",

    "import matplotlib.pyplot as plt\n",
    "import seaborn as sns\n",
    "from pathlib import Path\n",
    "\n",
    "# Ensure project modules are importable\n",
    "project_root = Path.cwd().parent if Path.cwd().name == 'notebooks' else Path.cwd()\n",
    "if str(project_root) not in sys.path:\n",
    "    sys.path.insert(0, str(project_root))\n",
    "\n",
    "from src.config import JOBS_CSV_PATH, MODEL_PATH\n",
    "from src.preprocessing import clean_text\n",
    "from src.skill_extractor import extract_skills, flatten_skills\n",
    "from src.tfidf_model import train_vectorizer, load_vectorizer\n",
    "from src.matcher import calculate_similarity, calculate_vector_similarity\n",
    "from src.recommender import recommend_jobs\n",
    "from src.skill_gap import analyze_skill_gap\n",
    "\n",
    "print('All dependencies imported successfully!')"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 1. Dataset Loading & Inspection"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "jobs_df = pd.read_csv(JOBS_CSV_PATH)\n",
    "print(f'Total Job Listings: {len(jobs_df)}')\n",
    "jobs_df.head()"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 2. Text Preprocessing Demonstration\n",
    "Let's test `clean_text()` to verify that special technical terms like `C++`, `.NET`, `Node.js`, and `CI/CD` are strictly preserved."
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "sample_raw_text = 'Senior Software Engineer proficient in C++, C#, .NET Core, Node.js, and CI/CD automation.'\n",
    "cleaned_sample = clean_text(sample_raw_text)\n",
    "print('Raw Text:    ', sample_raw_text)\n",
    "print('Cleaned Text:', cleaned_sample)"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 3. Skill Extraction Engine"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "sample_resume = 'Experience with Python, PyTorch, TensorFlow, Scikit-learn, Docker, AWS, PostgreSQL, and REST API.'\n",
    "extracted_cat = extract_skills(sample_resume)\n",
    "flat_skills = flatten_skills(extracted_cat)\n",
    "print('Categorized Skills:', extracted_cat)\n",
    "print('Flat Skills List:  ', flat_skills)"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 4. TF-IDF Model Training & Vector Transformation"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "clean_corpus = [clean_text(f\"{row['job_title']} {row['required_skills']} {row['job_description']}\") for _, row in jobs_df.iterrows()]\n",
    "vectorizer = train_vectorizer(clean_corpus)\n",
    "print(f'TF-IDF Vocabulary Size: {len(vectorizer.vocabulary_)}')\n",
    "feature_names = vectorizer.get_feature_names_out()\n",
    "print('Sample Features:', list(feature_names[:15]))"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 5. Cosine Similarity & Recommendation Engine\n",
    "\n",
    "Similarity Equation:\n",
    "$$\\text{Cosine Similarity}(\\mathbf{A}, \\mathbf{B}) = \\frac{\\mathbf{A} \\cdot \\mathbf{B}}{\\|\\mathbf{A}\\| \\|\\mathbf{B}\\|}$$"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "top_recommendations = recommend_jobs(clean_text(sample_resume), jobs_df, vectorizer, top_n=5)\n",
    "top_recs_df = pd.DataFrame(top_recommendations)\n",
    "top_recs_df[['rank', 'job_title', 'match_percentage', 'required_skills']]"
   ]
  },
  {
   "cell_type": "markdown",
   "metadata": {},
   "source": [
    "## 6. Skill Gap Analysis"
   ]
  },
  {
   "cell_type": "code",
   "execution_count": None,
   "metadata": {},
   "outputs": [],
   "source": [
    "best_job_skills = top_recommendations[0]['required_skills']\n",
    "gap_results = analyze_skill_gap(flat_skills, best_job_skills)\n",
    "print('Top Job Match:    ', top_recommendations[0]['job_title'])\n",
    "print('Skill Coverage %: ', gap_results['skill_coverage_str'])\n",
    "print('Matched Skills:   ', gap_results['matched_skills'])\n",
    "print('Missing Skills:   ', gap_results['missing_skills'])"
   ]
  }
 ],
 "metadata": {
  "language_info": {
   "name": "python"
  }
 },
 "nbformat": 4,
 "nbformat_minor": 2
}

with open(notebook_path, "w", encoding="utf-8") as f:
    json.dump(nb_data, f, indent=1)

print(f"Created notebook at: {notebook_path}")
