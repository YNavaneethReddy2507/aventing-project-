import sys
import json
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend for server/CLI rendering
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
from typing import Dict, List, Any
from pathlib import Path
from src.config import (
    ANALYSIS_JSON_PATH,
    SIMILARITY_DIST_PATH,
    TOP_MATCHES_PATH,
    SKILL_FREQ_PATH,
    RESULTS_DIR
)

# Reconfigure stdout to UTF-8 on Windows terminals to support checkmarks cleanly
if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass


def generate_rule_based_suggestions(
    best_job_title: str,
    skill_gap: Dict[str, Any],
    detected_skills_flat: List[str]
) -> List[str]:
    """
    Generate deterministic, explainable career suggestions based on skill gap analysis.
    
    Args:
        best_job_title: Title of the top matched job role.
        skill_gap: Output dictionary from analyze_skill_gap().
        detected_skills_flat: List of detected resume skills.
        
    Returns:
        List of suggestion strings.
    """
    suggestions = []
    missing = skill_gap.get("missing_skills", [])
    coverage = skill_gap.get("skill_coverage_pct", 0)

    suggestions.append(f"Your background shows strong alignment with **{best_job_title}** roles.")

    if coverage >= 80:
        suggestions.append("Outstanding technical skill coverage for this role! You meet almost all key requirements.")
    elif coverage >= 50:
        suggestions.append(f"Good technical foundation (Coverage: {skill_gap.get('skill_coverage_str')}). Closing a few key skill gaps will make your resume top-tier.")
    else:
        suggestions.append(f"Initial alignment detected (Coverage: {skill_gap.get('skill_coverage_str')}). Focus on mastering the primary core skills listed below.")

    if missing:
        top_missing = missing[:3]
        for skill in top_missing:
            suggestions.append(f"Consider learning or highlighting experience with **{skill}**.")

    return suggestions

def print_cli_report(
    pdf_metadata: Dict[str, Any],
    categorized_skills: Dict[str, List[str]],
    top_matches: List[Dict[str, Any]],
    skill_gap: Dict[str, Any],
    suggestions: List[str]
):
    """
    Print a clean, professional, visually styled terminal report.
    """
    print("\n" + "=" * 65)
    print("             AI RESUME ANALYZER & JOB MATCHER             ")
    print("=" * 65 + "\n")

    print("Resume File:")
    print(f"  {pdf_metadata.get('file_name', 'resume.pdf')}")
    print(f"Pages: {pdf_metadata.get('page_count', 1)} | Characters: {pdf_metadata.get('character_count', 0)}")
    print("Status: ✓ Successfully processed\n")

    print("-" * 65)
    print("DETECTED TECHNICAL SKILLS")
    print("-" * 65)
    has_skills = False
    for category, skills in categorized_skills.items():
        if skills:
            has_skills = True
            print(f"\n{category}:")
            for skill in skills:
                print(f"  ✓ {skill}")
    if not has_skills:
        print("  (No predefined technical skills recognized)")
    print()

    print("-" * 65)
    print("TOP JOB MATCHES")
    print("-" * 65)
    print(f"{'Rank':<6}{'Job Role':<35}{'Match Score'}")
    print("-" * 65)
    for job in top_matches:
        print(f"{job['rank']:<6}{job['job_title']:<35}{job['match_percentage']}")
    print()

    best_match = top_matches[0] if top_matches else {"job_title": "N/A", "match_percentage": "0.0%"}
    print("-" * 65)
    print("BEST MATCHING ROLE")
    print("-" * 65)
    print(f"Role:        {best_match['job_title']}")
    print(f"Match Score: {best_match['match_percentage']}")
    print()

    print("-" * 65)
    print("SKILL GAP ANALYSIS")
    print("-" * 65)
    print(f"Skill Coverage: {skill_gap.get('skill_coverage_str', '0%')}\n")

    print("Matched Skills:")
    if skill_gap.get("matched_skills"):
        for skill in skill_gap["matched_skills"]:
            print(f"  ✓ {skill}")
    else:
        print("  (None)")

    print("\nMissing Skills:")
    if skill_gap.get("missing_skills"):
        for skill in skill_gap["missing_skills"]:
            print(f"  ✗ {skill}")
    else:
        print("  (None)")
    print()

    print("-" * 65)
    print("RECOMMENDATIONS")
    print("-" * 65)
    for idx, sug in enumerate(suggestions, 1):
        clean_sug = sug.replace("**", "")
        print(f"{idx}. {clean_sug}")

    print("\n" + "=" * 65)
    print("Analysis completed successfully.")
    print("=" * 65 + "\n")

