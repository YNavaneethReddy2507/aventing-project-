/**
 * Central Configuration for Job Compatibility Scoring Weights (40/30/15/15),
 * Domain Safety Rules, Candidate Levels, and Quality Labels.
 */

export const MATCH_SCORE_WEIGHTS = {
  tfidfSimilarity: 0.40,
  skillMatch:      0.30,
  experienceMatch: 0.15,
  locationMatch:   0.15,
};

/**
 * Approved domains for live job listing URLs.
 * The Muse and Remotive are the primary live sources (CORS-friendly, no auth).
 * LinkedIn/Naukri/Indeed/Glassdoor require backend proxy for individual listings.
 */
export const APPROVED_JOB_DOMAINS = [
  'www.themuse.com',
  'themuse.com',
  'remotive.com',
  'linkedin.com',
  'in.indeed.com',
  'indeed.com',
  'glassdoor.com',
  'glassdoor.co.in',
  'naukri.com',
  'wellfound.com',
  'internshala.com',
];

export const CANDIDATE_LEVELS = {
  STUDENT: 'Student',
  FRESHER: 'Fresher',
  JUNIOR:  'Junior (1-3 yrs)',
  MID:     'Mid Level (3-5 yrs)',
  SENIOR:  'Senior (5+ yrs)',
};

/**
 * Quality label thresholds.
 * Calibrated for realistic scores: typical good match = 65-80%.
 * A 90%+ score is genuinely exceptional (very rare).
 */
export const QUALITY_LABELS = {
  EXCELLENT: { label: 'Excellent Match', minScore: 78, colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  STRONG:    { label: 'Strong Match',    minScore: 65, colorClass: 'bg-brand-100 text-brand-800 border-brand-300'       },
  GOOD:      { label: 'Good Match',      minScore: 50, colorClass: 'bg-amber-100 text-amber-800 border-amber-300'       },
  LOW:       { label: 'Low Match',       minScore: 0,  colorClass: 'bg-slate-100 text-slate-700 border-slate-300'       },
};
