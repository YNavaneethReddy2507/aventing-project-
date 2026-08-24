/**
 * Resume Vault Service
 * Persistent storage manager for multi-resume management per user.
 * Stores PDF as base64 data URI, metadata, and per-resume analysis.
 *
 * Storage keys:
 *   resume_vault_db        → array of resume metadata objects
 *   resume_analyses_db     → map of resume_id → analysis object
 *
 * Architecture note: localStorage is used for this local/demo implementation.
 * The service interface is designed so the storage layer can be swapped to
 * a backend API / object storage (S3, GCS) without rewriting the frontend.
 */

const VAULT_KEY = 'resume_vault_db';
const ANALYSES_KEY = 'resume_analyses_db';

// ─────────────────────────────────────────────
// Internal Helpers
// ─────────────────────────────────────────────

function loadVault() {
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveVault(vault) {
  localStorage.setItem(VAULT_KEY, JSON.stringify(vault));
}

function loadAnalyses() {
  try {
    const raw = localStorage.getItem(ANALYSES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAnalyses(analyses) {
  localStorage.setItem(ANALYSES_KEY, JSON.stringify(analyses));
}

function generateResumeId() {
  return `resume_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// ─────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────

/**
 * Returns all resumes for a given user.
 * @param {string} userId
 * @returns {Array<Object>}
 */
export function getUserResumes(userId) {
  const vault = loadVault();
  return vault.filter((r) => r.user_id === userId);
}

/**
 * Returns the currently active resume for a user, or null if none.
 * @param {string} userId
 * @returns {Object|null}
 */
export function getActiveResume(userId) {
  const vault = loadVault();
  return vault.find((r) => r.user_id === userId && r.is_active) || null;
}

/**
 * Sets a resume as active for a user (deactivates all others).
 * @param {string} userId
 * @param {string} resumeId
 * @returns {boolean} success
 */
export function setActiveResume(userId, resumeId) {
  const vault = loadVault();
  let found = false;

  const updated = vault.map((r) => {
    if (r.user_id === userId) {
      const isTarget = r.resume_id === resumeId;
      if (isTarget) found = true;
      return { ...r, is_active: isTarget };
    }
    return r;
  });

  if (!found) return false;
  saveVault(updated);
  window.dispatchEvent(new CustomEvent('active_resume_changed', { detail: { userId, resumeId } }));
  return true;
}

/**
 * Adds a new resume to the vault. Stores PDF as base64 data URI.
 * @param {string} userId
 * @param {File} file — validated PDF File object
 * @param {string} pdfText — extracted plain text (may be empty initially)
 * @param {Object} analysis — analysis result object (may be null initially)
 * @returns {Promise<Object>} newly created resume entry
 */
export async function addResume(userId, file, pdfText = '', analysis = null) {
  const resumeId = generateResumeId();
  const now = new Date().toISOString();

  // Convert file to base64 data URI for persistence
  const dataUri = await fileToDataUri(file);

  const resumeEntry = {
    resume_id: resumeId,
    user_id: userId,
    file_name: file.name,
    file_size: file.size,
    file_type: file.type,
    storage_ref: dataUri, // In production this would be an object storage URL
    uploaded_at: now,
    last_used_at: now,
    status: analysis ? 'analyzed' : 'processing',
    is_active: false,
    candidate_name: analysis?.candidate_name || null,
    detected_location: analysis?.location || null,
    candidate_level: analysis?.candidateLevel || null,
    extracted_skills: analysis?.skills || [],
    top_roles: analysis?.top_roles || [],
  };

  // Deactivate all previous resumes and set new one as active
  const vault = loadVault();
  const deactivated = vault.map((r) =>
    r.user_id === userId ? { ...r, is_active: false } : r
  );
  deactivated.push({ ...resumeEntry, is_active: true });
  saveVault(deactivated);

  // Store analysis separately
  if (analysis) {
    const analyses = loadAnalyses();
    analyses[resumeId] = { ...analysis, resume_id: resumeId, analyzed_at: now };
    saveAnalyses(analyses);
  }

  window.dispatchEvent(new CustomEvent('active_resume_changed', { detail: { userId, resumeId } }));
  return { ...resumeEntry, is_active: true };
}

/**
 * Updates the analysis for a specific resume_id.
 * @param {string} resumeId
 * @param {Object} analysis
 */
export function updateResumeAnalysis(resumeId, analysis) {
  const analyses = loadAnalyses();
  analyses[resumeId] = { ...analysis, resume_id: resumeId, analyzed_at: new Date().toISOString() };
  saveAnalyses(analyses);

  const vault = loadVault();
  const updated = vault.map((r) => {
    if (r.resume_id === resumeId) {
      return {
        ...r,
        status: 'analyzed',
        candidate_name: analysis.candidate_name || r.candidate_name,
        detected_location: analysis.location || r.detected_location,
        candidate_level: analysis.candidateLevel || r.candidate_level,
        extracted_skills: analysis.skills || r.extracted_skills,
        top_roles: analysis.top_roles || r.top_roles,
      };
    }
    return r;
  });
  saveVault(updated);
}

/**
 * Returns the stored analysis for a specific resume_id, or null.
 * @param {string} resumeId
 * @returns {Object|null}
 */
export function getResumeAnalysis(resumeId) {
  const analyses = loadAnalyses();
  return analyses[resumeId] || null;
}

/**
 * Updates last_used_at timestamp for a resume.
 * @param {string} resumeId
 */
export function touchResume(resumeId) {
  const vault = loadVault();
  const updated = vault.map((r) =>
    r.resume_id === resumeId ? { ...r, last_used_at: new Date().toISOString() } : r
  );
  saveVault(updated);
}

/**
 * Deletes a resume by ID, removing metadata, PDF, and analysis.
 * If the deleted resume was active, activates the next available resume (if any).
 * @param {string} userId
 * @param {string} resumeId
 * @returns {{ nextActiveId: string|null }}
 */
export function deleteResume(userId, resumeId) {
  const vault = loadVault();
  const wasActive = vault.find((r) => r.resume_id === resumeId)?.is_active || false;

  const filtered = vault.filter((r) => r.resume_id !== resumeId);

  let nextActiveId = null;
  if (wasActive) {
    const userResumes = filtered.filter((r) => r.user_id === userId);
    if (userResumes.length > 0) {
      // Sort by last_used_at desc and pick most recently used
      userResumes.sort((a, b) => new Date(b.last_used_at) - new Date(a.last_used_at));
      nextActiveId = userResumes[0].resume_id;
      const withNewActive = filtered.map((r) =>
        r.resume_id === nextActiveId ? { ...r, is_active: true } : r
      );
      saveVault(withNewActive);
    } else {
      saveVault(filtered);
    }
  } else {
    saveVault(filtered);
  }

  // Remove analysis
  const analyses = loadAnalyses();
  delete analyses[resumeId];
  saveAnalyses(analyses);

  window.dispatchEvent(new CustomEvent('active_resume_changed', { detail: { userId, resumeId: nextActiveId } }));
  return { nextActiveId };
}

/**
 * Marks a resume as "processing" (used when re-analyzing).
 * @param {string} resumeId
 */
export function markResumeProcessing(resumeId) {
  const vault = loadVault();
  const updated = vault.map((r) =>
    r.resume_id === resumeId ? { ...r, status: 'processing' } : r
  );
  saveVault(updated);
}

// ─────────────────────────────────────────────
// Utility
// ─────────────────────────────────────────────

/**
 * Reads a File object and returns a base64 data URI string.
 * @param {File} file
 * @returns {Promise<string>}
 */
export function fileToDataUri(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Converts a base64 data URI back to an object URL for display in PDF viewers.
 * @param {string} dataUri
 * @returns {string} object URL
 */
export function dataUriToObjectUrl(dataUri) {
  if (!dataUri || !dataUri.startsWith('data:')) return null;
  try {
    const arr = dataUri.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    const blob = new Blob([u8arr], { type: mime });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

/**
 * Formats file size in bytes to human-readable string.
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
