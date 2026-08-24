import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import JobCard from '../components/JobCard';
import TopRolesCard from '../components/TopRolesCard';
import AdzunaSetup from '../components/AdzunaSetup';
import {
  Search, MapPin, Briefcase, RotateCcw, Loader2, Sparkles,
  AlertTriangle, ArrowUpDown, CheckSquare, Square, Upload,
  Wifi, WifiOff, Info, Key
} from 'lucide-react';
import { discoverJobsFromResume, buildCandidateProfile } from '../services/jobService';
import { useResume } from '../context/ResumeContext';
import { hasAdzunaKeys } from '../services/jobApiService';
import { CANDIDATE_LEVELS } from '../config';

const EXPERIENCE_OPTIONS = ['Any', 'Internship', 'Fresher', 'Entry Level', 'Junior', 'Mid Level', 'Senior'];
const JOB_TYPE_OPTIONS  = ['All', 'Full Time', 'Part Time', 'Internship', 'Contract'];
const WORK_MODE_OPTIONS  = ['All', 'Remote', 'Hybrid', 'On-site'];
const SORT_OPTIONS = [
  { value: 'best_match', label: 'Best Match' },
  { value: 'newest',     label: 'Newest'     },
  { value: 'company',    label: 'Company'    },
];
const ALL_SOURCES = ['Adzuna', 'Remotive'];