def save_analysis_json(
    pdf_metadata: Dict[str, Any],
    categorized_skills: Dict[str, List[str]],
    top_matches: List[Dict[str, Any]],
    skill_gap: Dict[str, Any],
    suggestions: List[str],
    save_path: str | Path = ANALYSIS_JSON_PATH
) -> Path:
    """Save full analysis data to a structured JSON file."""
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    best_match = top_matches[0] if top_matches else {}

    data = {
        "resume_file": pdf_metadata.get("file_name"),
        "pdf_metadata": pdf_metadata,
        "detected_skills": categorized_skills,
        "top_job_matches": top_matches,
        "best_match": {
            "job_title": best_match.get("job_title"),
            "match_percentage": best_match.get("match_percentage"),
            "similarity_score": best_match.get("similarity_score")
        },
        "skill_gap": skill_gap,
        "recommendations": [s.replace("**", "") for s in suggestions]
    }

    path_obj = Path(save_path).resolve()
    with open(path_obj, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4)

    return path_obj

def generate_visualization_charts(
    all_similarity_scores: List[float],
    top_matches: List[Dict[str, Any]],
    jobs_df: pd.DataFrame
):
    """
    Generate professional presentation charts in results/ directory:
      1. similarity_distribution.png
      2. top_job_matches.png
      3. skill_frequency.png
    """
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    plt.style.use('seaborn-v0_8-darkgrid' if 'seaborn-v0_8-darkgrid' in plt.style.available else 'default')

    # Chart 1: Similarity Distribution
    fig, ax = plt.subplots(figsize=(8, 5))
    pct_scores = [s * 100 for s in all_similarity_scores]
    sns.histplot(pct_scores, kde=True, color='#2b5c8f', ax=ax, bins=10)
    ax.set_title('Resume-Job Similarity Distribution Across Corpus', fontsize=14, fontweight='bold', pad=15)
    ax.set_xlabel('Match Score (%)', fontsize=12)
    ax.set_ylabel('Job Count', fontsize=12)
    plt.tight_layout()
    fig.savefig(SIMILARITY_DIST_PATH, dpi=300)
    plt.close(fig)

    # Chart 2: Top Job Matches
    fig, ax = plt.subplots(figsize=(9, 5))
    roles = [m['job_title'] for m in reversed(top_matches)]
    scores = [m['similarity_score'] * 100 for m in reversed(top_matches)]

    colors = ['#1f77b4' if i == len(scores) - 1 else '#6baed6' for i in range(len(scores))]
    bars = ax.barh(roles, scores, color=colors, height=0.55)

    ax.set_xlim(0, 100)
    ax.set_title('Top 5 Job Role Matches', fontsize=14, fontweight='bold', pad=15)
    ax.set_xlabel('Match Percentage (%)', fontsize=12)

    for bar in bars:
        width = bar.get_width()
        ax.text(width + 1.5, bar.get_y() + bar.get_height()/2, f"{width:.1f}%",
                va='center', ha='left', fontsize=10, fontweight='bold', color='#333333')

    plt.tight_layout()
    fig.savefig(TOP_MATCHES_PATH, dpi=300)
    plt.close(fig)

    # Chart 3: Skill Frequency in Job Dataset
    fig, ax = plt.subplots(figsize=(10, 6))
    all_req_skills = []
    if 'required_skills' in jobs_df.columns:
        for sk_str in jobs_df['required_skills'].dropna():
            for sk in str(sk_str).split(','):
                cleaned = sk.strip()
                if cleaned:
                    all_req_skills.append(cleaned)

    if all_req_skills:
        skill_counts = pd.Series(all_req_skills).value_counts().head(12)
        sns.barplot(x=skill_counts.values, y=skill_counts.index, hue=skill_counts.index, palette='crest', legend=False, ax=ax)
        ax.set_title('Top Required Skills in Job Corpus', fontsize=14, fontweight='bold', pad=15)

        ax.set_xlabel('Job Listing Frequency', fontsize=12)
        ax.set_ylabel('Skill Name', fontsize=12)
        plt.tight_layout()
        fig.savefig(SKILL_FREQ_PATH, dpi=300)
    plt.close(fig)
