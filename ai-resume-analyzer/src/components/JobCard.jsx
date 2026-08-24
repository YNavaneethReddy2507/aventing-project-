import React, { useState } from 'react';
import SourceBadge from './SourceBadge';
import {
  Building2, MapPin, Briefcase, Clock, DollarSign,
  Star, ExternalLink, CheckCircle2, Sparkles, Award,
  ChevronDown, ChevronUp, XCircle, AlertTriangle, Globe
} from 'lucide-react';
import { isJobSaved, toggleSaveJob } from '../services/savedJobsService';
import { useResume } from '../context/ResumeContext';

/**
 * Job Card Component
 *
 * Displays one job listing. Key behaviours:
 *  - "VIEW ORIGINAL JOB" button enabled ONLY when job.url is a verified real URL
 *  - "DEMO DATA" badge shown when job.is_demo is true
 *  - 4-metric compatibility display: TF-IDF · Skill · Experience · Location
 *  - Save is scoped to (job_id + resume_id)
 *  - Expandable "Why this job matches" accordion
 */
export default function JobCard({ job, onSaveToggle, showCompatibility = true, isDemoData = false }) {
  const { resumeData } = useResume();
  const resumeId = resumeData?.resume_id || null;
  const resumeSkills = resumeData?.skills || [];
  const normResumeSkills = resumeSkills.map((s) => s.toLowerCase().trim());

  const [saved, setSaved] = useState(() => isJobSaved(job.id, resumeId));
  const [expanded, setExpanded] = useState(false);

  const isDemo = job.is_demo || isDemoData;
  const hasRealUrl = !!job.url && !isDemo;

  const handleSave = (e) => {
    e.preventDefault(); e.stopPropagation();
    const next = toggleSaveJob(job.id, resumeId, {
      title: job.title, company: job.company, location: job.location,
      source: job.source, url: job.url, match_score: job.match_score
    });
    setSaved(next);
    if (onSaveToggle) onSaveToggle(job.id, next);
  };

  const handleViewJob = (e) => {
    e.stopPropagation();
    if (hasRealUrl) window.open(job.url, '_blank', 'noopener,noreferrer');
  };

  const quality = job.quality_label || { label: 'Relevant', colorClass: 'bg-slate-100 text-slate-600 border-slate-200' };
  const explanation = job.explanation || { matchedSkills: [], missingSkills: [], experienceNote: '', locationNote: '' };
  const sourcesList = job.sources || [job.source].filter(Boolean);

  const locationMatch = job.location_match ?? null;
  const expMatch      = job.experience_match ?? null;
  const skillMatch    = job.skill_match ?? null;
  const tfidfScore    = job.tfidf_score ?? null;

  return (
    <div className={`relative bg-white rounded-3xl p-6 border-2 shadow-soft transition-all duration-200 flex flex-col gap-5 group ${
      isDemo
        ? 'border-amber-200/80 hover:border-amber-300 opacity-90'
        : 'border-slate-200/80 hover:border-brand-200 hover:shadow-card'
    }`}>

      {/* DEMO DATA ribbon */}
      {isDemo && (
        <div className="absolute top-0 left-0 right-0 flex items-center justify-center">
          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-t-none rounded-b-2xl bg-amber-100 border border-amber-200 border-t-0 text-[10px] font-bold text-amber-800">
            <AlertTriangle className="w-3 h-3" />
            DEMO DATA — Not a real listing
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div className={`space-y-3 ${isDemo ? 'mt-4' : ''}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-0">

            {/* Title row */}
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`text-lg font-bold leading-snug ${
                isDemo ? 'text-slate-600' : 'text-slate-900 group-hover:text-brand-600'
              } transition-colors`}>
                {job.title}
              </h3>
              {showCompatibility && job.match_score !== undefined && (
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${quality.colorClass}`}>
                  {quality.label}
                </span>
              )}
              {/* Source badge: live vs demo */}
              {!isDemo && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                  <Globe className="w-2.5 h-2.5" /> Live
                </span>
              )}
            </div>

            {/* Company · Location · Mode */}
            <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
              <span className="flex items-center gap-1 font-semibold text-slate-800">
                <Building2 className="w-3.5 h-3.5 text-slate-400" /> {job.company}
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {job.location}
              </span>
              <span className="text-slate-300">•</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[11px]">
                {job.work_mode}
              </span>
            </div>
          </div>

          {/* Source badges + save button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 flex-wrap justify-end">
              {sourcesList.map((src, i) => <SourceBadge key={i} source={src} size="sm" />)}
            </div>
            <button onClick={handleSave}
              className={`p-2 rounded-2xl border transition-all active:scale-90 ${
                saved
                  ? 'bg-amber-50 border-amber-300 text-amber-600 shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-500 hover:bg-slate-100'
              }`}
              title={saved ? 'Unsave' : 'Save job'} aria-label={saved ? 'Unsave' : 'Save job'}>
              <Star className={`w-4 h-4 ${saved ? 'fill-amber-400 text-amber-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Meta badges */}
        <div className="flex items-center gap-2 flex-wrap pt-0.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100/80 text-slate-700 text-xs font-medium">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" /> {job.job_type}
          </span>
          {job.experience && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100/80 text-slate-700 text-xs font-medium">
              <Award className="w-3.5 h-3.5 text-slate-400" /> {job.experience}
            </span>
          )}
          {job.salary && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200/60">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" /> {job.salary}
            </span>
          )}
          {job.posted_text && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-50 text-slate-500 text-xs font-normal border border-slate-200/60 ml-auto">
              <Clock className="w-3.5 h-3.5 text-slate-400" /> {job.posted_text}
            </span>
          )}
        </div>
      </div>

      {/* ── Skills ── */}
      {(job.skills || job.tags || []).length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {(job.skills || job.tags || []).map((skill, i) => {
            const norm = skill.toLowerCase().trim();
            const isMatch = !isDemo && normResumeSkills.some((rs) => rs.includes(norm) || norm.includes(rs));
            return (
              <span key={i} className={`px-2.5 py-1 rounded-xl text-xs font-medium border transition-colors ${
                isMatch
                  ? 'bg-brand-50/90 border-brand-200 text-brand-800 font-semibold'
                  : 'bg-slate-50 border-slate-200/80 text-slate-600'
              }`}>
                {isMatch && <CheckCircle2 className="w-3 h-3 text-brand-600 inline mr-1 -mt-0.5" />}
                {skill}
              </span>
            );
          })}
        </div>
      )}

      {/* ── Compatibility Breakdown ── */}
      {showCompatibility && !isDemo && job.match_score !== undefined && (
        <div className="space-y-2.5">
          {/* 4-metric bar */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'Match Score', val: job.match_score, color: 'text-brand-600',   tip: '40% TF-IDF · 30% Skill · 15% Exp · 15% Location' },
              { label: 'Skill',        val: skillMatch,       color: 'text-emerald-600', tip: 'Skill overlap with job requirements' },
              { label: 'Experience',   val: expMatch,         color: 'text-indigo-600',  tip: 'Experience level compatibility' },
              { label: 'Location',     val: locationMatch,    color: locationMatch >= 80 ? 'text-emerald-600' : 'text-amber-600', tip: 'City / remote match' },
            ].map(({ label, val, color, tip }) => (
              <div key={label} className="space-y-0.5 relative group/tip border-r border-slate-200/60 last:border-r-0">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">{label}</span>
                <span className={`text-base font-extrabold ${color}`}>
                  {val !== null && val !== undefined ? `${Math.round(val)}%` : '—'}
                </span>
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded-lg bg-slate-900 text-white text-[10px] font-medium whitespace-nowrap opacity-0 group-hover/tip:opacity-100 transition-opacity pointer-events-none z-10">
                  {tip}
                </div>
              </div>
            ))}
          </div>

          {/* "Why this job matches" accordion */}
          <div className="border border-slate-200/70 rounded-2xl overflow-hidden bg-white">
            <button type="button" onClick={() => setExpanded(!expanded)}
              className="w-full px-4 py-2.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-bold text-slate-700 transition-colors"
              aria-expanded={expanded}>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" /> Why this job matches your resume
              </span>
              {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {expanded && (
              <div className="p-4 space-y-3 text-xs border-t border-slate-100 animate-fade-in">
                {/* Matched skills */}
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-700 block">Skills from your resume that match:</span>
                  {explanation.matchedSkills?.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {explanation.matchedSkills.map((sk, i) => (
                        <span key={i} className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg text-[11px] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {sk}
                        </span>
                      ))}
                    </div>
                  ) : <span className="text-slate-400">No direct skill matches found.</span>}
                </div>

                {/* Missing skills */}
                {explanation.missingSkills?.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-slate-100">
                    <span className="font-bold text-amber-800 block">Skills to develop:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {explanation.missingSkills.map((sk, i) => (
                        <span key={i} className="text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg text-[11px] font-medium flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-amber-600" /> {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience & Location notes */}
                {explanation.experienceNote && (
                  <div className="pt-1 border-t border-slate-100 flex items-center gap-1.5 text-slate-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span><strong>Experience:</strong> {explanation.experienceNote}</span>
                  </div>
                )}
                {explanation.locationNote && (
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span><strong>Location:</strong> {explanation.locationNote}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Bottom CTA Row ── */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-4">
        <div className="text-xs text-slate-400">
          {isDemo
            ? <span className="text-amber-600 font-semibold">Demo listing — not a real job</span>
            : <span>Source: <strong className="text-slate-600">{sourcesList.join(', ')}</strong></span>}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Save button */}
          <button type="button" onClick={handleSave}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              saved
                ? 'bg-amber-100/80 border-amber-300 text-amber-900'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}>
            {saved ? '★ Saved' : '☆ Save'}
          </button>

          {/* VIEW ORIGINAL JOB */}
          {hasRealUrl ? (
            <button type="button" onClick={handleViewJob}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 shadow-md shadow-brand-600/20 transition-all"
              id={`view-job-${job.id}`}>
              <ExternalLink className="w-3.5 h-3.5" />
              VIEW ORIGINAL JOB
            </button>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 bg-slate-100 border border-slate-200 cursor-not-allowed select-none"
              title={isDemo ? 'No real listing URL — this is demo data' : 'Individual listing URL unavailable'}>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              {isDemo ? 'Demo — No Real URL' : 'URL Unavailable'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
