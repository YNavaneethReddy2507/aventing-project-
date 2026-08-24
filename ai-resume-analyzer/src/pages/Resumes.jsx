import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ConfirmModal from '../components/ConfirmModal';
import PdfViewer from '../components/PdfViewer';
import {
  FolderOpen,
  Upload,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Loader2,
  Trash2,
  RefreshCw,
  Eye,
  Play,
  Search,
  SortDesc,
  MapPin,
  User,
  Briefcase,
  Plus,
  Sparkles
} from 'lucide-react';
import { useResume } from '../context/ResumeContext';
import { validatePdfFileDeep } from '../utils/pdfValidator';
import { dataUriToObjectUrl, formatFileSize } from '../services/resumeVaultService';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'recent', label: 'Recently Used' }
];

function StatusBadge({ status }) {
  const configs = {
    analyzed: { icon: CheckCircle2, label: 'Analyzed', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    processing: { icon: Loader2, label: 'Analyzing…', cls: 'bg-amber-50 text-amber-700 border-amber-200', spin: true },
    uploading: { icon: Loader2, label: 'Uploading…', cls: 'bg-blue-50 text-blue-700 border-blue-200', spin: true },
    failed: { icon: AlertTriangle, label: 'Failed', cls: 'bg-red-50 text-red-700 border-red-200' }
  };
  const cfg = configs[status] || configs.processing;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${cfg.cls}`}>
      <Icon className={`w-3 h-3 ${cfg.spin ? 'animate-spin' : ''}`} />
      {cfg.label}
    </span>
  );
}

function ResumeCard({ resume, isActive, onUse, onView, onDelete, onReanalyze }) {
  const uploadedDate = resume.uploaded_at
    ? new Date(resume.uploaded_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

  const skills = resume.extracted_skills || [];
  const topRoles = resume.top_roles || [];
  const location = resume.detected_location;

  return (
    <div
      className={`relative bg-white rounded-3xl p-6 border-2 shadow-card transition-all hover:shadow-lg ${
        isActive
          ? 'border-brand-400 shadow-brand-500/10 ring-1 ring-brand-300'
          : 'border-slate-200/80 hover:border-slate-300'
      }`}
    >
      {/* Active Badge */}
      {isActive && (
        <div className="absolute -top-3 left-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-600 text-white text-[11px] font-bold shadow-md">
            <CheckCircle2 className="w-3 h-3" />
            Active Resume
          </span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        {/* Left: File Info */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
            isActive ? 'bg-brand-50 text-brand-600 border border-brand-200' : 'bg-slate-100 text-slate-500'
          }`}>
            <FileText className="w-6 h-6" />
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div>
              <h3 className="font-bold text-slate-800 text-sm truncate" title={resume.file_name}>
                {resume.file_name}
              </h3>
              <div className="flex flex-wrap items-center gap-3 mt-1">
                <span className="text-xs text-slate-400">
                  Uploaded: {uploadedDate}
                </span>
                <span className="text-xs text-slate-400">
                  {formatFileSize(resume.file_size)}
                </span>
                <StatusBadge status={resume.status} />
              </div>
            </div>

            {/* Skills & Location */}
            {resume.status === 'analyzed' && (
              <div className="space-y-1.5 pt-1">
                {skills.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <div className="flex flex-wrap gap-1">
                      {skills.slice(0, 5).map((skill, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-medium border border-slate-200">
                          {skill}
                        </span>
                      ))}
                      {skills.length > 5 && (
                        <span className="text-[11px] text-slate-400 font-medium">+{skills.length - 5} more</span>
                      )}
                    </div>
                  </div>
                )}
                {location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="text-xs text-slate-600 font-medium">{location}</span>
                  </div>
                )}
                {topRoles.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <User className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                    <span className="text-xs text-brand-700 font-semibold">
                      {topRoles.slice(0, 3).join(' · ')}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Failed state */}
            {resume.status === 'failed' && (
              <div className="flex items-center gap-2 pt-1">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                <p className="text-xs text-red-600">We couldn't analyze this resume.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-row sm:flex-col items-center gap-2 shrink-0">
          {!isActive && (
            <button
              onClick={() => onUse(resume.resume_id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 shadow-md shadow-brand-600/20 transition-all"
              id={`use-resume-${resume.resume_id}`}
            >
              <Play className="w-3.5 h-3.5" />
              Use Resume
            </button>
          )}

          <div className="flex items-center gap-1.5">
            {resume.storage_ref && (
              <button
                onClick={() => onView(resume)}
                className="p-2 rounded-xl text-slate-500 hover:text-brand-600 hover:bg-brand-50 border border-transparent hover:border-brand-200 transition-all"
                title="View PDF"
                aria-label="View PDF"
              >
                <Eye className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => onReanalyze(resume.resume_id)}
              className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-200 transition-all"
              title="Re-analyze resume"
              aria-label="Re-analyze resume"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(resume)}
              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-all"
              title="Delete resume"
              aria-label="Delete resume"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Resumes() {
  const navigate = useNavigate();
  const {
    userResumes,
    activeResume,
    uploadResume,
    setActiveResumeId,
    reanalyzeResume,
    deleteResume,
    uploadStatus,
    uploadError
  } = useResume();

  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewResume, setViewResume] = useState(null);
  const [viewUrl, setViewUrl] = useState(null);

  const handleFileProcess = async (file) => {
    setLocalError('');
    const validation = await validatePdfFileDeep(file);
    if (!validation.valid) {
      setLocalError(validation.error);
      return;
    }
    await uploadResume(file);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) await handleFileProcess(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await handleFileProcess(file);
  };

  const handleViewPdf = (resume) => {
    if (!resume.storage_ref) return;
    const url = dataUriToObjectUrl(resume.storage_ref);
    if (url) {
      setViewUrl(url);
      setViewResume(resume);
    }
  };

  const handleCloseViewer = () => {
    if (viewUrl) URL.revokeObjectURL(viewUrl);
    setViewUrl(null);
    setViewResume(null);
  };

  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      deleteResume(deleteTarget.resume_id);
      setDeleteTarget(null);
    }
  };

  // Sort resumes
  const sortedResumes = [...userResumes].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.uploaded_at) - new Date(a.uploaded_at);
    if (sortBy === 'oldest') return new Date(a.uploaded_at) - new Date(b.uploaded_at);
    if (sortBy === 'name') return (a.file_name || '').localeCompare(b.file_name || '');
    if (sortBy === 'recent') return new Date(b.last_used_at || 0) - new Date(a.last_used_at || 0);
    return 0;
  });

  // Filter by search query
  const filteredResumes = sortedResumes.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (r.file_name || '').toLowerCase().includes(q) ||
      (r.detected_location || '').toLowerCase().includes(q) ||
      (r.extracted_skills || []).some((s) => s.toLowerCase().includes(q)) ||
      (r.top_roles || []).some((role) => role.toLowerCase().includes(q))
    );
  });

  const isUploading = uploadStatus === 'uploading' || uploadStatus === 'analyzing';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-brand-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Resume Vault
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  {userResumes.length} resume{userResumes.length !== 1 ? 's' : ''} stored · Switch anytime
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 shadow-md shadow-brand-600/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
            id="upload-new-resume-btn"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{uploadStatus === 'analyzing' ? 'Analyzing…' : 'Uploading…'}</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Upload New Resume</span>
              </>
            )}
          </button>
        </div>

        {/* Upload Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-3xl p-8 text-center transition-all cursor-pointer ${
            dragActive
              ? 'border-brand-500 bg-brand-50/70 scale-[1.01] shadow-lg shadow-brand-500/10'
              : 'border-slate-300 hover:border-brand-400 bg-white hover:bg-slate-50/70'
          } ${isUploading ? 'pointer-events-none opacity-70' : ''}`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="application/pdf,.pdf"
            className="hidden"
            id="vault-pdf-input"
          />
          <div className="flex flex-col items-center gap-3">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform ${
              dragActive ? 'bg-brand-500 text-white scale-110' : 'bg-brand-50 text-brand-600'
            }`}>
              {isUploading ? <Loader2 className="w-7 h-7 animate-spin" /> : <Upload className="w-7 h-7" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">
                {isUploading
                  ? uploadStatus === 'analyzing'
                    ? 'Analyzing your resume…'
                    : 'Uploading…'
                  : 'Drop your PDF resume here or click to browse'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                PDF files only · Max 10 MB · Multiple resumes supported
              </p>
            </div>
          </div>
        </div>

        {/* Error Messages */}
        {(localError || uploadError) && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 animate-fade-in" role="alert">
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-800">Upload Error</p>
              <p className="text-xs text-red-600 mt-0.5">{localError || uploadError}</p>
            </div>
          </div>
        )}

        {/* Resume Library */}
        {userResumes.length > 0 && (
          <div className="space-y-5">
            {/* Library Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-800">Your Resume Library</h2>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Search */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search resumes…"
                    className="pl-9 pr-4 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                  />
                </div>

                {/* Sort */}
                <div className="flex items-center gap-1.5">
                  <SortDesc className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Resume Cards */}
            {filteredResumes.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No resumes match your search.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredResumes.map((resume) => (
                  <ResumeCard
                    key={resume.resume_id}
                    resume={resume}
                    isActive={resume.is_active}
                    onUse={setActiveResumeId}
                    onView={handleViewPdf}
                    onDelete={setDeleteTarget}
                    onReanalyze={reanalyzeResume}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {userResumes.length === 0 && !isUploading && (
          <div className="py-16 bg-white rounded-3xl border border-slate-200/80 text-center space-y-4 px-6">
            <div className="w-16 h-16 rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto border border-brand-200">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="space-y-2 max-w-sm mx-auto">
              <h3 className="text-lg font-bold text-slate-900">Start Your Resume Vault</h3>
              <p className="text-sm text-slate-500">
                Upload your PDF resume to get started. Store multiple resumes for different roles
                and switch between them anytime.
              </p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 shadow-md transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Your First Resume</span>
            </button>
          </div>
        )}

        {/* Navigate to Jobs after upload */}
        {uploadStatus === 'done' && activeResume && (
          <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-emerald-800">Resume analyzed successfully!</p>
                <p className="text-xs text-emerald-600 mt-0.5">
                  {activeResume.file_name} · {activeResume.top_roles?.[0] || 'Profile ready'}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/jobs')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all shrink-0"
            >
              <Search className="w-4 h-4" />
              Find Matching Jobs
            </button>
          </div>
        )}

      </main>

      {/* PDF Viewer Modal */}
      {viewResume && viewUrl && (
        <PdfViewer
          file={{ name: viewResume.file_name }}
          fileUrl={viewUrl}
          onClose={handleCloseViewer}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete this resume?"
        message={`"${deleteTarget?.file_name}" and all its analysis data will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete Resume"
        confirmVariant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
