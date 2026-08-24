import React, { useState } from 'react';
import { Key, ExternalLink, CheckCircle2, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { setAdzunaKeys, getAdzunaKeys } from '../services/jobApiService';

/**
 * AdzunaSetup — One-time Adzuna API key configuration panel.
 *
 * Adzuna is a free job API with Indian job listings:
 *  → https://developer.adzuna.com/
 *  → Free tier: 1,000 requests/month
 *  → Keys stored in your browser's localStorage — never sent to any server.
 */
export default function AdzunaSetup({ onSave }) {
  const saved = getAdzunaKeys();
  const [appId,  setAppId]  = useState(saved.appId  || '');
  const [appKey, setAppKey] = useState(saved.appKey  || '');
  const [showKey, setShowKey] = useState(false);
  const [status,  setStatus]  = useState(null); // null | 'saved' | 'error'

  const handleSave = () => {
    if (!appId.trim() || !appKey.trim()) {
      setStatus('error');
      return;
    }
    setAdzunaKeys(appId.trim(), appKey.trim());
    setStatus('saved');
    if (onSave) setTimeout(onSave, 800);
  };

  return (
    <div className="bg-white rounded-3xl border-2 border-dashed border-brand-200 p-6 sm:p-8 space-y-6">

      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-center shrink-0">
          <Key className="w-5 h-5 text-brand-600" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">Configure Adzuna API for Indian Jobs</h3>
          <p className="text-xs text-slate-500 leading-relaxed max-w-lg">
            Adzuna is a free job search API that aggregates real Indian job listings from LinkedIn India,
            Indeed India, Naukri, and company career pages — with <strong>individual verified job URLs</strong>.
            Get your free key in 2 minutes.
          </p>
        </div>
      </div>

      {/* Steps */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { step: '1', text: 'Visit developer.adzuna.com', url: 'https://developer.adzuna.com/' },
          { step: '2', text: 'Sign up free → create an app' },
          { step: '3', text: 'Copy App ID + App Key below' },
        ].map(({ step, text, url }) => (
          <div key={step} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">{step}</span>
            {url
              ? <a href={url} target="_blank" rel="noopener noreferrer"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 underline decoration-dotted">
                  {text} <ExternalLink className="w-3 h-3" />
                </a>
              : <span className="text-xs font-medium text-slate-700">{text}</span>}
          </div>
        ))}
      </div>

      {/* Key inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Adzuna App ID</label>
          <input
            type="text"
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            placeholder="e.g. a1b2c3d4"
            className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
            id="adzuna-app-id"
            autoComplete="off"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Adzuna App Key</label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={appKey}
              onChange={(e) => setAppKey(e.target.value)}
              placeholder="e.g. e5f6g7h8i9j0k1l2m3n4"
              className="w-full px-4 pr-10 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all"
              id="adzuna-app-key"
              autoComplete="off"
            />
            <button type="button" onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
        <Key className="w-3 h-3" />
        Keys are saved in your browser's local storage only — they are never transmitted to any external server.
      </p>

      {/* Status messages */}
      {status === 'error' && (
        <div className="flex items-center gap-2 p-3 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          <AlertTriangle className="w-4 h-4 shrink-0" /> Both App ID and App Key are required.
        </div>
      )}
      {status === 'saved' && (
        <div className="flex items-center gap-2 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> API keys saved! Fetching real Indian jobs…
        </div>
      )}

      {/* Save button */}
      <button type="button" onClick={handleSave}
        className="w-full sm:w-auto px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 shadow-md shadow-brand-600/20 transition-all">
        Save & Load Indian Jobs
      </button>
    </div>
  );
}
