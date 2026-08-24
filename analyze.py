import sys
import argparse
import pandas as pd
from pathlib import Path
from src.config import (
    JOBS_CSV_PATH,
    MODEL_PATH,
    ensure_directories
)
from src.pdf_parser import extract_text_from_pdf, PDFParseError
from src.preprocessing import clean_text
from src.skill_extractor import extract_skills, flatten_skills
from src.tfidf_model import load_vectorizer, ModelNotFoundError
from src.recommender import recommend_jobs
from src.skill_gap import analyze_skill_gap
from src.report_generator import (
    generate_rule_based_suggestions,
    print_cli_report,
    save_analysis_json,
    generate_visualization_charts
)
from src.matcher import calculate_vector_similarity

def analyze_resume(pdf_path: str) -> bool:
    """
    Run full end-to-end resume analysis pipeline on a PDF resume file.
    """
    ensure_directories()

    print("\n=============================================")
    print("       AI RESUME ANALYZER & JOB MATCHER      ")
    print("=============================================\n")

    # Step 1 & 2: Validate and Extract PDF text
    print("[1/7] Loading PDF...")
    print("[2/7] Extracting resume text...")
    try:
        raw_text, pdf_metadata = extract_text_from_pdf(pdf_path)
    except PDFParseError as e:
        print(f"\nError: {str(e)}\n")
        return False
    except Exception as e:
        print(f"\nError: Unexpected failure while processing PDF: {str(e)}\n")
        return False

    print(f"✓ PDF parsed: {pdf_metadata['page_count']} page(s), {pdf_metadata['character_count']} characters extracted.\n")

    # Step 3: NLP Preprocessing
    print("[3/7] Processing NLP...")
    clean_resume = clean_text(raw_text)

    # Step 4: Skill Extraction
    print("[4/7] Extracting skills...")
    categorized_skills = extract_skills(raw_text)
    flat_skills = flatten_skills(categorized_skills)

    # Load Job Dataset & Vectorizer Model
    if not JOBS_CSV_PATH.exists():
        print(f"\nError: Job dataset not found at '{JOBS_CSV_PATH}'.\n")
        return False

    try:
        jobs_df = pd.read_csv(JOBS_CSV_PATH)
    except Exception as e:
        print(f"\nError loading job dataset: {str(e)}\n")
        return False

    try:
        vectorizer = load_vectorizer(MODEL_PATH)
    except ModelNotFoundError as e:
        print(f"\nError: {str(e)}\n")
        return False

    # Step 5: Matching Jobs
    print("[5/7] Matching jobs...")
    top_matches = recommend_jobs(clean_resume, jobs_df, vectorizer, top_n=5)
    
    if not top_matches:
        print("\nError: No job matches were generated.\n")
        return False

    best_match = top_matches[0]

    # Calculate similarity scores across entire job corpus for chart distribution
    if 'clean_description' not in jobs_df.columns:
        jobs_df['clean_description'] = jobs_df['job_description'].apply(lambda x: clean_text(f"{x['job_title']} {x['required_skills']} {x['job_description']}" if isinstance(x, dict) else str(x)))
    
    resume_vec = vectorizer.transform([clean_resume])
    # Build complete clean document string for each job row matching train.py logic
    job_corpus_clean = [clean_text(f"{row['job_title']} {row['required_skills']} {row['job_description']}") for _, row in jobs_df.iterrows()]
    job_vecs = vectorizer.transform(job_corpus_clean)
    all_scores = calculate_vector_similarity(resume_vec, job_vecs).tolist()

    # Step 6: Skill Gap Analysis
    print("[6/7] Performing skill-gap analysis...")
    skill_gap = analyze_skill_gap(flat_skills, best_match['required_skills'])
    suggestions = generate_rule_based_suggestions(best_match['job_title'], skill_gap, flat_skills)

    # Step 7: Generating Report & Visualizations
    print("[7/7] Generating report & visual charts...")
    save_analysis_json(pdf_metadata, categorized_skills, top_matches, skill_gap, suggestions)
    generate_visualization_charts(all_scores, top_matches, jobs_df)

    # Output CLI Report
    print_cli_report(pdf_metadata, categorized_skills, top_matches, skill_gap, suggestions)
    return True

def main():
    parser = argparse.ArgumentParser(description="AI Resume Analyzer & Job Matcher")
    parser.add_argument("pdf_path", nargs="?", help="Path to the PDF resume file")
    args = parser.parse_args()

    pdf_path = args.pdf_path

    if not pdf_path:
        print("=============================================")
        print("      AI RESUME ANALYZER & JOB MATCHER      ")
        print("=============================================\n")
        pdf_path = input("Please provide the path to your PDF resume:\n> ").strip()
        # Remove quotes if user wrapped path in quotes
        pdf_path = pdf_path.strip('"\'')

    analyze_resume(pdf_path)

if __name__ == "__main__":
    main()
