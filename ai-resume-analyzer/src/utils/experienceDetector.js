import { CANDIDATE_LEVELS } from '../config';

/**
 * Detects approximate candidate seniority level from resume data.
 * Does NOT treat academic projects as years of professional experience.
 * 
 * @param {Object} resumeData 
 * @returns {string} One of CANDIDATE_LEVELS
 */
export function detectCandidateLevel(resumeData) {
  if (!resumeData || !resumeData.hasResume) {
    return CANDIDATE_LEVELS.FRESHER;
  }

  const role = (resumeData.detectedRole || '').toLowerCase();
  const text = (resumeData.rawText || '').toLowerCase();

  // If candidate explicit role or text specifies senior or lead
  if (role.includes('senior') || role.includes('lead') || text.includes('5+ years experience')) {
    return CANDIDATE_LEVELS.SENIOR;
  }

  if (role.includes('mid') || text.includes('3+ years experience')) {
    return CANDIDATE_LEVELS.MID;
  }

  if (role.includes('junior') || text.includes('1-2 years experience')) {
    return CANDIDATE_LEVELS.JUNIOR;
  }

  // Default for student / internship / fresher resumes
  return CANDIDATE_LEVELS.FRESHER;
}

/**
 * Evaluates whether a job is eligible for candidate's detected seniority level.
 * Implements strict fresher-first filtering.
 * 
 * @param {string} candidateLevel 
 * @param {Object} job 
 * @returns {{ eligible: boolean, experienceScore: number }}
 */
export function evaluateJobEligibility(candidateLevel, job) {
  const jobTitle = (job.title || '').toLowerCase();
  const jobExp = (job.experience || '').toLowerCase();

  const isSeniorJob = 
    jobTitle.includes('senior') ||
    jobTitle.includes('lead') ||
    jobTitle.includes('staff') ||
    jobTitle.includes('principal') ||
    jobTitle.includes('manager') ||
    jobTitle.includes('director') ||
    jobExp.includes('5+') ||
    jobExp.includes('7+') ||
    jobExp.includes('8+') ||
    jobExp.includes('10+');

  const isFresherOrInternJob =
    jobTitle.includes('intern') ||
    jobTitle.includes('fresher') ||
    jobTitle.includes('trainee') ||
    jobTitle.includes('graduate') ||
    jobTitle.includes('junior') ||
    jobTitle.includes('associate') ||
    jobExp === 'internship' ||
    jobExp === 'entry level' ||
    jobExp === '0-1 years';

  // Strict Rule for Student / Fresher candidate: REJECT Senior jobs
  if (
    candidateLevel === CANDIDATE_LEVELS.STUDENT ||
    candidateLevel === CANDIDATE_LEVELS.FRESHER
  ) {
    if (isSeniorJob) {
      return { eligible: false, experienceScore: 0 };
    }
    // High score for intern / fresher / entry-level jobs
    if (isFresherOrInternJob) {
      return { eligible: true, experienceScore: 100 };
    }
    // Allow 1-3 years jobs with moderate score
    return { eligible: true, experienceScore: 75 };
  }

  // Junior candidate (1-3 yrs): Reject 5+ yrs Senior/Lead jobs
  if (candidateLevel === CANDIDATE_LEVELS.JUNIOR) {
    if (jobTitle.includes('lead') || jobTitle.includes('principal') || jobExp.includes('5+')) {
      return { eligible: false, experienceScore: 20 };
    }
    return { eligible: true, experienceScore: 85 };
  }

  // Senior candidate: High score for Senior jobs, eligible for all
  return { eligible: true, experienceScore: 90 };
}
