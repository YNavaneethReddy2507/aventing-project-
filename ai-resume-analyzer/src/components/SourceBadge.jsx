import React from 'react';
import { Briefcase, Globe, Layers, Award, Sparkles, Building2 } from 'lucide-react';

export const JOB_SOURCES_CONFIG = {
  LinkedIn: {
    name: 'LinkedIn',
    shortName: 'LinkedIn',
    colorClass: 'bg-blue-50 text-blue-700 border-blue-200/80 hover:bg-blue-100',
    badgeClass: 'bg-blue-600 text-white',
    dotColor: 'bg-blue-600',
    icon: Globe
  },
  Indeed: {
    name: 'Indeed',
    shortName: 'Indeed',
    colorClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80 hover:bg-indigo-100',
    badgeClass: 'bg-indigo-600 text-white',
    dotColor: 'bg-indigo-600',
    icon: Briefcase
  },
  Glassdoor: {
    name: 'Glassdoor',
    shortName: 'Glassdoor',
    colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100',
    badgeClass: 'bg-emerald-600 text-white',
    dotColor: 'bg-emerald-600',
    icon: Building2
  },
  Naukri: {
    name: 'Naukri',
    shortName: 'Naukri',
    colorClass: 'bg-sky-50 text-sky-700 border-sky-200/80 hover:bg-sky-100',
    badgeClass: 'bg-sky-600 text-white',
    dotColor: 'bg-sky-600',
    icon: Layers
  },
  Wellfound: {
    name: 'Wellfound',
    shortName: 'Wellfound',
    colorClass: 'bg-orange-50 text-orange-700 border-orange-200/80 hover:bg-orange-100',
    badgeClass: 'bg-orange-600 text-white',
    dotColor: 'bg-orange-600',
    icon: Sparkles
  },
  Internshala: {
    name: 'Internshala',
    shortName: 'Internshala',
    colorClass: 'bg-cyan-50 text-cyan-700 border-cyan-200/80 hover:bg-cyan-100',
    badgeClass: 'bg-cyan-600 text-white',
    dotColor: 'bg-cyan-600',
    icon: Award
  },
  Adzuna: {
    name: 'Adzuna India',
    shortName: 'Adzuna',
    colorClass: 'bg-teal-50 text-teal-700 border-teal-200/80 hover:bg-teal-100',
    badgeClass: 'bg-teal-600 text-white',
    dotColor: 'bg-teal-600',
    icon: Globe
  },
  Remotive: {
    name: 'Remotive',
    shortName: 'Remotive',
    colorClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80 hover:bg-indigo-100',
    badgeClass: 'bg-indigo-600 text-white',
    dotColor: 'bg-indigo-600',
    icon: Briefcase
  }
};

export default function SourceBadge({ source, size = 'md', className = '' }) {
  const config = JOB_SOURCES_CONFIG[source] || {
    name: source || 'Job Board',
    colorClass: 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100',
    badgeClass: 'bg-slate-700 text-white',
    dotColor: 'bg-slate-600',
    icon: Briefcase
  };

  const IconComponent = config.icon;

  const isSmall = size === 'sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border transition-colors ${
        isSmall ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${config.colorClass} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />
      <IconComponent className={isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{config.name}</span>
    </span>
  );
}
