import re
import string
from typing import List, Set
import nltk

# Attempt NLTK stopwords download quietly
try:
    from nltk.corpus import stopwords
    nltk.download('stopwords', quiet=True)
    ENGLISH_STOPWORDS: Set[str] = set(stopwords.words('english'))
except Exception:
    # Standard English Stopwords fallback
    ENGLISH_STOPWORDS: Set[str] = {
        'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are',
        'aren\'t', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both',
        'but', 'by', 'can', 'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t',
        'doing', 'don\'t', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t',
        'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here',
        'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll',
        'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s',
        'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once',
        'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shan\'t',
        'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that',
        'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s', 'these',
        'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too',
        'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve',
        'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while',
        'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d',
        'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves'
    }

# Mapping of special technical terms to safe normalized representations
TECH_TERM_PROTECTION = {
    r'\bc\+\+\b': 'cpptoken',
    r'\bc\#\b': 'csharptoken',
    r'\b\.net\b': 'dotnettoken',
    r'\bnode\.js\b': 'nodejstoken',
    r'\bvue\.js\b': 'vuejstoken',
    r'\breact\.js\b': 'reactjstoken',
    r'\bci/cd\b': 'cicdtoken',
    r'\brest api\b': 'restapitoken',
    r'\brestful\b': 'restful',
    r'\bscikit-learn\b': 'scikitlearntoken',
    r'\btcp/ip\b': 'tcpiptoken',
    r'\br\&d\b': 'rdtoken'
}

REVERSE_TECH_TERM_MAP = {
    'cpptoken': 'c++',
    'csharptoken': 'c#',
    'dotnettoken': '.net',
    'nodejstoken': 'node.js',
    'vuejstoken': 'vue.js',
    'reactjstoken': 'react.js',
    'cicdtoken': 'ci/cd',
    'restapitoken': 'rest api',
    'scikitlearntoken': 'scikit-learn',
    'tcpiptoken': 'tcp/ip',
    'rdtoken': 'r&d'
}

def clean_text(text: str, remove_stop_words: bool = True) -> str:
    """
    Clean and preprocess raw text while preserving important technical terms.
    
    Args:
        text: Input string.
        remove_stop_words: Whether to remove common English stopwords.
        
    Returns:
        Cleaned, normalized text.
    """
    if not text or not isinstance(text, str):
        return ""

    # 1. Lowercase text
    text_clean = text.lower()

    # 2. Protect technical terms with placeholders
    for pattern, placeholder in TECH_TERM_PROTECTION.items():
        text_clean = re.sub(pattern, placeholder, text_clean)

    # 3. Replace non-alphanumeric characters (except spaces and protected tokens) with spaces
    # Keep letters, numbers, and underscore
    text_clean = re.sub(r'[^a-z0-9\s_]', ' ', text_clean)

    # 4. Normalize whitespace
    words = text_clean.split()

    # 5. Remove stopwords if requested (ensuring tech placeholders are preserved)
    if remove_stop_words:
        words = [w for w in words if w not in ENGLISH_STOPWORDS or w in REVERSE_TECH_TERM_MAP]

    # 6. Restore technical terms to canonical format
    restored_words = [REVERSE_TECH_TERM_MAP.get(w, w) for w in words]

    return " ".join(restored_words)
