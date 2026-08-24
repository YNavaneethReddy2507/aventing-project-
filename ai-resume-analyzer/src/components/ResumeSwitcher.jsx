import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, FileText, Plus, CheckCircle2 } from 'lucide-react';
import { useResume } from '../context/ResumeContext';

/**
 * Compact Resume Switcher dropdown — shows the active resume name and allows
 * switching to any stored resume or jumping to upload a new one.
 */
export default function ResumeSwitcher() {
  const navigate = useNavigate();
  const { userResumes, activeResume, setActiveResumeId } = useResume();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const activeFileName = activeResume?.file_name || 'No Resume Selected';
  const shortName = activeFileName.length > 22
    ? activeFileName.slice(0, 19) + '...'
    : activeFileName;

  const handleSwitch = (resumeId) => {
    setOpen(false);
    setActiveResumeId(resumeId);
  };

  const handleUploadNew = () => {
    setOpen(false);
    navigate('/resumes');
  };

  return (
    <div ref={ref} className="relative" id="resume-switcher">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-brand-500 max-w-[200px]"
        title="Switch active resume"
        aria-label="Switch active resume"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <FileText className="w-3.5 h-3.5 text-brand-600 shrink-0" />
        <span className="truncate">{shortName}</span>
        <ChevronDown className={`w-3 h-3 text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute top-full mt-2 right-0 z-50 min-w-[240px] bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-900/10 overflow-hidden animate-fade-in"
          role="listbox"
        >
          {/* Header */}
          <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              My Resumes
            </span>
          </div>

          {/* Resume List */}
          <div className="max-h-60 overflow-y-auto">
            {userResumes.length === 0 ? (
              <div className="px-4 py-4 text-xs text-slate-500 text-center">No resumes uploaded yet.</div>
            ) : (
              userResumes.map((resume) => {
                const isActive = resume.is_active;
                const name = resume.file_name || 'Resume';
                const shortFileName = name.length > 28 ? name.slice(0, 25) + '...' : name;
                return (
                  <button
                    key={resume.resume_id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => handleSwitch(resume.resume_id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left text-xs transition-colors hover:bg-slate-50 border-b border-slate-50 last:border-b-0 ${
                      isActive ? 'bg-brand-50' : ''
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      <FileText className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`block font-semibold truncate ${isActive ? 'text-brand-700' : 'text-slate-700'}`}>
                        {shortFileName}
                      </span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">
                        {resume.status === 'analyzed' ? '✓ Analyzed' : '⏳ Processing'}
                        {resume.detected_location ? ` · ${resume.detected_location}` : ''}
                      </span>
                    </div>
                    {isActive && (
                      <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Upload New */}
          <div className="border-t border-slate-100 p-2">
            <button
              type="button"
              onClick={handleUploadNew}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-brand-700 hover:bg-brand-50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload New Resume</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
