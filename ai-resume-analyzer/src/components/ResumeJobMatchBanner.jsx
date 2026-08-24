import React from 'react';
import { Sparkles, FileText, CheckCircle2, ArrowRight, Award, Layers } from 'lucide-react';
import { useResume } from '../context/ResumeContext';
import { buildCandidateProfile } from '../services/jobService';

export default function ResumeJobMatchBanner({ onTriggerMatch }) {
  const { resumeData } = useResume();

  if (!resumeData || !resumeData.hasResume) {
    return null;
  }

  const profile = buildCandidateProfile(resumeData);
  const skills = profile.skills || [];
  const roles = profile.possible_roles || [];

  return (
    <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-indigo-900/50 space-y-5 animate-fade-in relative overflow-hidden">
      
      {/* Background ambient glow */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        
        {/* Content */}
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Resume Candidate Profile</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
              <Award className="w-3.5 h-3.5" />
              <span>Level: {profile.level}</span>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Jobs matched to your resume
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Inferred target roles: <span className="font-semibold text-brand-300">{roles.slice(0, 3).join(' • ')}</span>
            </p>
          </div>

          {/* Extracted Skill Tags */}
          <div className="flex flex-wrap gap-2 pt-1">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold bg-white/10 border border-white/15 text-slate-200 backdrop-blur-sm shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Action Button (Section 27 Primary CTA Requirement) */}
        <div className="shrink-0 flex flex-col justify-center">
          <button
            type="button"
            onClick={onTriggerMatch}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-slate-900 bg-white hover:bg-slate-100 active:scale-95 shadow-lg shadow-white/10 transition-all focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>Find Jobs For My Resume</span>
            <ArrowRight className="w-4 h-4 text-slate-600" />
          </button>
        </div>

      </div>

    </div>
  );
}
