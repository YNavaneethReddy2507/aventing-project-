/**
 * Job Service — Main Orchestrator
 *
 * Pipeline:
 *   Active Resume → Candidate Profile
 *     → fetchRealJobs()    (The Muse + Remotive APIs, real URLs)
 *     → scoreJob()         (TF-IDF + Skill + Experience + Location — 40/30/15/15)
 *     → filterEligible()   (strict experience gating)
 *     → applyUserFilters() (location text, work mode, job type, etc.)
 *     → deduplicateJobs()
 *     → rankJobs()         (desc by final score)
 *     → return ranked jobs with realistic scores (never auto-100%)
 *
 * Fallback:
 *   If all live API calls fail → return MOCK_JOBS with is_demo: true clearly labelled.
 *   Demo jobs are NEVER presented as live listings.
 */

import { MOCK_JOBS } from '../data/mockJobs';
import { MATCH_SCORE_WEIGHTS, QUALITY_LABELS, CANDIDATE_LEVELS } from '../config';
import { fetchRealJobs } from './jobApiService';
import { calculateTfidfCosineSimilarity } from '../utils/tfidfSimilarity';
import { evaluateLocationCompatibility } from '../utils/locationDetector';
import { inferCandidateRoles } from '../utils/roleInference';

// ─── Re-export helpers used by other modules ─────────────────────────────────
export { inferCandidateRoles };

// ─── Candidate Profile Builder ────────────────────────────────────────────────

/**
 * Builds a normalized CandidateProfile from the active resume's analysis data.
 * ALL fields derived strictly from the active resume — NEVER hardcoded defaults.
 *
 * @param {Object|null} resumeData — from useResume().resumeData
 * @returns {Object} candidateProfile
 */
export function buildCandidateProfile(resumeData) {
  if (!resumeData || !resumeData.hasResume) {
    return {
      resume_id: null,
      level: CANDIDATE_LEVELS.FRESHER,
      experience_years: 0,
      skills: [],
      top3Roles: [],
      possible_roles: [],
      detectedRole: null,
      location: null,
      detectedCity: null,
      hasResume: false,
    };
  }

  const skills = resumeData.skills || [];
  const candidateLevel = resumeData.candidateLevel || CANDIDATE_LEVELS.FRESHER;
  const top3Roles = (resumeData.top_roles && resumeData.top_roles.length > 0)
    ? resumeData.top_roles.slice(0, 3)
    : inferCandidateRoles(skills, candidateLevel);

  const expYears = {
    [CANDIDATE_LEVELS.STUDENT]: 0,
    [CANDIDATE_LEVELS.FRESHER]: 0,
    [CANDIDATE_LEVELS.JUNIOR]: 1,
    [CANDIDATE_LEVELS.MID]: 3,
    [CANDIDATE_LEVELS.SENIOR]: 6,
  }[candidateLevel] ?? 0;

  return {
    resume_id: resumeData.resume_id || null,
    level: candidateLevel,
    experience_years: expYears,
    skills,
    top3Roles,
    possible_roles: top3Roles,
    detectedRole: top3Roles[0] || null,
    location: resumeData.location || null,
    detectedCity: resumeData.detectedCity || null,
    hasResume: true,
  };
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

/**
 * Skill compatibility: what fraction of the job's required skills are present
 * in the candidate's skill set.
 *
 * @param {string[]} candidateSkills
 * @param {string[]} jobSkills
 * @returns {{ score: number, matched: string[], missing: string[] }}
 */
function scoreSkills(candidateSkills, jobSkills) {
  const normCandidate = candidateSkills.map((s) => s.toLowerCase().trim());

  if (!jobSkills || jobSkills.length === 0) {
    return { score: 40, matched: [], missing: [] };
  }

  const matched = [];
  const missing = [];

  jobSkills.forEach((skill) => {
    const norm = skill.toLowerCase().trim();
    const hit = normCandidate.some(
      (cs) => cs.includes(norm) || norm.includes(cs) || levenshteinClose(cs, norm)
    );
    if (hit) matched.push(skill); else missing.push(skill);
  });

  const score = Math.round((matched.length / jobSkills.length) * 100);
  return { score, matched, missing };
}

/** Returns true if two strings are close (edit distance ≤ 2 for short words) */
function levenshteinClose(a, b) {
  if (Math.abs(a.length - b.length) > 3) return false;
  if (a.length < 4 || b.length < 4) return false; // skip very short words
  let matches = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) if (a[i] === b[i]) matches++;
  return matches / len >= 0.8;
}

