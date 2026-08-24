import pandas as pd
import numpy as np
from typing import List, Dict, Any
from sklearn.feature_extraction.text import TfidfVectorizer
from src.matcher import calculate_vector_similarity
from src.preprocessing import clean_text
from src.config import DEFAULT_TOP_N_RECOMMENDATIONS

def recommend_jobs(
    resume_clean_text: str,
    jobs_df: pd.DataFrame,
    vectorizer: TfidfVectorizer,
    top_n: int = DEFAULT_TOP_N_RECOMMENDATIONS
) -> List[Dict[str, Any]]:
    """
    Rank all job descriptions against the resume and return the top N recommendations.
    
    Args:
        resume_clean_text: Preprocessed text of the resume.
        jobs_df: DataFrame containing job listings ('job_id', 'job_title', 'job_description', 'required_skills').
        vectorizer: Pre-fitted TfidfVectorizer instance.
        top_n: Number of top job matches to return.
        
    Returns:
        List of dictionaries representing top job recommendations sorted by similarity.
    """
    if jobs_df.empty:
        return []

    # Ensure clean job description column exists
    if 'clean_description' not in jobs_df.columns:
        jobs_df['clean_description'] = jobs_df['job_description'].apply(lambda x: clean_text(str(x)))

    # Transform resume text and job corpus using fitted vectorizer
    resume_vec = vectorizer.transform([resume_clean_text])
    job_vecs = vectorizer.transform(jobs_df['clean_description'])

    # Calculate similarity array
    sim_scores = calculate_vector_similarity(resume_vec, job_vecs)

    # Attach scores to a temporary DataFrame copy
    scored_df = jobs_df.copy()
    scored_df['similarity_score'] = sim_scores
    scored_df['match_percentage'] = scored_df['similarity_score'].apply(lambda s: f"{s * 100:.2f}%")

    # Sort descending by similarity score
    ranked_df = scored_df.sort_values(by='similarity_score', ascending=False).reset_index(drop=True)

    # Slice top N
    top_df = ranked_df.head(top_n)

    results = []
    for idx, row in top_df.iterrows():
        results.append({
            "rank": idx + 1,
            "job_id": int(row['job_id']) if 'job_id' in row else idx + 1,
            "job_title": str(row['job_title']),
            "similarity_score": round(float(row['similarity_score']), 4),
            "match_percentage": row['match_percentage'],
            "required_skills": str(row['required_skills']),
            "job_description": str(row['job_description'])
        })

    return results
