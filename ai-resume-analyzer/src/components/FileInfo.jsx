import React from 'react';
import { FileText, CheckCircle2, Eye, RefreshCw, Trash2, ShieldCheck } from 'lucide-react';
import { formatFileSize } from '../utils/fileUtils';

export default function FileInfo({ file, onView, onReplace, onRemove }) {
  if (!file) return null;

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-soft p-5 sm:p-6 transition-all duration-200 hover:border-slate-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        
        {/* File Details */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>

          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-base font-semibold text-slate-800 break-all">
                {file.name}
              </h4>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Ready for analysis
              </span>
            </div>

            <p className="text-xs text-slate-500 font-medium">
              PDF Document • {formatFileSize(file.size)}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            onClick={onView}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-200/60 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
            aria-label="View uploaded PDF resume"
          >
            <Eye className="w-4 h-4" />
            <span>View Resume</span>
          </button>

          <button
            onClick={onReplace}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400"
            aria-label="Replace PDF resume"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" />
            <span>Replace</span>
          </button>

          <button
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
            aria-label="Remove uploaded resume"
          >
            <Trash2 className="w-4 h-4" />
            <span className="sr-only sm:not-sr-only">Remove</span>
          </button>
        </div>

      </div>
    </div>
  );
}
