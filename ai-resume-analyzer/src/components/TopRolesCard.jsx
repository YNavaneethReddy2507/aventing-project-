import React from 'react';
import { Sparkles, MapPin, User, Award } from 'lucide-react';

/**
 * Top 3 Career Roles Card
 * Displays the dynamically inferred Top 3 career roles, detected location,
 * and candidate level — all scoped to the ACTIVE RESUME.
 *
 * @param {Object} props
 * @param {string[]} props.top3Roles — array of exactly 3 role strings
 * @param {string|null} props.location — detected candidate location (or null)
 * @param {string} props.candidateLevel — e.g. "Fresher", "Junior (1-3 yrs)"
 * @param {boolean} props.compact — render in compact mode (for banners etc.)
 */
export default function TopRolesCard({ top3Roles = [], location = null, candidateLevel = 'Fresher', compact = false }) {
  if (!top3Roles || top3Roles.length === 0) return null;

  const ordinalLabels = ['01', '02', '03'];
  const rankColors = [
    'from-brand-500 to-indigo-600',
    'from-indigo-500 to-purple-600',
    'from-purple-500 to-pink-600',
  ];
  const rankBgColors = [
    'bg-brand-50 border-brand-200 hover:bg-brand-100',
    'bg-indigo-50 border-indigo-200 hover:bg-indigo-100',
    'bg-purple-50 border-purple-200 hover:bg-purple-100',
  ];
  const rankTextColors = [
    'text-brand-700',
    'text-indigo-700',
    'text-purple-700',
  ];

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {top3Roles.slice(0, 3).map((role, i) => (
          <span
            key={i}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${rankBgColors[i]} ${rankTextColors[i]}`}
          >
            <span className="font-bold opacity-60">{ordinalLabels[i]}.</span>
            <span>{role}</span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-900/20 text-white space-y-6" id="top-roles-card">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-brand-400" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-300">
              Your Top 3 Career Roles
            </span>
          </div>
          <p className="text-[11px] text-slate-400 pl-10">
            Dynamically inferred from your active resume skills
          </p>
        </div>

        {/* Meta info */}
        <div className="hidden sm:flex flex-col items-end gap-1.5 shrink-0">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-semibold text-slate-300 border border-white/10">
            <User className="w-3 h-3 text-slate-400" />
            {candidateLevel}
          </span>
          {location && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-[10px] font-semibold text-emerald-300 border border-emerald-500/20">
              <MapPin className="w-3 h-3 text-emerald-400" />
              {location}
            </span>
          )}
        </div>
      </div>

      {/* Role Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {top3Roles.slice(0, 3).map((role, i) => (
          <div
            key={i}
            className="relative rounded-2xl p-4 bg-white/[0.05] border border-white/10 hover:bg-white/[0.08] transition-colors group"
          >
            {/* Rank badge */}
            <div className={`inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br ${rankColors[i]} text-white text-xs font-extrabold shadow-lg mb-3`}>
              {ordinalLabels[i]}
            </div>

            {/* Role title */}
            <h3 className="text-sm font-bold text-white leading-snug group-hover:text-brand-200 transition-colors">
              {role}
            </h3>

            {/* Subtle rank indicator */}
            {i === 0 && (
              <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-500/20 border border-brand-500/30 text-[10px] font-bold text-brand-300">
                <Award className="w-2.5 h-2.5" />
                Best Match
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Mobile meta */}
      <div className="flex sm:hidden items-center gap-3 flex-wrap pt-1 border-t border-white/10">
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-semibold text-slate-300 border border-white/10">
          <User className="w-3 h-3 text-slate-400" />
          {candidateLevel}
        </span>
        {location && (
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-[10px] font-semibold text-emerald-300 border border-emerald-500/20">
            <MapPin className="w-3 h-3 text-emerald-400" />
            {location}
          </span>
        )}
      </div>
    </div>
  );
}