/**
 * Experience compatibility score (0–100) and eligibility flag.
 * Strict rule: Fresher/Student candidates are BLOCKED from Senior/Lead/Principal/Manager jobs.
 *
 * @param {string} candidateLevel
 * @param {Object} job
 * @returns {{ eligible: boolean, score: number, note: string }}
 */
function scoreExperience(candidateLevel, job) {
  const title = (job.title || '').toLowerCase();
  const exp = (job.experience || '').toLowerCase();
  const lvl = candidateLevel.toLowerCase();

  const isSeniorJob =
    title.includes('senior') || title.includes('lead') || title.includes('staff') ||
    title.includes('principal') || title.includes('manager') || title.includes('director') ||
    title.includes('head of') || exp.includes('5+') || exp.includes('7+') || exp.includes('10+');

  const isInternOrEntry =
    job.job_type === 'Internship' || exp === 'internship' ||
    exp.includes('0-1') || exp.includes('0-2') || exp.includes('entry') ||
    title.includes('intern') || title.includes('junior') || title.includes('trainee') ||
    title.includes('associate') || title.includes('graduate') || title.includes('fresher');

  // BLOCK: Fresher/Student → Senior job
  if ((lvl.includes('student') || lvl.includes('fresher')) && isSeniorJob) {
    return { eligible: false, score: 0, note: `Senior role requires 5+ years; candidate is ${candidateLevel}` };
  }
  // BLOCK: Junior → Lead/Principal
  if (lvl.includes('junior') && (title.includes('lead') || title.includes('principal') || exp.includes('5+'))) {
    return { eligible: false, score: 10, note: `Role requires senior level; candidate is ${candidateLevel}` };
  }

  if ((lvl.includes('fresher') || lvl.includes('student')) && isInternOrEntry) {
    return { eligible: true, score: 100, note: `Perfect level: entry-level role for ${candidateLevel}` };
  }
  if (lvl.includes('fresher') || lvl.includes('entry')) {
    return { eligible: true, score: 75, note: `Suitable for ${candidateLevel} with some stretch` };
  }
  if (lvl.includes('junior')) {
    return { eligible: true, score: isInternOrEntry ? 85 : 90, note: `Good fit for ${candidateLevel}` };
  }
  if (lvl.includes('mid')) {
    return { eligible: true, score: isSeniorJob ? 60 : 95, note: `Suitable for ${candidateLevel}` };
  }
  // Senior
  return { eligible: true, score: isSeniorJob ? 100 : 80, note: `Suitable for ${candidateLevel}` };
}

/**
 * Compute Role Relevance bonus: does the job title contain any of the top 3 roles' keywords?
 * Returns a bonus multiplier 1.0–1.08 applied to the final score.
 */
function roleRelevanceBonus(top3Roles, jobTitle) {
  const title = jobTitle.toLowerCase();
  // Split each role into keywords and check
  for (const role of top3Roles) {
    const keywords = role.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    const hits = keywords.filter((kw) => title.includes(kw));
    if (hits.length >= 2) return 1.08; // strong match
    if (hits.length === 1) return 1.04; // partial match
  }
  return 1.0;
}

/**
 * Full 40/30/15/15 weighted compatibility score for one job.
 * Scores are computed independently; the highest possible raw score is ~93-94%.
 * This prevents artificial 100% scores.
 *
 * @param {Object} job
 * @param {Object} candidateProfile — from buildCandidateProfile()
 * @returns {Object} metrics
 */
