import os
from pathlib import Path

# Base Paths
PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = PROJECT_ROOT / "data"
MODELS_DIR = PROJECT_ROOT / "models"
RESULTS_DIR = PROJECT_ROOT / "results"
TESTS_DIR = PROJECT_ROOT / "tests"

# File Paths
JOBS_CSV_PATH = DATA_DIR / "jobs.csv"
MODEL_PATH = MODELS_DIR / "tfidf_vectorizer.pkl"
ANALYSIS_JSON_PATH = RESULTS_DIR / "analysis.json"
SIMILARITY_DIST_PATH = RESULTS_DIR / "similarity_distribution.png"
TOP_MATCHES_PATH = RESULTS_DIR / "top_job_matches.png"
SKILL_FREQ_PATH = RESULTS_DIR / "skill_frequency.png"

# Validation & Processing Constants
MIN_PDF_CHARACTERS = 50
DEFAULT_TOP_N_RECOMMENDATIONS = 5

# TF-IDF Model Settings
TFIDF_NGRAM_RANGE = (1, 2)
TFIDF_MAX_FEATURES = 10000
TFIDF_SUBLINEAR_TF = True

def ensure_directories():
    """Ensure all required directories exist."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    TESTS_DIR.mkdir(parents=True, exist_ok=True)
