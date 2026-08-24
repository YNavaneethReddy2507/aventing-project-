/**
 * Saved Jobs Service (Resume-Scoped)
 * Saves job entries keyed by (user_id + resume_id + job_id).
 * A saved job retains: job_id, source, url, title, company, location,
 * compatibility_score, and the resume_id that generated the recommendation.
 */

const SAVED_JOBS_KEY = 'resume_ai_saved_jobs_v2';

/**
 * Load all saved job entries from storage.
 * @returns {Object[]}
 */
function loadAllSavedJobs() {
  try {
    const raw = localStorage.getItem(SAVED_JOBS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistSavedJobs(entries) {
  localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(entries));
  window.dispatchEvent(new Event('saved_jobs_updated'));
}

// ─────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────

/**
 * Get all saved job IDs for the active resume (for badge counts, etc.).
 * @param {string} [resumeId]
 * @returns {string[]}
 */
export function getSavedJobIds(resumeId = null) {
  const all = loadAllSavedJobs();
  if (!resumeId) return all.map((e) => e.job_id);
  return all.filter((e) => e.resume_id === resumeId).map((e) => e.job_id);
}

/**
 * Get all saved job entries for a specific resume.
 * @param {string} resumeId
 * @returns {Object[]}
 */
export function getSavedJobsForResume(resumeId) {
  const all = loadAllSavedJobs();
  return all.filter((e) => e.resume_id === resumeId);
}

/**
 * Get all saved job entries regardless of resume (for "All Saved Jobs" view).
 * @returns {Object[]}
 */
export function getAllSavedJobs() {
  return loadAllSavedJobs();
}

/**
 * Check if a job is saved for a specific resume.
 * @param {string} jobId
 * @param {string} [resumeId]
 * @returns {boolean}
 */
export function isJobSaved(jobId, resumeId = null) {
  const all = loadAllSavedJobs();
  if (resumeId) {
    return all.some((e) => e.job_id === jobId && e.resume_id === resumeId);
  }
  return all.some((e) => e.job_id === jobId);
}

/**
 * Toggle save state for a job, scoped to a resume.
 * @param {string} jobId
 * @param {string} resumeId
 * @param {Object} [jobData] — additional job metadata to persist
 * @returns {boolean} new saved state
 */
export function toggleSaveJob(jobId, resumeId = null, jobData = {}) {
  const all = loadAllSavedJobs();
  const idx = all.findIndex((e) => e.job_id === jobId && e.resume_id === resumeId);

  if (idx >= 0) {
    all.splice(idx, 1);
    persistSavedJobs(all);
    return false;
  } else {
    all.push({
      job_id: jobId,
      resume_id: resumeId,
      saved_at: new Date().toISOString(),
      title: jobData.title || '',
      company: jobData.company || '',
      location: jobData.location || '',
      source: jobData.source || '',
      url: jobData.url || null,
      compatibility_score: jobData.match_score || null,
    });
    persistSavedJobs(all);
    return true;
  }
}

/**
 * Remove all saved jobs for a specific resume (called on resume deletion).
 * @param {string} resumeId
 */
export function clearSavedJobsForResume(resumeId) {
  const all = loadAllSavedJobs();
  persistSavedJobs(all.filter((e) => e.resume_id !== resumeId));
}

/**
 * Clear all saved jobs for all resumes.
 */
export function clearAllSavedJobs() {
  persistSavedJobs([]);
}
