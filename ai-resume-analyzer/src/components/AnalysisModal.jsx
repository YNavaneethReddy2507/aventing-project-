import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  Briefcase, 
  Layers, 
  X, 
  Cpu, 
  ArrowRight,
  Loader2,
  TrendingUp,
  Info
} from 'lucide-react';

export default function AnalysisModal({ isOpen, onClose, fileName }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      const timer = setTimeout(() => {
        setLoading(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div 
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-6 animate-slide-up my-8 max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-white flex items-center justify-center shadow-md shadow-brand-500/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-900">AI Resume Intelligence</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-amber-100 text-amber-800 border border-amber-200">
                  Demo Data
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Analysis simulation for: <span className="font-semibold text-slate-700">{fileName}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Close Analysis"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-brand-100 border-t-brand-600 animate-spin" />
              <Cpu className="w-6 h-6 text-brand-600 absolute inset-0 m-auto" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-semibold text-slate-800">Processing Resume Tokens...</p>
              <p className="text-xs text-slate-500">Extracting entity vectors, skills, and TF-IDF similarity</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Status Notice */}
            <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-200/70 text-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-brand-800 font-semibold text-sm">
                <Info className="w-4 h-4 text-brand-600 shrink-0" />
                <span>Frontend Integration Endpoint Ready</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your PDF resume is verified and ready. Below is sample output demonstrating how ML analysis metrics will be displayed when connected to the Python backend.
              </p>
            </div>

            {/* Score Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col items-center justify-center text-center">
                <span className="text-2xl sm:text-3xl font-extrabold text-brand-600">88%</span>
                <span className="text-xs font-semibold text-slate-600 mt-1">Overall Match</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col items-center justify-center text-center">
                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">14</span>
                <span className="text-xs font-semibold text-slate-600 mt-1">Skills Detected</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col items-center justify-center text-center">
                <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">3</span>
                <span className="text-xs font-semibold text-slate-600 mt-1">Skill Gaps</span>
              </div>
            </div>

            {/* Detected Skills */}
            <div className="space-y-2">
              <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-brand-600" />
                Detected Key Skills (Sample)
              </h4>
              <div className="flex flex-wrap gap-2">
                {['Python', 'React.js', 'Machine Learning', 'Data Analysis', 'Tailwind CSS', 'SQL', 'Git', 'REST APIs'].map((skill, i) => (
                  <span key={i} className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Identified Skill Gaps */}
            <div className="space-y-2">
              <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                Suggested Enhancements
              </h4>
              <div className="flex flex-wrap gap-2">
                {['Docker / Containerization', 'AWS Cloud Services', 'System Design'].map((gap, i) => (
                  <span key={i} className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200/70 text-xs font-medium text-amber-800 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                    {gap}
                  </span>
                ))}
              </div>
            </div>

            {/* Recommended Job Profiles */}
            <div className="space-y-2">
              <h4 className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                Top Role Matches
              </h4>
              <div className="space-y-2">
                {[
                  { role: 'Full Stack Engineer', match: '92% Match', desc: 'Strong alignment in React & Modern Web APIs' },
                  { role: 'AI Applications Developer', match: '86% Match', desc: 'Good foundation in Python & model pipeline integration' }
                ].map((job, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800">{job.role}</p>
                      <p className="text-[11px] text-slate-500">{job.desc}</p>
                    </div>
                    <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-200">
                      {job.match}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Integration Workflow Banner */}
            <div className="p-4 rounded-2xl bg-slate-900 text-slate-300 text-xs space-y-1.5">
              <p className="font-semibold text-white flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-brand-400" />
                Python ML Backend Integration Pipeline:
              </p>
              <div className="font-mono text-[11px] text-brand-300 overflow-x-auto whitespace-nowrap pb-1">
                React Frontend PDF ➔ Python FastAPI ➔ PyMuPDF Extraction ➔ TF-IDF Vectorizer ➔ Cosine Similarity
              </div>
            </div>

          </div>
        )}

        {/* Footer */}
        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-brand-600 text-white hover:bg-brand-700 shadow-md shadow-brand-600/20 transition-all"
          >
            Close Analysis Preview
          </button>
        </div>
      </div>
    </div>
  );
}
