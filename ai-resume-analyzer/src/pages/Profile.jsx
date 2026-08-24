import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { getCurrentUser } from '../utils/auth';
import { useResume } from '../context/ResumeContext';
import { User, Mail, Briefcase, MapPin, Award, Star, CheckCircle, Save } from 'lucide-react';

export default function Profile() {
  const currentUser = getCurrentUser();
  const { resumeData, savedJobsCount } = useResume();

  const [preferredRole, setPreferredRole] = useState(resumeData?.detectedRole || 'Machine Learning Engineer');
  const [preferredLocation, setPreferredLocation] = useState('India');
  const [experienceLevel, setExperienceLevel] = useState('1-3 years');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSavePreferences = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-brand-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-soft space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Candidate Profile
          </h1>
          <p className="text-sm text-slate-500">
            Manage your account settings, target roles, and job discovery preferences.
          </p>
        </div>

        {/* User Card & Preferences Form */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* User Info Sidebar */}
          <div className="md:col-span-1 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-md">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">
                  {currentUser?.name || 'Candidate User'}
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {currentUser?.email || 'user@example.com'}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Saved Jobs:</span>
                  <span className="font-bold text-amber-600 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    {savedJobsCount}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-600">
                  <span>Resume Status:</span>
                  <span className="font-bold text-emerald-600">
                    {resumeData?.hasResume ? 'Uploaded' : 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Preferences Form */}
          <div className="md:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card space-y-6">
            
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-lg font-bold text-slate-900">Job Preferences</h3>
              <p className="text-xs text-slate-500">
                These preferences customize candidate recommendations in the Job Discovery engine.
              </p>
            </div>

            <form onSubmit={handleSavePreferences} className="space-y-4">
              
              {/* Preferred Role */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Target Role Title
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={preferredRole}
                    onChange={(e) => setPreferredRole(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Preferred Location */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Preferred Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={preferredLocation}
                    onChange={(e) => setPreferredLocation(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Target Experience Level */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Experience Target
                </label>
                <div className="relative">
                  <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white cursor-pointer"
                  >
                    <option value="Internship">Internship</option>
                    <option value="Entry Level">Entry Level</option>
                    <option value="0-1 years">0–1 years</option>
                    <option value="1-3 years">1–3 years</option>
                    <option value="3-5 years">3–5 years</option>
                    <option value="5+ years">5+ years</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                {savedSuccess ? (
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    Preferences saved successfully!
                  </span>
                ) : <span />}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 shadow-md shadow-brand-600/20 transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Preferences</span>
                </button>
              </div>

            </form>

          </div>

        </div>

      </main>
    </div>
  );
}
