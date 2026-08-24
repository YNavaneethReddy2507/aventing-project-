import React, { useState, useRef } from 'react';
import { FileUp, FileText, AlertCircle, UploadCloud, Check } from 'lucide-react';
import { validatePdfFile, MAX_FILE_SIZE_MB } from '../utils/fileUtils';

export default function PdfUploader({ onFileSelected, isReplacing = false, onCancelReplace }) {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    setErrorMessage('');
    const validation = validatePdfFile(file);
    
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Invalid file.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // Success
    onFileSelected(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      processFile(droppedFile);
      e.dataTransfer.clearData();
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        tabIndex={0}
        role="button"
        aria-label="Upload PDF Resume file picker"
        className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 ${
          isDragging
            ? 'border-brand-500 bg-brand-50/70 scale-[1.01] shadow-lg shadow-brand-500/10'
            : 'border-slate-300 hover:border-brand-400 bg-white hover:bg-slate-50/70 shadow-sm'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="application/pdf,.pdf"
          className="hidden"
          id="pdf-resume-input"
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          {/* Icon */}
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform duration-200 ${
            isDragging ? 'bg-brand-500 text-white scale-110' : 'bg-brand-50 text-brand-600'
          }`}>
            <UploadCloud className="w-8 h-8" />
          </div>

          {/* Text instructions */}
          <div className="max-w-md space-y-1">
            <h3 className="text-lg font-semibold text-slate-800">
              {isReplacing ? 'Select Replacement Resume PDF' : 'Drop your resume PDF here'}
            </h3>
            <p className="text-sm text-slate-500">
              or <span className="text-brand-600 font-medium hover:underline">browse files</span> from your computer
            </p>
          </div>

          {/* Format constraints pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-600">
            <FileText className="w-3.5 h-3.5 text-brand-600" />
            <span>PDF files only • Max {MAX_FILE_SIZE_MB} MB</span>
          </div>
        </div>
      </div>

      {/* Cancel replacement option if replacing */}
      {isReplacing && onCancelReplace && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onCancelReplace}
            className="text-xs font-medium text-slate-500 hover:text-slate-700 underline"
          >
            Cancel replacement
          </button>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200/80 text-red-700 text-sm flex items-start gap-3 animate-fade-in" role="alert">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Upload Error</p>
            <p className="text-red-600 text-xs mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}