export default function Jobs() {
  const { resumeData, searchMode, setSearchMode } = useResume();
  const prevResumeId = useRef(null);

  const [query,           setQuery]           = useState('');
  const [location,        setLocation]        = useState('');
  const [experience,      setExperience]      = useState('Any');
  const [jobType,         setJobType]         = useState('All');
  const [workMode,        setWorkMode]        = useState('All');
  const [selectedSources, setSelectedSources] = useState([...ALL_SOURCES]);
  const [sortBy,          setSortBy]          = useState('best_match');

  const [jobs,            setJobs]            = useState([]);
  const [totalCount,      setTotalCount]      = useState(0);
  const [candidateProfile,setCandidateProfile]= useState(null);
  const [loading,         setLoading]         = useState(false);
  const [fetchPhase,      setFetchPhase]      = useState('idle'); // idle | calling-api | scoring | done
  const [error,           setError]           = useState(null);
  const [isDemoData,      setIsDemoData]      = useState(false);
  const [apiSource,       setApiSource]       = useState(null); // 'live'|'remotive-only'|'failed'
  
  const [showKeySetup,    setShowKeySetup]    = useState(false);
  const [hasKeys,         setHasKeys]         = useState(hasAdzunaKeys());

  const isResumeMode = searchMode === 'resume';
  const hasResume    = resumeData?.hasResume;

  // Clear everything when active resume changes
  useEffect(() => {
    const currentId = resumeData?.resume_id;
    if (currentId !== prevResumeId.current) {
      prevResumeId.current = currentId;
      setJobs([]);
      setTotalCount(0);
      setCandidateProfile(null);
      setIsDemoData(false);
      setApiSource(null);
      setFetchPhase('idle');
    }
  }, [resumeData?.resume_id]);

  const fetchJobs = useCallback(async () => {
    if (!hasResume && isResumeMode) {
      setJobs([]); setTotalCount(0); return;
    }

    setLoading(true);
    setError(null);
    setFetchPhase('calling-api');

    try {
      const profile = buildCandidateProfile(resumeData);
      setCandidateProfile(profile);
      setFetchPhase('scoring');

      const result = await discoverJobsFromResume(
        isResumeMode ? profile : buildCandidateProfile(null),
        { query, location, experience, jobType, workMode,
          sources: selectedSources.length > 0 ? selectedSources : ALL_SOURCES }
      );

      let displayJobs = result.jobs;

      // Client-side sort (scoring already ranks by best_match)
      if (sortBy === 'newest') {
        displayJobs = [...displayJobs].sort((a, b) =>
          new Date(b.posted_date || 0) - new Date(a.posted_date || 0));
      } else if (sortBy === 'company') {
        displayJobs = [...displayJobs].sort((a, b) =>
          (a.company || '').localeCompare(b.company || ''));
      }

      setJobs(displayJobs);
      setTotalCount(displayJobs.length);
      setIsDemoData(result.isDemoData || false);
      setApiSource(result.source || null);
      setHasKeys(hasAdzunaKeys());
    } catch (err) {
      console.error('Job discovery error:', err);
      setError('Unable to load job opportunities. Please check your connection and try again.');
    } finally {
      setLoading(false);
      setFetchPhase('done');
    }
  }, [query, location, experience, jobType, workMode, selectedSources,
      isResumeMode, resumeData, sortBy, hasResume]);

  // Auto-fetch when resume loads or mode changes
  useEffect(() => {
    if (hasResume || !isResumeMode) {
      fetchJobs();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeData?.resume_id, isResumeMode]);

  const handleSourceToggle = (src) => {
    setSelectedSources((prev) =>
      prev.includes(src)
        ? (prev.length === 1 ? prev : prev.filter((s) => s !== src))
        : [...prev, src]);
  };

  const handleReset = () => {
    setQuery(''); setLocation(''); setExperience('Any');
    setJobType('All'); setWorkMode('All');
    setSelectedSources([...ALL_SOURCES]); setSortBy('best_match');
  };

  const top3Roles       = candidateProfile?.top3Roles    || resumeData?.top_roles  || [];
  const detectedLocation= candidateProfile?.location     || resumeData?.location   || null;
  const candidateLevel  = candidateProfile?.level        || resumeData?.candidateLevel || null;
  const candidateSkillCount = (candidateProfile?.skills || resumeData?.skills || []).length;

  // Phase message while loading
  const phaseLabel = {
    'idle':        '',
    'calling-api': 'Fetching live jobs in India from Adzuna & Remotive…',
    'scoring':     'Scoring jobs with TF-IDF + Skill + Experience + Location…',
    'done':        '',
  }[fetchPhase] || '';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-brand-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ─── Page Header ─────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isResumeMode ? 'Live India Jobs for Your Resume' : 'Manual Job Search'}
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              {isResumeMode && hasResume
                ? `Matched to: ${resumeData.fileName} · ${candidateSkillCount} skills detected`
                : 'Upload a resume for personalized results'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* API setup toggle */}
            <button
              onClick={() => setShowKeySetup(!showKeySetup)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-200 ${
                hasKeys
                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span>{hasKeys ? 'Adzuna API Configured' : 'Configure Adzuna API'}</span>
            </button>

            {/* Mode switcher */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm shrink-0 self-start sm:self-auto">
              <button type="button" onClick={() => setSearchMode('resume')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isResumeMode ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                <Sparkles className={`w-3.5 h-3.5 ${isResumeMode ? 'text-brand-400' : 'text-slate-400'}`} />
                Resume Discovery
              </button>
              <button type="button" onClick={() => setSearchMode('manual')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  !isResumeMode ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                <Search className="w-3.5 h-3.5 text-slate-400" />
                Manual Search
              </button>
            </div>
          </div>
        </div>

        {/* ─── API Setup Panel ─────────────────────────── */}
        {showKeySetup && (
          <AdzunaSetup onSave={() => { setShowKeySetup(false); fetchJobs(); }} />
        )}

        {/* ─── No Resume Warning ────────────────────────── */}
        {!hasResume && isResumeMode && (
          <div className="bg-amber-50 rounded-3xl p-6 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-bold text-amber-800">No active resume</p>
              <p className="text-xs text-amber-700 mt-0.5">
                Upload a PDF resume to unlock real personalized job discovery based on your skills, experience, and location.
              </p>
            </div>
            <Link to="/resumes"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 transition-all shrink-0">
              <Upload className="w-3.5 h-3.5" /> Upload Resume
            </Link>
          </div>
        )}

        {/* ─── Data Source Banner ────────────────────────── */}
        {!loading && jobs.length > 0 && (
          isDemoData ? (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 animate-fade-in">
              <WifiOff className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-amber-800">
                  DEMO DATA — Live APIs are currently unreachable or key is missing
                </p>
                <p className="text-xs text-amber-700">
                  These are <strong>illustrative example jobs only</strong> — not real listings.
                  The "VIEW ORIGINAL JOB" button is disabled for demo entries.
                  Configure your <strong>Adzuna App ID and App Key</strong> using the button at the top to fetch real Indian jobs from live sources.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 animate-fade-in">
              <Wifi className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-emerald-800">
                  Live India job listings — verified individual URLs
                </p>
                <p className="text-xs text-emerald-700">
                  {totalCount} real jobs fetched from <strong>Adzuna India</strong> &amp; <strong>Remotive</strong>.
                  Every "VIEW ORIGINAL JOB" button opens the exact individual listing.
                  Ranked by your resume's {top3Roles.slice(0, 2).join(', ')} skills.
                </p>
              </div>
            </div>
          )
        )}

        {/* ─── Top 3 Roles Card ─────────────────────────── */}
        {isResumeMode && hasResume && top3Roles.length > 0 && (
          <TopRolesCard top3Roles={top3Roles} location={detectedLocation} candidateLevel={candidateLevel} />
        )}

        {/* ─── Candidate Profile Summary ────────────────── */}
        {isResumeMode && candidateProfile?.hasResume && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-soft">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Candidate Level', value: candidateProfile.level },
                { label: 'Top Role', value: top3Roles[0] || '—' },
                { label: 'Location',
                  value: detectedLocation || (
                    <span className="text-amber-600 font-semibold text-[11px]">Not detected in resume</span>) },
                { label: 'Skills Detected', value: `${candidateSkillCount} skills` },
              ].map(({ label, value }) => (
                <div key={label} className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">{label}</span>
                  <span className="text-xs font-bold text-slate-800 block truncate mt-0.5">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── Filters ──────────────────────────────────── */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card space-y-5">

          {/* Row 1: Search + Location + Experience */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filter by Title / Skill</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Python, React, Data Scientist"
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Location
                {detectedLocation && <span className="ml-2 text-emerald-600 font-bold normal-case">📍 {detectedLocation} (from resume)</span>}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
                  placeholder={detectedLocation || 'e.g. Remote, Bangalore'}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Experience Level</label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <select value={experience} onChange={(e) => setExperience(e.target.value)}
                  className="w-full pl-10 pr-8 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer transition-all">
                  {CANDIDATE_LEVELS ? (
                    <>
                      <option value="Any">Any</option>
                      <option value="Internship">Internship</option>
                      <option value="Fresher">Fresher / Entry Level</option>
                      <option value="Junior">Junior</option>
                      <option value="Mid Level">Mid Level</option>
                      <option value="Senior">Senior</option>
                    </>
                  ) : EXPERIENCE_OPTIONS.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
                <span className="absolute right-3 top-3 text-slate-400 text-xs pointer-events-none">▼</span>
              </div>
            </div>
          </div>

          {/* Row 2: Sources */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                India &amp; Remote Job Sources
              </label>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Info className="w-3 h-3" />
                <span>Real individual listings in India</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {ALL_SOURCES.map((src) => {
                const isSelected = selectedSources.includes(src);
                return (
                  <button key={src} type="button" onClick={() => handleSourceToggle(src)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}>
                    {isSelected ? <CheckSquare className="w-4 h-4 text-brand-400 shrink-0" /> : <Square className="w-4 h-4 text-slate-400 shrink-0" />}
                    <span>{src === 'Adzuna' ? 'Adzuna India' : src}</span>
                    <span className="ml-auto text-[10px] opacity-60 font-normal">
                      {src === 'Adzuna' ? 'On-site/Hybrid India' : 'Remote'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Type + Mode + Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase px-2">Type:</span>
                {JOB_TYPE_OPTIONS.map((t) => (
                  <button key={t} type="button" onClick={() => setJobType(t)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all ${
                      jobType === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase px-2">Mode:</span>
                {WORK_MODE_OPTIONS.map((m) => (
                  <button key={m} type="button" onClick={() => setWorkMode(m)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all ${
                      workMode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button type="button" onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors">
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
              <button type="button" onClick={fetchJobs} disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 active:scale-95 shadow-md transition-all disabled:opacity-60">
                {loading ? <Loader2 className="w-4 h-4 animate-spin text-brand-400" /> : <Search className="w-4 h-4 text-brand-400" />}
                <span>{loading ? 'Fetching…' : 'Search Jobs'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* ─── Results Header ───────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              {loading
                ? <><Loader2 className="w-4 h-4 text-brand-600 animate-spin" /> Loading…</>
                : <>{totalCount} {isDemoData ? 'demo' : 'live'} opportunities</>}
            </h2>
            {loading && phaseLabel && (
              <p className="text-xs text-slate-400 mt-0.5">{phaseLabel}</p>
            )}
            {!loading && isResumeMode && !isDemoData && (
              <p className="text-xs text-slate-400">Ranked by 40% TF-IDF · 30% Skill · 15% Experience · 15% Location</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-500">Sort:</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* ─── Job Results ──────────────────────────────── */}
        {loading ? (
          <div className="py-16 bg-white rounded-3xl border border-slate-200/80 flex flex-col items-center justify-center space-y-4 px-6">
            <div className="w-14 h-14 rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <div className="space-y-1.5 text-center">
              <p className="text-sm font-bold text-slate-700">{phaseLabel || 'Loading…'}</p>
              <p className="text-xs text-slate-400">This may take a few seconds while we fetch real job listings for your resume.</p>
            </div>
          </div>
        ) : error ? (
          <div className="p-8 bg-red-50 rounded-3xl border border-red-200 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
            <h3 className="text-base font-bold text-red-900">Search Error</h3>
            <p className="text-xs text-red-700">{error}</p>
            <button onClick={fetchJobs} className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors">
              Try Again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="py-16 bg-white rounded-3xl border border-slate-200/80 text-center space-y-4 px-6">
            <div className="w-14 h-14 rounded-3xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Search className="w-7 h-7" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-slate-900">No suitable jobs found</h3>
              <p className="text-xs text-slate-500">
                Senior roles (5+ years) are filtered out for fresher/junior candidates.
                Try adjusting filters or resetting to see more results.
              </p>
            </div>
            <button onClick={handleReset}
              className="px-6 py-2.5 rounded-2xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-700 shadow-md transition-all">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} showCompatibility={isResumeMode} isDemoData={job.is_demo} />
            ))}
          </div>
        )}

      </main>
    </div>
  );
}
