import numpy as np
from typing import Union, Tuple, List
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer

def calculate_similarity(
    resume_clean_text: str,
    job_clean_text: str,
    vectorizer: TfidfVectorizer
) -> Tuple[float, str]:
    """
    Calculate Cosine Similarity between preprocessed resume text and single job description.
    
    Args:
        resume_clean_text: Preprocessed text of resume.
        job_clean_text: Preprocessed text of job description.
        vectorizer: Pre-fitted TfidfVectorizer.
        
    Returns:
        Tuple containing:
          - Similarity float between 0.0 and 1.0
          - Formatted match percentage string (e.g., "86.42%")
    """
    # Transform both texts using the SAME fitted vectorizer
    vectors = vectorizer.transform([resume_clean_text, job_clean_text])
    resume_vector = vectors[0]
    job_vector = vectors[1]

    sim = float(cosine_similarity(resume_vector, job_vector)[0][0])
    # Clip to ensure bounds [0.0, 1.0] due to floating point precision
    sim_clipped = max(0.0, min(1.0, sim))
    match_pct = f"{sim_clipped * 100:.2f}%"

    return sim_clipped, match_pct

def calculate_vector_similarity(resume_vector, job_vectors) -> np.ndarray:
    """
    Calculate Cosine Similarity between a resume vector and a matrix of job vectors.
    
    Args:
        resume_vector: Sparse vector (1, N_features)
        job_vectors: Sparse matrix (M_jobs, N_features)
        
    Returns:
        1D numpy array of float similarity scores of length M_jobs.
    """
    sim_matrix = cosine_similarity(resume_vector, job_vectors)
    sim_scores = sim_matrix[0]
    # Clip values to [0.0, 1.0]
    return np.clip(sim_scores, 0.0, 1.0)
