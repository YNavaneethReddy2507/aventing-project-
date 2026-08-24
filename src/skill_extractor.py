import re
from typing import Dict, List, Set, Any

SKILL_TAXONOMY: Dict[str, List[str]] = {
    "Programming": [
        "Python", "Java", "C++", "C#", "C", "JavaScript", "TypeScript",
        "Go", "R", "SQL", "HTML", "CSS"
    ],
    "Machine Learning & AI": [
        "Machine Learning", "Deep Learning", "Artificial Intelligence",
        "NLP", "Natural Language Processing", "Computer Vision",
        "TensorFlow", "PyTorch", "Keras", "Scikit-learn", "Pandas",
        "NumPy", "Matplotlib", "Seaborn", "XGBoost", "Statistics", "OpenCV"
    ],
    "Web Frameworks": [
        "React", "Angular", "Vue", "Node.js", "Express", "Django",
        "Flask", "FastAPI", "Spring Boot", "Redux"
    ],
    "Databases": [
        "MySQL", "PostgreSQL", "MongoDB", "Oracle", "Redis", "SQLite"
    ],
    "Cloud & DevOps": [
        "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Linux",
        "Git", "GitHub", "Jenkins", "CI/CD", "Terraform"
    ],
    "Big Data": [
        "Spark", "Hadoop", "Kafka"
    ],
    "Core & Software Engineering": [
        "REST API", "Microservices", "Agile", "Jira", "Selenium",
        "PyTest", "Cybersecurity", "Data Structures", "Algorithms"
    ]
}

def _build_skill_pattern(skill: str) -> re.Pattern:
    """Build exact word/phrase boundary regex pattern for a skill."""
    escaped = re.escape(skill)
    
    # Handle skills with special characters like C++, C#, .NET
    if skill.lower() in ["c++", "c#", ".net"]:
        return re.compile(r'(?:^|\s|[^\w])' + escaped + r'(?:$|\s|[^\w])', re.IGNORECASE)
    
    # Single character skills like C or R need strict word boundary
    if len(skill) == 1:
        return re.compile(r'\b' + escaped + r'\b', re.IGNORECASE)
        
    return re.compile(r'\b' + escaped + r'\b', re.IGNORECASE)

# Precompile patterns for performance
SKILL_PATTERNS: Dict[str, Dict[str, re.Pattern]] = {
    category: {skill: _build_skill_pattern(skill) for skill in skills}
    for category, skills in SKILL_TAXONOMY.items()
}

def extract_skills(text: str) -> Dict[str, List[str]]:
    """
    Extract technical skills from raw or preprocessed text organized by category.
    
    Args:
        text: Input text string.
        
    Returns:
        Dictionary mapping category names to lists of detected skills.
    """
    if not text or not isinstance(text, str):
        return {cat: [] for cat in SKILL_TAXONOMY}

    detected_categorized: Dict[str, List[str]] = {}

    for category, patterns in SKILL_PATTERNS.items():
        found_in_cat = []
        for skill, pattern in patterns.items():
            if pattern.search(text):
                found_in_cat.append(skill)
        detected_categorized[category] = found_in_cat

    return detected_categorized

def flatten_skills(categorized_skills: Dict[str, List[str]]) -> List[str]:
    """
    Flatten a categorized skill dictionary into a unique list of skills.
    
    Args:
        categorized_skills: Output from extract_skills().
        
    Returns:
        Sorted unique list of all detected skills.
    """
    all_skills = set()
    for category_skills in categorized_skills.values():
        all_skills.update(category_skills)
    return sorted(list(all_skills))

def extract_flat_skills(text: str) -> List[str]:
    """Extract skills directly as a flat unique list."""
    cat = extract_skills(text)
    return flatten_skills(cat)
