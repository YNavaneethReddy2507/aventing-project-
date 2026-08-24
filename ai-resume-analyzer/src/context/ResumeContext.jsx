import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCurrentUser } from '../utils/auth';
import { validatePdfFileDeep } from '../utils/pdfValidator';
import { detectCandidateLocation } from '../utils/locationDetector';
import { inferCandidateRoles } from '../utils/roleInference';
import { CANDIDATE_LEVELS } from '../config';
import {
  getUserResumes,
  getActiveResume,
  setActiveResume as vaultSetActive,
  addResume,
  deleteResume as vaultDeleteResume,
  updateResumeAnalysis,
  getResumeAnalysis,
  markResumeProcessing,
  touchResume
} from '../services/resumeVaultService';
import { getSavedJobIds, clearSavedJobsForResume } from '../services/savedJobsService';

const ResumeContext = createContext(null);

// ─── Resume Analysis ───────────────────────────────────────────────────────────

/**
 * Analyses a resume's extracted text and builds the analysis object.
 * In a production implementation, this would call a backend ML service.
 * Here we use heuristic skill extraction from the text.
 *
 * @param {string} text — raw extracted PDF text
 * @param {string} fileName
 * @returns {Object} analysis
 */
function analyzeResumeText(text = '', fileName = '') {
  const lower = text.toLowerCase();

  // ── Skill extraction ──
  const ALL_SKILLS = [
    // ML / AI
    'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Keras',
    'NLP', 'Natural Language Processing', 'Computer Vision', 'Transformers',
    'Scikit-learn', 'Sklearn',
    // Data
    'Python', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'SciPy',
    'Data Science', 'Data Analysis', 'Statistics',
    // Databases
    'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'SQLite',
    // Data Engineering
    'Apache Spark', 'Kafka', 'Airflow', 'ETL', 'BigQuery', 'Snowflake', 'dbt',
    // Java
    'Java', 'Spring Boot', 'Spring', 'Hibernate', 'Maven', 'Gradle', 'JPA', 'Microservices',
    // Python web
    'Django', 'FastAPI', 'Flask', 'REST API', 'Celery',
    // Frontend
    'React', 'React.js', 'Vue', 'Vue.js', 'Angular', 'JavaScript', 'TypeScript',
    'HTML', 'CSS', 'Tailwind', 'Redux', 'Next.js', 'Webpack',
    // Full Stack
    'Node.js', 'Express', 'MERN', 'MEAN',
    // DevOps / Cloud
    'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Terraform', 'Ansible',
    'Jenkins', 'CI/CD', 'Linux', 'Bash',
    // Mobile
    'Android', 'Kotlin', 'Swift', 'iOS', 'React Native', 'Flutter', 'Dart',
    // Generic
    'Git', 'GitHub', 'Agile', 'Scrum', 'REST', 'GraphQL', 'Jira',
  ];

  const detectedSkills = ALL_SKILLS.filter((skill) => {
    const norm = skill.toLowerCase();
    return lower.includes(norm);
  });

  // ── Experience level detection ──
  let candidateLevel = CANDIDATE_LEVELS.FRESHER;
  const yearMatches = lower.match(/(\d+)\s*\+?\s*years?\s*(of)?\s*(experience|exp)/gi) || [];
  const maxYears = yearMatches.reduce((max, m) => {
    const num = parseInt(m.match(/\d+/)?.[0] || '0', 10);
    return Math.max(max, num);
  }, 0);

  if (lower.includes('student') || lower.includes('b.tech') || lower.includes('b.e.') ||
    lower.includes('btech') || lower.includes('pursuing')) {
    candidateLevel = CANDIDATE_LEVELS.STUDENT;
  } else if (maxYears >= 5) {
    candidateLevel = CANDIDATE_LEVELS.SENIOR;
  } else if (maxYears >= 3) {
    candidateLevel = CANDIDATE_LEVELS.MID;
  } else if (maxYears >= 1) {
    candidateLevel = CANDIDATE_LEVELS.JUNIOR;
  } else {
    candidateLevel = CANDIDATE_LEVELS.FRESHER;
  }

  // ── Location detection ──
  const locationResult = detectCandidateLocation(text);
  const detectedLocation = locationResult.isDetected ? locationResult.fullLocation : null;
  const detectedCity = locationResult.isDetected ? locationResult.city : null;

  // ── Top 3 roles ──
  const top3Roles = inferCandidateRoles(detectedSkills, candidateLevel);

  // ── Candidate name extraction (simple heuristic) ──
  const nameMatch = text.match(/^([A-Z][a-z]+(?:\s[A-Z][a-z]+){1,3})/m);
  const candidateName = nameMatch ? nameMatch[1].trim() : null;

  // ── Skill gaps (basic — roles that were not covered) ──
  const skillGaps = [];
  if (!detectedSkills.some((s) => s.toLowerCase().includes('docker'))) skillGaps.push('Docker / Containerization');
  if (!detectedSkills.some((s) => s.toLowerCase().includes('aws') || s.toLowerCase().includes('azure') || s.toLowerCase().includes('gcp'))) skillGaps.push('Cloud Services (AWS/Azure/GCP)');

  return {
    skills: detectedSkills,
    candidateLevel,
    location: detectedLocation,
    detectedCity,
    top_roles: top3Roles,
    detectedRole: top3Roles[0] || null,
    overallScore: 72 + Math.min(detectedSkills.length * 2, 20), // heuristic score
    candidate_name: candidateName,
    skillGaps,
    hasResume: true,
  };
}