function scoreJob(job, candidateProfile) {
  const { skills = [], top3Roles = [], level = 'Fresher', detectedCity = null } = candidateProfile;

  const jobSkills = job.skills || job.tags || [];

  // 1. TF-IDF Cosine Similarity (40%)
  const tfidf = calculateTfidfCosineSimilarity(skills, top3Roles, job);

  // 2. Skill Match (30%)
  const { score: skillScore, matched, missing } = scoreSkills(skills, jobSkills);

  // 3. Experience Match (15%)
  const { eligible, score: expScore, note: expNote } = scoreExperience(level, job);

  // 4. Location Match (15%)
  const { score: locScore, locationNote } = evaluateLocationCompatibility(detectedCity, job);

  // Weighted formula: 40 + 30 + 15 + 15 = 100 weight units
  const { tfidfSimilarity: wT, skillMatch: wS, experienceMatch: wE, locationMatch: wL } = MATCH_SCORE_WEIGHTS;

  // Add role relevance bonus (tiny — keeps top-role jobs slightly ahead)
  const roleBonus = roleRelevanceBonus(top3Roles, job.title || '');

  const rawScore = (wT * tfidf + wS * skillScore + wE * expScore + wL * locScore) * roleBonus;

  // Cap at 96 — a 100% score should be practically impossible
  const finalScore = Math.min(Math.round(rawScore * 10) / 10, 96);

  // Quality label
  let qualityLabel = QUALITY_LABELS.LOW || { label: 'Low Match', colorClass: 'bg-slate-100 text-slate-500 border-slate-200' };
  if (finalScore >= 80) qualityLabel = QUALITY_LABELS.EXCELLENT || { label: 'Excellent Match', colorClass: 'bg-emerald-50 text-emerald-800 border-emerald-300' };
  else if (finalScore >= 65) qualityLabel = QUALITY_LABELS.STRONG || { label: 'Strong Match', colorClass: 'bg-brand-50 text-brand-700 border-brand-200' };
  else if (finalScore >= 50) qualityLabel = QUALITY_LABELS.GOOD || { label: 'Good Match', colorClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' };

  return {
    eligible,
    match_score: finalScore,
    skill_match: skillScore,
    tfidf_score: tfidf,
    experience_match: expScore,
    location_match: locScore,
    quality_label: qualityLabel,
    explanation: {
      matchedSkills: matched,
      missingSkills: missing,
      experienceNote: expNote,
      locationNote,
    },
    verified_url: job.url || null,
  };
}

// ─── Filters ──────────────────────────────────────────────────────────────────

function applyUserFilters(jobs, filters) {
  const {
    query = '',
    location = '',
    experience = 'Any',
    jobType = 'All',
    workMode = 'All',
    sources = [],
  } = filters;

  return jobs.filter((job) => {
    // Keyword / title filter
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const inTitle = job.title.toLowerCase().includes(q);
      const inCompany = job.company.toLowerCase().includes(q);
      const inSkills = (job.skills || job.tags || []).some((s) => s.toLowerCase().includes(q));
      if (!inTitle && !inCompany && !inSkills) return false;
    }

    // Location text filter
    if (location.trim()) {
      const loc = location.trim().toLowerCase();
      const jobLoc = `${job.location} ${job.city} ${job.work_mode}`.toLowerCase();
      if (!jobLoc.includes(loc)) return false;
    }

    // Experience filter
    if (experience && experience !== 'Any' && experience !== 'All') {
      const jobExp = (job.experience || '').toLowerCase();
      const filterExp = experience.toLowerCase();
      if (filterExp === 'internship' && !jobExp.includes('intern')) return false;
      if (filterExp === 'fresher' || filterExp === 'entry level') {
        if (!jobExp.includes('entry') && !jobExp.includes('0-') && !jobExp.includes('intern') && !jobExp.includes('fresher')) return false;
      }
    }

    // Job type filter
    if (jobType && jobType !== 'All') {
      if ((job.job_type || '').toLowerCase() !== jobType.toLowerCase()) return false;
    }

    // Work mode filter
    if (workMode && workMode !== 'All') {
      if ((job.work_mode || '').toLowerCase() !== workMode.toLowerCase()) return false;
    }

    // Source filter
    if (sources && sources.length > 0) {
      const jobSource = (job.source || '').toLowerCase();
      if (!sources.some((s) => s.toLowerCase() === jobSource)) return false;
    }

    return true;
  });
}

