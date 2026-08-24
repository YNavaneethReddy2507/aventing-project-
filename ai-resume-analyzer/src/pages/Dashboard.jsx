import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import TopRolesCard from '../components/TopRolesCard';
import ConfirmModal from '../components/ConfirmModal';
import PdfViewer from '../components/PdfViewer';
import {
  Sparkles,
  FileText,
  Upload,
  CheckCircle2,
  Shield,
  Briefcase,
  ArrowRight,
  Search,
  FolderOpen,
  MapPin,
  User,
  RotateCcw,
  Eye,
  Loader2,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import { getCurrentUser } from '../utils/auth';
import { useResume } from '../context/ResumeContext';
import { dataUriToObjectUrl } from '../services/resumeVaultService';

export default function Dashboard() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const {
    resumeData,
    activeResume,
    userResumes,
    uploadResume,
    reanalyzeResume,
    deleteResume,
    uploadStatus,
    uploadError
  } = useResume();

  const [showConfirmRemove, setShowConfirmRemove] = useState(false);
  const [showViewer, setShowViewer] = useState(false);
  const [viewUrl, setViewUrl] = useState(null);

  const hasResume = !!activeResume;
  const isAnalyzing = uploadStatus === 'analyzing' || uploadStatus === 'uploading';

  const top3Roles = resumeData?.top_roles || [];
  const location = resumeData?.location || null;
  const candidateLevel = resumeData?.candidateLevel || 'Fresher';
  const skills = resumeData?.skills || [];

  const handleViewPdf = () => {
    if (!activeResume?.storage_ref) return;
    const url = dataUriToObjectUrl(activeResume.storage_ref);
    if (url) {
      setViewUrl(url);
      setShowViewer(true);
    }
  };

  const handleCloseViewer = () => {
    if (viewUrl) URL.revokeObjectURL(viewUrl);
    setViewUrl(null);
    setShowViewer(false);
  };

  const handleRemoveConfirm = () => {
    if (activeResume?.resume_id) deleteResume(activeResume.resume_id);
    setShowConfirmRemove(false);
  };

  const handleReanalyze = () => {
    if (activeResume?.resume_id) reanalyzeResume(activeResume.resume_id);
  };

  const uploadedDate = activeResume?.uploaded_at
    ? new Date(activeResume.uploaded_at).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      })
    : null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-brand-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">

        {/* Page Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200/60 text-brand-700 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Resume-Driven Career Platform</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome back, {currentUser?.name?.split(' ')[0] || 'there'} 👋
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Your personalized job discovery engine powered by your active resume.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
            <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-medium">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>PDF Security Validated</span>
            </div>
          </div>
        </div>

        {/* Active Resume Widget */}
        {hasResume ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Active Resume Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4 lg:col-span-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Active Resume
                </span>
                {isAnalyzing && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                    <Loader2 className="w-3 h-3 animate-spin" /> Analyzing…
                  </span>
                )}
              </div>

              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate" title={activeResume.file_name}>
                    {activeResume.file_name}
                  </p>
                  {uploadedDate && (
                    <p className="text-xs text-slate-400 mt-0.5">Uploaded: {uploadedDate}</p>
                  )}
                  <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" /> Analyzed
                  </span>
                </div>
              </div>

              {/* Candidate Info */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-xs text-slate-600 font-medium">{candidateLevel}</span>
                </div>
                {location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-xs text-slate-600 font-medium">{location}</span>
                  </div>
                )}
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {skills.slice(0, 6).map((skill, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-medium border border-slate-200">
                        {skill}
                      </span>
                    ))}
                    {skills.length > 6 && (
                      <span className="text-[10px] text-slate-400">+{skills.length - 6}</span>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap">
                {activeResume.storage_ref && (
                  <button
                    onClick={handleViewPdf}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-brand-700 hover:bg-brand-50 border border-slate-200 hover:border-brand-200 transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                )}
                <button
                  onClick={handleReanalyze}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 transition-all disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Re-analyze
                </button>
                <Link
                  to="/resumes"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-all"
                >
                  <FolderOpen className="w-3.5 h-3.5" /> Manage
                </Link>
              </div>
            </div>

            {/* Top 3 Roles */}
            <div className="lg:col-span-2">
              {top3Roles.length > 0 ? (
                <TopRolesCard
                  top3Roles={top3Roles}
                  location={location}
                  candidateLevel={candidateLevel}
                />
              ) : (
                <div className="h-full flex items-center justify-center bg-white rounded-3xl border border-slate-200/80 p-6 text-center">
                  <div className="space-y-2">
                    <Loader2 className="w-6 h-6 text-brand-500 animate-spin mx-auto" />
                    <p className="text-sm text-slate-500">Inferring your career roles…</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* No Resume State */
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-card space-y-6 text-center">
            <div className="w-16 h-16 rounded-3xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="text-xl font-bold text-slate-800">Upload your resume to get started</h2>
              <p className="text-sm text-slate-500">
                The platform will extract your skills, detect your location, and identify your top career opportunities.
              </p>
            </div>
            <Link
              to="/resumes"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 shadow-md shadow-brand-600/20 transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Go to Resume Vault</span>
            </Link>
          </div>
        )}

        {/* Quick Stats */}
        {hasResume && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

            {/* Resume Score */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Resume Score
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-brand-600">
                  {resumeData?.overallScore || '—'}
                  {resumeData?.overallScore ? '%' : ''}
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/60">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-600 transition-all"
                  style={{ width: `${resumeData?.overallScore || 0}%` }}
                />
              </div>
            </div>

            {/* Skills Detected */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Skills Detected
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-slate-800">{skills.length}</span>
                <span className="text-sm text-slate-500 font-medium">skills</span>
              </div>
              <p className="text-xs text-slate-500">From your active resume</p>
            </div>

            {/* Find Jobs CTA */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl p-6 text-white shadow-card flex flex-col justify-between space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-brand-300">
                  Job Discovery
                </span>
                <h3 className="text-lg font-bold text-white">Find Matching Jobs</h3>
                <p className="text-xs text-slate-300">
                  {top3Roles[0] || 'Role'} jobs in {location || 'your location'}
                </p>
              </div>
              <button
                onClick={() => navigate('/jobs')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 active:scale-95 shadow-md transition-all"
              >
                <Search className="w-4 h-4 text-brand-600" />
                <span>Find Jobs For This Resume</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
          </div>
        )}

        {/* Resume Vault Quick Access */}
        {userResumes.length > 1 && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <FolderOpen className="w-5 h-5 text-brand-600" />
                <h2 className="text-sm font-bold text-slate-800">Resume Vault</h2>
                <span className="px-2 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-[10px] font-bold text-brand-700">
                  {userResumes.length} resumes
                </span>
              </div>
              <Link to="/resumes" className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                Manage All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {userResumes.slice(0, 4).map((r) => (
                <span
                  key={r.resume_id}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    r.is_active
                      ? 'bg-brand-50 border-brand-300 text-brand-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span className="max-w-[140px] truncate">{r.file_name}</span>
                  {r.is_active && <CheckCircle2 className="w-3 h-3 text-brand-500 shrink-0" />}
                </span>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* PDF Viewer */}
      {showViewer && viewUrl && (
        <PdfViewer
          file={{ name: activeResume?.file_name }}
          fileUrl={viewUrl}
          onClose={handleCloseViewer}
        />
      )}

      {/* Confirm Delete */}
      <ConfirmModal
        isOpen={showConfirmRemove}
        title="Remove active resume?"
        message={`This will delete "${activeResume?.file_name}" and its analysis. Are you sure?`}
        confirmLabel="Delete"
        onConfirm={handleRemoveConfirm}
        onCancel={() => setShowConfirmRemove(false)}
      />
    </div>
  );
}
