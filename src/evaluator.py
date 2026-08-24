import numpy as np
import pandas as pd
from typing import Dict, List, Any
from sklearn.feature_extraction.text import TfidfVectorizer
from src.matcher import calculate_vector_similarity
from src.preprocessing import clean_text

def evaluate_corpus_similarity(
    resume_clean_text: str,
    jobs_df: pd.DataFrame,
    vectorizer: TfidfVectorizer
) -> Dict[str, float]:
    """
    Compute statistical distribution of similarity scores across the job corpus.
    
    Args:
        resume_clean_text: Preprocessed text of resume.
        jobs_df: Jobs dataset.
        vectorizer: Fitted TF-IDF model.
        
    Returns:
        Dictionary of summary statistics.
    """
    if 'clean_description' not in jobs_df.columns:
        jobs_df['clean_description'] = jobs_df['job_description'].apply(lambda x: clean_text(str(x)))

    resume_vec = vectorizer.transform([resume_clean_text])
    job_vecs = vectorizer.transform(jobs_df['clean_description'])

    scores = calculate_vector_similarity(resume_vec, job_vecs)

    return {
        "mean_similarity": float(np.mean(scores)),
        "median_similarity": float(np.median(scores)),
        "std_similarity": float(np.std(scores)),
        "min_similarity": float(np.min(scores)),
        "max_similarity": float(np.max(scores)),
        "scores": scores.tolist()
    }

def print_evaluation_summary(metrics: Dict[str, float]):
    """Print formatted evaluation metrics."""
    print("\n" + "=" * 55)
    print("             CORPUS SIMILARITY EVALUATION             ")
    print("=" * 55)
    print(f"Mean Match Score:    {metrics['mean_similarity'] * 100:.2f}%")
    print(f"Median Match Score:  {metrics['median_similarity'] * 100:.2f}%")
    print(f"Std Deviation:       {metrics['std_similarity'] * 100:.2f}%")
    print(f"Min Match Score:     {metrics['min_similarity'] * 100:.2f}%")
    print(f"Max Match Score:     {metrics['max_similarity'] * 100:.2f}%")
    print("=" * 55 + "\n")