function deduplicateJobs(jobs) {
  const seen = new Set();
  return jobs.filter((j) => {
    // Deduplicate by URL first, then by title+company combo
    const key = j.url || `${j.title}|${j.company}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ─── Main Discovery Function ─────────────────────────────────────────────────

/**
 * Core job discovery pipeline.
 *
 * 1. Fetch LIVE jobs via The Muse + Remotive APIs (real individual listing URLs)
 * 2. Score each job against the candidate profile using 40/30/15/15 formula
 * 3. Filter ineligible jobs (experience gating)
 * 4. Apply user-selected filters
 * 5. Deduplicate
 * 6. Rank by final score (descending)
 * 7. Return top 50 results
 *
 * Fallback: if ALL API calls fail, return MOCK_JOBS (clearly labelled as DEMO DATA).
 *
 * @param {Object} candidateProfile — built from active resume ONLY, NEVER reused across resumes
 * @param {Object} filters — user-selected filter values
 * @returns {Promise<{ jobs, total, candidateProfile, source, isDemoData }>}
 */
export async function discoverJobsFromResume(candidateProfile, filters = {}) {
  if (!candidateProfile?.hasResume) {
    return { jobs: [], total: 0, candidateProfile, source: 'none', isDemoData: false };
  }

  // ── Fetch real jobs ──────────────────────────────────────────────────
  const { jobs: liveJobs, source } = await fetchRealJobs(candidateProfile);

  let jobPool = liveJobs;
  let isDemoData = false;

  if (jobPool.length === 0) {
    // APIs failed or returned nothing → fallback to demo data
    console.warn('[JobService] Live APIs returned no results. Falling back to demo data.');
    jobPool = MOCK_JOBS.map((j) => ({ ...j, is_demo: true, is_live: false }));
    isDemoData = true;
  }

  // ── Score every job ──────────────────────────────────────────────────
  const scored = jobPool.map((job) => {
    const metrics = scoreJob(job, candidateProfile);
    return {
      ...job,
      match_score: metrics.match_score,
      skill_match: metrics.skill_match,
      tfidf_score: metrics.tfidf_score,
      experience_match: metrics.experience_match,
      location_match: metrics.location_match,
      quality_label: metrics.quality_label,
      explanation: metrics.explanation,
      verified_url: metrics.verified_url,
      _eligible: metrics.eligible,
    };
  });

  // ── Filter ineligible (experience gating) ───────────────────────────
  const eligible = scored.filter((j) => j._eligible);

  // ── Apply user filters ───────────────────────────────────────────────
  const filtered = applyUserFilters(eligible, filters);

  // ── Deduplicate ──────────────────────────────────────────────────────
  const deduped = deduplicateJobs(filtered);

  // ── Rank by match score descending ──────────────────────────────────
  const ranked = deduped.sort((a, b) => b.match_score - a.match_score);

  // ── Return top 50 ────────────────────────────────────────────────────
  const topJobs = ranked.slice(0, 50);

  return {
    jobs: topJobs,
    total: topJobs.length,
    candidateProfile,
    source,
    isDemoData,
  };
}

/**
 * Entry point used by Jobs.jsx.
 * @param {Object} filters — must include resumeProfile (from active resume data)
 */
export async function searchJobs(filters = {}) {
  const { resumeProfile } = filters;
  const profile = buildCandidateProfile(resumeProfile || null);
  return discoverJobsFromResume(profile, filters);
}

export async function getJobById(jobId, candidateProfile = null) {
  const profile = candidateProfile || buildCandidateProfile(null);
  const result = await discoverJobsFromResume(profile);
  return result.jobs.find((j) => j.id === jobId) || null;
}

export async function getSavedJobsList(savedJobIds = [], candidateProfile = null) {
  if (!savedJobIds || savedJobIds.length === 0) return [];
  const profile = candidateProfile || buildCandidateProfile(null);
  const result = await discoverJobsFromResume(profile);
  return result.jobs.filter((j) => savedJobIds.includes(j.id));
}

/**
 * Evaluate compatibility for a single job (used by JobCard detail view).
 * Exported for testing.
 */
export function evaluateJobCompatibility(job, candidateProfile) {
  return scoreJob(job, candidateProfile);
}
