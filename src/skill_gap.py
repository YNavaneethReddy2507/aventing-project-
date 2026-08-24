from typing import Dict, List, Set, Any
from src.skill_extractor import extract_flat_skills

def normalize_skill(skill: str) -> str:
    """Normalize skill string for case-insensitive matching."""
    return skill.strip().lower()

def analyze_skill_gap(
    resume_skills: List[str],
    job_required_skills_input: str | List[str]
) -> Dict[str, Any]:
    """
    Perform mathematical skill gap analysis between resume skills and job required skills.
    
    Args:
        resume_skills: List of technical skills extracted from the resume.
        job_required_skills_input: List or comma-separated string of required skills for a target job.
        
    Returns:
        Dictionary containing:
          - matched_skills: List of skills present in both resume and job.
          - missing_skills: List of skills required by job but absent in resume.
          - total_job_skills_count: Integer total of required job skills.
          - matched_count: Integer count of matched skills.
          - missing_count: Integer count of missing skills.
          - skill_coverage_pct: Mathematical percentage of job skills covered (float 0-100).
          - skill_coverage_str: Formatted percentage string (e.g., "78.0%").
    """
    # 1. Parse required job skills
    if isinstance(job_required_skills_input, str):
        # Split by comma or extract via taxonomy if string
        raw_list = [s.strip() for s in job_required_skills_input.split(",") if s.strip()]
        # Also include skills extracted via taxonomy from job text to be comprehensive
        extracted_job_skills = extract_flat_skills(job_required_skills_input)
        combined_job_skills = list(set(raw_list + extracted_job_skills))
    else:
        combined_job_skills = list(job_required_skills_input)

    # Clean and create map of normalized -> canonical display format
    job_skill_map: Dict[str, str] = {normalize_skill(s): s for s in combined_job_skills}
    resume_skill_set: Set[str] = {normalize_skill(s) for s in resume_skills}

    matched_skills = []
    missing_skills = []

    for norm_skill, canonical_skill in job_skill_map.items():
        if norm_skill in resume_skill_set:
            matched_skills.append(canonical_skill)
        else:
            missing_skills.append(canonical_skill)

    total_job_skills = len(job_skill_map)
    matched_count = len(matched_skills)
    missing_count = len(missing_skills)

    if total_job_skills > 0:
        coverage_pct = round((matched_count / total_job_skills) * 100.0, 2)
    else:
        coverage_pct = 100.0 if matched_count > 0 else 0.0

    return {
        "matched_skills": sorted(matched_skills),
        "missing_skills": sorted(missing_skills),
        "total_job_skills_count": total_job_skills,
        "matched_count": matched_count,
        "missing_count": missing_count,
        "skill_coverage_pct": coverage_pct,
        "skill_coverage_str": f"{int(round(coverage_pct))}%"
    }
