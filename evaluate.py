import sys
import pandas as pd
from pathlib import Path

# Reconfigure stdout to UTF-8 on Windows terminals
if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

from src.config import JOBS_CSV_PATH, MODEL_PATH, ensure_directories
from src.tfidf_model import load_vectorizer, ModelNotFoundError
from src.preprocessing import clean_text
from src.evaluator import evaluate_corpus_similarity, print_evaluation_summary
from src.recommender import recommend_jobs


BENCHMARK_PROFILES = [
    {
        "name": "Machine Learning / AI Profile",
        "text": "Senior Machine Learning Engineer with 5 years experience in Python, PyTorch, TensorFlow, Scikit-learn, Pandas, NumPy, NLP, Deep Learning, and AWS deployment.",
        "expected_category": ["Machine Learning Engineer", "AI Engineer", "Data Scientist", "NLP Engineer"]
    },
    {
        "name": "Java Backend Profile",
        "text": "Backend Java Developer skilled in Java, Spring Boot, Microservices, REST API, MySQL, PostgreSQL, Docker, Git, and JUnit testing.",
        "expected_category": ["Java Developer", "Backend Developer", "Software Engineer"]
    },
    {
        "name": "Frontend React Profile",
        "text": "Frontend React Developer with mastery in HTML5, CSS3, JavaScript, TypeScript, React, Redux, REST API, Webpack, and UI responsive design.",
        "expected_category": ["Frontend Developer", "React Developer", "Web Application Developer"]
    },
    {
        "name": "DevOps Cloud Profile",
        "text": "DevOps Cloud Engineer experienced in AWS, Docker, Kubernetes, Linux, Terraform, CI/CD, Jenkins, Python scripting, and Ansible.",
        "expected_category": ["DevOps Engineer", "Cloud Engineer", "AWS Engineer", "Site Reliability Engineer (SRE)"]
    }
]

def run_evaluation() -> bool:
    ensure_directories()
    print("===========================================")
    print("         SYSTEM EVALUATION SUITE           ")
    print("===========================================\n")

    if not JOBS_CSV_PATH.exists():
        print(f"Error: Job dataset not found at '{JOBS_CSV_PATH}'.")
        return False

    try:
        jobs_df = pd.read_csv(JOBS_CSV_PATH)
        vectorizer = load_vectorizer(MODEL_PATH)
    except ModelNotFoundError as e:
        print(f"Error: {str(e)}")
        return False
    except Exception as e:
        print(f"Error loading evaluation dependencies: {str(e)}")
        return False

    print(f"Dataset Size: {len(jobs_df)} jobs loaded.")
    print(f"Vocabulary Size: {len(vectorizer.vocabulary_)} features.\n")

    top1_hits = 0
    top3_hits = 0
    total_profiles = len(BENCHMARK_PROFILES)

    print("-" * 65)
    print("BENCHMARK CANDIDATE PROFILE EVALUATION")
    print("-" * 65)

    for profile in BENCHMARK_PROFILES:
        clean_res = clean_text(profile["text"])
        top_recs = recommend_jobs(clean_res, jobs_df, vectorizer, top_n=5)
        top1_role = top_recs[0]["job_title"] if top_recs else "None"
        top3_roles = [r["job_title"] for r in top_recs[:3]]

        is_top1 = top1_role in profile["expected_category"]
        is_top3 = any(r in profile["expected_category"] for r in top3_roles)

        if is_top1:
            top1_hits += 1
        if is_top3:
            top3_hits += 1

        status_str = "[HIT (Top 1)]" if is_top1 else ("[HIT (Top 3)]" if is_top3 else "[MISS]")
        print(f"\nProfile:  {profile['name']}")
        print(f"Top Match: {top1_role} ({top_recs[0]['match_percentage']}) [{status_str}]")
        print(f"Top 3:     {', '.join(top3_roles)}")

    top1_acc = (top1_hits / total_profiles) * 100.0
    top3_acc = (top3_hits / total_profiles) * 100.0

    print("\n" + "=" * 65)
    print("BENCHMARK METRICS SUMMARY")
    print("=" * 65)
    print(f"Top-1 Recommendation Hit Rate: {top1_acc:.1f}% ({top1_hits}/{total_profiles})")
    print(f"Top-3 Recommendation Hit Rate: {top3_acc:.1f}% ({top3_hits}/{total_profiles})")

    # Overall corpus stats on first profile as sample
    sample_metrics = evaluate_corpus_similarity(clean_text(BENCHMARK_PROFILES[0]["text"]), jobs_df, vectorizer)
    print_evaluation_summary(sample_metrics)

    print("Evaluation completed successfully.\n")
    return True

if __name__ == "__main__":
    success = run_evaluation()
    sys.exit(0 if success else 1)
