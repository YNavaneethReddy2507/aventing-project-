import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import AnalysisModal from '../components/AnalysisModal';
import { useResume } from '../context/ResumeContext';
import { 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Upload, 
  Layers, 
  Briefcase,
  TrendingUp
} from 'lucide-react';

export default function ResumePage() {
  const { resumeData } = useResume();
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-brand-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold">
              <FileText className="w-3.5 h-3.5" />
              <span>Resume Intelligence Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Resume Profile & Skills
            </h1>
            <p className="text-sm text-slate-500">
              Overview of extracted resume skills, candidate score, and skill gap enhancements.
            </p>
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-md shrink-0"
          >
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>Discover Matching Jobs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Resume Overview Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* File Card */}
          <div className="md:col-span-1 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center border border-brand-200">
                <FileText className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 truncate">
                  {resumeData?.fileName || 'No Resume Uploaded'}
                </h3>
                <p className="text-xs text-slate-500">
                  Size: {resumeData?.fileSize || 'N/A'} • Uploaded: {resumeData?.uploadDate || 'N/A'}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1 text-slate-600">
                <span className="font-bold text-slate-800 block">Detected Target Role:</span>
                <span className="text-brand-700 font-semibold">{resumeData?.detectedRole || 'Machine Learning Engineer'}</span>
              </div>
            </div>

            <button
              onClick={() => setShowAnalysisModal(true)}
              className="w-full py-3 rounded-2xl text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-brand-600" />
              <span>View Full AI Analysis</span>
            </button>
          </div>

          {/* Skill Breakdown & Score Details */}
          <div className="md:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card space-y-6">
            
            {/* Score Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-center">
                <span className="text-2xl sm:text-3xl font-extrabold text-brand-600">
                  {resumeData?.overallScore || 87}%
                </span>
                <span className="block text-[11px] font-semibold text-slate-500 mt-1">
                  Overall Score
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-center">
                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
                  {resumeData?.skills?.length || 8}
                </span>
                <span className="block text-[11px] font-semibold text-slate-500 mt-1">
                  Extracted Skills
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-center">
                <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
                  {resumeData?.skillGaps?.length || 3}
                </span>
                <span className="block text-[11px] font-semibold text-slate-500 mt-1">
                  Suggested Gaps
                </span>
              </div>
            </div>

            {/* Extracted Skills */}
            <div className="space-y-3">
              <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-brand-600" />
                Verified Technical Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {resumeData?.skills?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Skill Gaps */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                Recommended Enhancements
              </h4>
              <div className="flex flex-wrap gap-2">
                {resumeData?.skillGaps?.map((gap, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/70 text-xs font-semibold text-amber-800 flex items-center gap-1.5"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                    {gap}
                  </span>
                ))}
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* Analysis Modal */}
      <AnalysisModal
        isOpen={showAnalysisModal}
        onClose={() => setShowAnalysisModal(false)}
        fileName={resumeData?.fileName || 'Resume.pdf'}
      />
    </div>
  );
}
