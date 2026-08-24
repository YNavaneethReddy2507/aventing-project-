import sys
import pandas as pd
from pathlib import Path
from src.config import JOBS_CSV_PATH, MODEL_PATH, ensure_directories
from src.preprocessing import clean_text
from src.tfidf_model import train_vectorizer, save_vectorizer

def run_training() -> bool:
    """
    Train TF-IDF model on job description dataset and save model to disk.
    
    Returns:
        True if training succeeded, False otherwise.
    """
    ensure_directories()

    print("===========================================")
    print("              MODEL TRAINING               ")
    print("===========================================\n")

    if not JOBS_CSV_PATH.exists():
        print(f"Error: Job dataset not found at '{JOBS_CSV_PATH}'.")
        return False

    try:
        jobs_df = pd.read_csv(JOBS_CSV_PATH)
    except Exception as e:
        print(f"Error reading dataset: {e}")
        return False

    required_cols = {'job_id', 'job_title', 'job_description', 'required_skills'}
    if not required_cols.issubset(set(jobs_df.columns)):
        missing = required_cols - set(jobs_df.columns)
        print(f"Error: Dataset is missing required columns: {missing}")
        return False

    job_count = len(jobs_df)
    print(f"Jobs loaded: {job_count}")

    print("\nPreprocessing job descriptions...")
    clean_corpus = []
    for idx, row in jobs_df.iterrows():
        # Combine title, required skills, and full description for rich TF-IDF representation
        text_content = f"{row['job_title']} {row['required_skills']} {row['job_description']}"
        clean_corpus.append(clean_text(text_content))

    print("Training TF-IDF vectorizer...")
    vectorizer = train_vectorizer(clean_corpus)

    vocab_size = len(vectorizer.vocabulary_)
    print(f"\nVocabulary size: {vocab_size}")

    saved_path = save_vectorizer(vectorizer, MODEL_PATH)
    print(f"\nModel saved:\n{saved_path.relative_to(Path.cwd()) if saved_path.is_relative_to(Path.cwd()) else saved_path}")

    print("\nTraining completed successfully.\n")
    return True

if __name__ == "__main__":
    success = run_training()
    sys.exit(0 if success else 1)
