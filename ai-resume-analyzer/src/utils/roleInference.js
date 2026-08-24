import { CANDIDATE_LEVELS } from '../config';

/**
 * Role cluster definitions: maps skill keywords to career role clusters.
 * Each cluster defines a primary_role and up to 2 alternate_roles.
 * These are REAL career role titles (not "Intern" titled roles, since
 * a fresher can still apply for "ML Engineer" positions — they just
 * filter to entry-level ones via the eligibility system).
 */
const ROLE_CLUSTERS = [
  {
    id: 'ml_ai',
    keywords: ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'neural network', 'nlp', 'computer vision', 'transformers', 'llm'],
    roles: ['Machine Learning Engineer', 'AI Engineer', 'ML Research Engineer'],
    weight: 3
  },
  {
    id: 'data_science',
    keywords: ['data science', 'statistics', 'scikit-learn', 'sklearn', 'pandas', 'numpy', 'matplotlib', 'seaborn', 'scipy', 'regression', 'classification'],
    roles: ['Data Scientist', 'Data Analyst', 'Business Intelligence Analyst'],
    weight: 2
  },
  {
    id: 'data_engineering',
    keywords: ['spark', 'hadoop', 'kafka', 'airflow', 'etl', 'data pipeline', 'data warehouse', 'bigquery', 'redshift', 'snowflake', 'dbt'],
    roles: ['Data Engineer', 'Data Pipeline Engineer', 'Analytics Engineer'],
    weight: 2
  },
  {
    id: 'python_backend',
    keywords: ['python', 'django', 'fastapi', 'flask', 'rest api', 'postgresql', 'celery'],
    roles: ['Python Developer', 'Backend Developer', 'Software Engineer'],
    weight: 1
  },
  {
    id: 'java_backend',
    keywords: ['java', 'spring boot', 'spring', 'hibernate', 'maven', 'gradle', 'jpa', 'microservices'],
    roles: ['Java Backend Developer', 'Backend Engineer', 'Software Engineer'],
    weight: 2
  },
  {
    id: 'frontend',
    keywords: ['react', 'vue', 'angular', 'javascript', 'typescript', 'html', 'css', 'tailwind', 'redux', 'next.js', 'webpack'],
    roles: ['Frontend Developer', 'React Developer', 'UI Engineer'],
    weight: 2
  },
  {
    id: 'fullstack',
    keywords: ['full stack', 'node.js', 'express', 'mongodb', 'mern', 'mean'],
    roles: ['Full Stack Developer', 'Full Stack Engineer', 'Software Engineer'],
    weight: 2
  },
  {
    id: 'devops_cloud',
    keywords: ['docker', 'kubernetes', 'aws', 'azure', 'gcp', 'terraform', 'ansible', 'jenkins', 'ci/cd', 'devops', 'linux', 'bash'],
    roles: ['DevOps Engineer', 'Cloud Engineer', 'Site Reliability Engineer'],
    weight: 2
  },
  {
    id: 'mobile',
    keywords: ['android', 'kotlin', 'swift', 'ios', 'react native', 'flutter', 'dart'],
    roles: ['Mobile Developer', 'Android Developer', 'iOS Developer'],
    weight: 2
  },
  {
    id: 'cybersecurity',
    keywords: ['cybersecurity', 'penetration testing', 'ethical hacking', 'network security', 'siem', 'firewalls'],
    roles: ['Cybersecurity Engineer', 'Security Analyst', 'Penetration Tester'],
    weight: 2
  },
];

/**
 * Scores each role cluster against the candidate's skill set.
 * Returns clusters sorted by score descending.
 *
 * @param {string[]} skills
 * @returns {Array<{ cluster: Object, score: number }>}
 */
function scoreClusters(skills) {
  const normSkills = (skills || []).map((s) => s.toLowerCase().trim());

  return ROLE_CLUSTERS
    .map((cluster) => {
      const hits = cluster.keywords.filter((kw) =>
        normSkills.some((s) => s.includes(kw) || kw.includes(s))
      );
      const score = hits.length * cluster.weight;
      return { cluster, score, hits };
    })
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Infer the Top 3 candidate career roles based on extracted resume skills.
 * Returns REAL job titles (not "intern" prefixed) — the experience eligibility
 * layer will filter to entry-level listings for fresher candidates.
 *
 * @param {string[]} skills
 * @param {string} candidateLevel
 * @returns {string[]} Array of exactly up to 3 role title strings
 */
export function inferCandidateRoles(skills = [], candidateLevel = CANDIDATE_LEVELS.FRESHER) {
  const rankedClusters = scoreClusters(skills);

  const selectedRoles = [];
  const usedClusterIds = new Set();

  for (const { cluster } of rankedClusters) {
    if (selectedRoles.length >= 3) break;
    if (usedClusterIds.has(cluster.id)) continue;
    usedClusterIds.add(cluster.id);
    selectedRoles.push(cluster.roles[0]);
  }

  // If we have fewer than 3, pull 2nd roles from top clusters
  if (selectedRoles.length < 3 && rankedClusters.length > 0) {
    for (const { cluster } of rankedClusters) {
      if (selectedRoles.length >= 3) break;
      const secondRole = cluster.roles[1];
      if (secondRole && !selectedRoles.includes(secondRole)) {
        selectedRoles.push(secondRole);
      }
    }
  }

  // If still fewer than 3, pull 3rd roles
  if (selectedRoles.length < 3 && rankedClusters.length > 0) {
    for (const { cluster } of rankedClusters) {
      if (selectedRoles.length >= 3) break;
      const thirdRole = cluster.roles[2];
      if (thirdRole && !selectedRoles.includes(thirdRole)) {
        selectedRoles.push(thirdRole);
      }
    }
  }

  // Final fallback
  if (selectedRoles.length === 0) {
    selectedRoles.push('Software Engineer', 'Junior Developer', 'Technical Associate');
  }

  return selectedRoles.slice(0, 3);
}

/**
 * Builds the full Candidate Profile object that drives job discovery.
 * ALL fields are derived exclusively from the provided resumeData.
 * Never uses hardcoded defaults that could bleed across resume contexts.
 *
 * @param {Object|null} resumeData — the ACTIVE RESUME's analysis data
 * @returns {Object} candidateProfile
 */
export function buildCandidateProfile(resumeData) {
  if (!resumeData || !resumeData.hasResume) {
    return {
      resume_id: null,
      level: CANDIDATE_LEVELS.FRESHER,
      experience_years: 0,
      internship_experience: false,
      skills: [],
      possible_roles: [],
      top3Roles: [],
      detectedRole: null,
      location: null,
      hasResume: false
    };
  }

  const skills = resumeData.skills || [];
  const candidateLevel = resumeData.candidateLevel || CANDIDATE_LEVELS.FRESHER;
  const top3Roles = inferCandidateRoles(skills, candidateLevel);

  return {
    resume_id: resumeData.resume_id || null,
    level: candidateLevel,
    experience_years:
      candidateLevel === CANDIDATE_LEVELS.SENIOR
        ? 6
        : candidateLevel === CANDIDATE_LEVELS.MID
        ? 3
        : candidateLevel === CANDIDATE_LEVELS.JUNIOR
        ? 1
        : 0,
    internship_experience: true,
    skills,
    possible_roles: top3Roles,
    top3Roles,
    detectedRole: resumeData.detectedRole || top3Roles[0] || null,
    location: resumeData.location || resumeData.detected_location || null,
    hasResume: true
  };
}
