import os
from pathlib import Path
from typing import List, Tuple, Any
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from src.config import (
    MODEL_PATH,
    TFIDF_NGRAM_RANGE,
    TFIDF_MAX_FEATURES,
    TFIDF_SUBLINEAR_TF
)

class ModelNotFoundError(Exception):
    """Exception raised when TF-IDF vectorizer file is missing."""
    pass

def create_vectorizer() -> TfidfVectorizer:
    """
    Initialize a TfidfVectorizer with project configuration parameters.
    
    Returns:
        Unfitted TfidfVectorizer instance.
    """
    return TfidfVectorizer(
        ngram_range=TFIDF_NGRAM_RANGE,
        max_features=TFIDF_MAX_FEATURES,
        sublinear_tf=TFIDF_SUBLINEAR_TF
    )

def train_vectorizer(corpus: List[str]) -> TfidfVectorizer:
    """
    Train a new TfidfVectorizer on a text corpus.
    
    Args:
        corpus: List of clean text documents (e.g. preprocessed job descriptions).
        
    Returns:
        Fitted TfidfVectorizer instance.
    """
    if not corpus:
        raise ValueError("Corpus cannot be empty for training TF-IDF vectorizer.")

    vectorizer = create_vectorizer()
    vectorizer.fit(corpus)
    return vectorizer

def save_vectorizer(vectorizer: TfidfVectorizer, save_path: str | Path = MODEL_PATH) -> Path:
    """
    Save trained TF-IDF vectorizer to disk using joblib.
    
    Args:
        vectorizer: Fitted TfidfVectorizer instance.
        save_path: Destination path.
        
    Returns:
        Path to saved model.
    """
    save_path = Path(save_path).resolve()
    save_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(vectorizer, save_path)
    return save_path

def load_vectorizer(model_path: str | Path = MODEL_PATH) -> TfidfVectorizer:
    """
    Load saved TF-IDF vectorizer from disk.
    
    Args:
        model_path: Path to .pkl model file.
        
    Returns:
        Fitted TfidfVectorizer instance.
        
    Raises:
        ModelNotFoundError: If model file does not exist.
    """
    path_obj = Path(model_path).resolve()
    if not path_obj.exists():
        raise ModelNotFoundError(
            f"Trained model not found at '{path_obj}'.\n"
            "Please run 'python train.py' first to train and save the TF-IDF model."
        )

    return joblib.load(path_obj)
