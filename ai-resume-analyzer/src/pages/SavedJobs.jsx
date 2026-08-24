import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import JobCard from '../components/JobCard';
import { Star, Trash2, ArrowRight, Loader2, Search, FileText, MapPin } from 'lucide-react';
import { getAllSavedJobs, clearAllSavedJobs } from '../services/savedJobsService';
import { getSavedJobsList } from '../services/jobService';
import { useResume } from '../context/ResumeContext';

export default function SavedJobs() {
  const { resumeData } = useResume();
  const [jobs, setJobs] = useState([]);
  const [savedEntries, setSavedEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSavedJobs = useCallback(async () => {
    setLoading(true);
    const entries = getAllSavedJobs();
    setSavedEntries(entries);
    const ids = entries.map((e) => e.job_id);
    const list = await getSavedJobsList(ids, resumeData?.hasResume ? resumeData : null);

    // Enrich jobs with saved entry data (resume_id, compatibility_score from when saved)
    const enriched = list.map((job) => {
      const entry = entries.find((e) => e.job_id === job.id);
      return {
        ...job,
        saved_from_resume_id: entry?.resume_id || null,
        saved_at: entry?.saved_at || null
      };
    });

    setJobs(enriched);
    setLoading(false);
  }, [resumeData]);

  useEffect(() => {
    loadSavedJobs();
    const handler = () => loadSavedJobs();
    window.addEventListener('saved_jobs_updated', handler);
    return () => window.removeEventListener('saved_jobs_updated', handler);
  }, [loadSavedJobs]);

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to remove all saved jobs?')) {
      clearAllSavedJobs();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-brand-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>Saved Opportunities</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Saved Jobs
            </h1>
            <p className="text-sm text-slate-500">
              Bookmarked opportunities across all your resumes.
            </p>
          </div>

          {jobs.length > 0 && (
            <button
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 transition-colors self-start sm:self-auto"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="py-16 bg-white rounded-3xl border border-slate-200/80 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
            <p className="text-sm font-semibold text-slate-700">Loading saved jobs…</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="py-16 bg-white rounded-3xl border border-slate-200/80 text-center space-y-4 px-6">
            <div className="w-14 h-14 rounded-3xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto border border-amber-200/60 shadow-sm">
              <Star className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-800">No saved jobs yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Explore job listings and click the ★ icon to bookmark opportunities you want to revisit.
              </p>
            </div>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 shadow-md shadow-brand-600/20 transition-all"
            >
              <Search className="w-4 h-4" />
              <span>Discover Jobs Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-500">
              Showing {jobs.length} saved {jobs.length === 1 ? 'opportunity' : 'opportunities'}
            </div>

            {/* Group by resume if multiple resumes */}
            <div className="grid grid-cols-1 gap-4">
              {jobs.map((job) => (
                <div key={job.id}>
                  {/* Resume context label */}
                  {job.saved_from_resume_id && job.saved_from_resume_id !== resumeData?.resume_id && (
                    <div className="flex items-center gap-1.5 mb-1.5 text-[11px] text-slate-400 font-medium pl-2">
                      <FileText className="w-3 h-3" />
                      <span>Saved from a different resume</span>
                    </div>
                  )}
                  <JobCard
                    job={job}
                    onSaveToggle={loadSavedJobs}
                    showCompatibility={true}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