/**
 * Extracts text content from a PDF file using PDF.js (if available) or
 * falls back to a placeholder indicating text was not extractable.
 *
 * @param {File} file
 * @returns {Promise<string>}
 */
async function extractTextFromPdf(file) {
  try {
    // Use FileReader to get ArrayBuffer, then try pdf.js if available
    const arrayBuffer = await file.arrayBuffer();

    // Check if pdfjs is loaded (via CDN or local install)
    if (typeof window !== 'undefined' && window.pdfjsLib) {
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const maxPages = pdf.numPages;
      const textParts = [];

      for (let i = 1; i <= Math.min(maxPages, 10); i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map((item) => item.str).join(' ');
        textParts.push(pageText);
      }

      return textParts.join('\n');
    }

    // Fallback: attempt basic text read (works only if PDF has embedded text layer)
    const text = new TextDecoder().decode(arrayBuffer);
    // Extract printable ASCII text as rough fallback
    const extracted = text.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ').trim();
    return extracted.length > 100 ? extracted : '';
  } catch (err) {
    console.warn('PDF text extraction failed:', err.message);
    return '';
  }
}

// ─────────────────────────────────────────────────────────────────────────────

export function ResumeProvider({ children }) {
  const currentUser = getCurrentUser();
  const userId = currentUser?.id?.toString() || null;

  const [userResumes, setUserResumes] = useState([]);
  const [activeResume, setActiveResumeState] = useState(null);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [uploadStatus, setUploadStatus] = useState(null); // null | 'uploading' | 'analyzing' | 'done' | 'error'
  const [uploadError, setUploadError] = useState(null);
  const [searchMode, setSearchMode] = useState('resume');

  // ─── Load vault on mount / user change ────────────────────────────
  const reloadVault = useCallback(() => {
    if (!userId) {
      setUserResumes([]);
      setActiveResumeState(null);
      setSavedJobIds([]);
      return;
    }
    const resumes = getUserResumes(userId);
    setUserResumes(resumes);

    const active = resumes.find((r) => r.is_active) || resumes[0] || null;
    if (active) {
      const analysis = getResumeAnalysis(active.resume_id);
      setActiveResumeState({ ...active, analysis });
      touchResume(active.resume_id);
      setSavedJobIds(getSavedJobIds(active.resume_id));
    } else {
      setActiveResumeState(null);
      setSavedJobIds([]);
    }
  }, [userId]);

  useEffect(() => {
    reloadVault();
  }, [reloadVault]);

  // Listen for active_resume_changed events from vault service
  useEffect(() => {
    const handler = () => reloadVault();
    window.addEventListener('active_resume_changed', handler);
    window.addEventListener('saved_jobs_updated', handler);
    return () => {
      window.removeEventListener('active_resume_changed', handler);
      window.removeEventListener('saved_jobs_updated', handler);
    };
  }, [reloadVault]);

  // ─── Set Active Resume ─────────────────────────────────────────────
  const setActiveResumeId = useCallback((resumeId) => {
    if (!userId || !resumeId) return;
    vaultSetActive(userId, resumeId);
    // reloadVault will be triggered by the active_resume_changed event
  }, [userId]);

  // ─── Upload & Analyze PDF ──────────────────────────────────────────
  const uploadResume = useCallback(async (file) => {
    if (!userId) {
      setUploadError('You must be logged in to upload a resume.');
      return null;
    }

    setUploadStatus('uploading');
    setUploadError(null);

    try {
      // Deep PDF validation (checks magic header)
      const validation = await validatePdfFileDeep(file);
      if (!validation.valid) {
        setUploadError(validation.error);
        setUploadStatus('error');
        return null;
      }

      setUploadStatus('analyzing');

      // Extract text
      const rawText = await extractTextFromPdf(file);

      // Analyze resume text
      const analysis = analyzeResumeText(rawText, file.name);

      // Store in vault with analysis
      const newEntry = await addResume(userId, file, rawText, analysis);

      setUploadStatus('done');
      return newEntry;
    } catch (err) {
      console.error('Upload failed:', err);
      setUploadError('Failed to process resume. Please try again.');
      setUploadStatus('error');
      return null;
    }
  }, [userId]);

  // ─── Re-analyze Active Resume ──────────────────────────────────────
  const reanalyzeResume = useCallback(async (resumeId) => {
    if (!userId || !resumeId) return;

    markResumeProcessing(resumeId);
    setUploadStatus('analyzing');

    // Re-trigger the event to update UI state
    const resumes = getUserResumes(userId);
    setUserResumes(resumes);

    // Find the stored PDF data URI
    const resume = resumes.find((r) => r.resume_id === resumeId);
    if (!resume || !resume.storage_ref) {
      setUploadStatus('error');
      return;
    }

    try {
      // Re-extract and re-analyze from stored data URI
      const response = await fetch(resume.storage_ref);
      const blob = await response.blob();
      const file = new File([blob], resume.file_name, { type: 'application/pdf' });
      const rawText = await extractTextFromPdf(file);
      const analysis = analyzeResumeText(rawText, resume.file_name);

      updateResumeAnalysis(resumeId, analysis);
      setUploadStatus('done');
      reloadVault();
    } catch (err) {
      console.error('Re-analysis failed:', err);
      setUploadStatus('error');
    }
  }, [userId, reloadVault]);

  // ─── Delete Resume ─────────────────────────────────────────────────
  const deleteResume = useCallback((resumeId) => {
    if (!userId || !resumeId) return;
    clearSavedJobsForResume(resumeId);
    vaultDeleteResume(userId, resumeId);
    // reloadVault will fire from the event
  }, [userId]);

  // ─── Legacy compatibility: updateResumeData used by Dashboard ─────
  /**
   * @deprecated Use uploadResume() instead.
   * Kept for backward compatibility with any component still calling updateResumeData(file).
   */
  const updateResumeData = useCallback(async (file) => {
    if (file) {
      await uploadResume(file);
    }
  }, [uploadResume]);

  const removeResume = useCallback(() => {
    if (activeResume?.resume_id) {
      deleteResume(activeResume.resume_id);
    }
  }, [activeResume, deleteResume]);

  // ─── Computed resumeData for backward compat ───────────────────────
  // Components that previously consumed `resumeData` get it from the active resume's analysis.
  const resumeData = activeResume
    ? {
        resume_id: activeResume.resume_id,
        fileName: activeResume.file_name,
        fileSize: activeResume.file_size,
        uploadDate: activeResume.uploaded_at
          ? new Date(activeResume.uploaded_at).toLocaleDateString()
          : null,
        detectedRole: activeResume.analysis?.detectedRole || activeResume.top_roles?.[0] || null,
        candidateLevel: activeResume.analysis?.candidateLevel || activeResume.candidate_level || CANDIDATE_LEVELS.FRESHER,
        skills: activeResume.analysis?.skills || activeResume.extracted_skills || [],
        skillGaps: activeResume.analysis?.skillGaps || [],
        overallScore: activeResume.analysis?.overallScore || null,
        top_roles: activeResume.analysis?.top_roles || activeResume.top_roles || [],
        location: activeResume.analysis?.location || activeResume.detected_location || null,
        detectedCity: activeResume.analysis?.detectedCity || null,
        hasResume: true,
        status: activeResume.status,
        storage_ref: activeResume.storage_ref,
      }
    : {
        resume_id: null,
        fileName: null,
        fileSize: null,
        uploadDate: null,
        detectedRole: null,
        candidateLevel: null,
        skills: [],
        skillGaps: [],
        overallScore: null,
        top_roles: [],
        location: null,
        detectedCity: null,
        hasResume: false,
        status: null,
        storage_ref: null,
      };

  return (
    <ResumeContext.Provider
      value={{
        // Vault
        userResumes,
        activeResume,
        resumeData, // backward compat
        setActiveResumeId,
        uploadResume,
        reanalyzeResume,
        deleteResume,
        uploadStatus,
        uploadError,
        // Legacy compat
        updateResumeData,
        removeResume,
        // Saved Jobs
        savedJobIds,
        savedJobsCount: savedJobIds.length,
        // Search mode
        searchMode,
        setSearchMode,
        // Utility
        reloadVault,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
}

export function useResume() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error('useResume must be used within a ResumeProvider');
  }
  return context;
}
