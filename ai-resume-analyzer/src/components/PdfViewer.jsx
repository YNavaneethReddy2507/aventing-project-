import React, { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  X, 
  AlertCircle, 
  FileText,
  Loader2,
  Minimize2
} from 'lucide-react';

// Configure pdfjs worker source
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function PdfViewer({ file, onClose, fileUrl }) {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [containerWidth, setContainerWidth] = useState(700);
  const [error, setError] = useState(null);

  // Resize handler for responsive PDF width
  useEffect(() => {
    const updateWidth = () => {
      const screenWidth = window.innerWidth;
      if (screenWidth < 640) {
        setContainerWidth(screenWidth - 48);
      } else if (screenWidth < 1024) {
        setContainerWidth(600);
      } else {
        setContainerWidth(750);
      }
    };

    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
    setPageNumber(1);
    setError(null);
  }

  function onDocumentLoadError(err) {
    console.error('PDF render error:', err);
    setError('Failed to load PDF document. The file might be corrupted or in an invalid format.');
  }

  const zoomIn = () => setScale((prev) => Math.min(prev + 0.2, 2.5));
  const zoomOut = () => setScale((prev) => Math.max(prev - 0.2, 0.6));
  const resetZoom = () => setScale(1.0);

  const prevPage = () => setPageNumber((prev) => Math.max(prev - 1, 1));
  const nextPage = () => setPageNumber((prev) => Math.min(prev + 1, numPages || 1));

  return (
    <div className="w-full bg-slate-900/90 backdrop-blur-md fixed inset-0 z-50 flex flex-col items-center justify-between p-2 sm:p-6 overflow-hidden animate-fade-in">
      {/* Top Header & Controls Toolbar */}
      <div className="w-full max-w-5xl bg-slate-800 border border-slate-700/80 text-white rounded-2xl px-4 py-3 shadow-xl flex flex-wrap items-center justify-between gap-3 shrink-0">
        
        {/* Document Info */}
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-brand-600/30 text-brand-400 flex items-center justify-center shrink-0 border border-brand-500/30">
            <FileText className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-100 truncate max-w-[180px] sm:max-w-xs">
            {file?.name || 'Resume Preview'}
          </span>
        </div>

        {/* Navigation & Zoom Toolbar */}
        <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
          
          {/* Page Controls */}
          <div className="flex items-center gap-1 bg-slate-900/80 px-2 py-1 rounded-xl border border-slate-700">
            <button
              onClick={prevPage}
              disabled={pageNumber <= 1}
              className="p-1 rounded-lg hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono px-2 text-slate-300">
              Page {pageNumber} of {numPages || '--'}
            </span>
            <button
              onClick={nextPage}
              disabled={pageNumber >= (numPages || 1)}
              className="p-1 rounded-lg hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-slate-900/80 px-2 py-1 rounded-xl border border-slate-700">
            <button
              onClick={zoomOut}
              disabled={scale <= 0.6}
              className="p-1 rounded-lg hover:bg-slate-800 disabled:opacity-30 transition-colors"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span 
              onClick={resetZoom}
              className="text-xs font-mono px-1.5 text-brand-300 font-semibold cursor-pointer hover:underline"
              title="Reset Zoom"
            >
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={zoomIn}
              disabled={scale >= 2.5}
              className="p-1 rounded-lg hover:bg-slate-800 disabled:opacity-30 transition-colors"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-700 hover:bg-red-600 text-slate-200 hover:text-white transition-colors"
            aria-label="Close Viewer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main Canvas Scroll Area */}
      <div className="flex-1 w-full max-w-5xl overflow-auto my-4 rounded-2xl flex items-center justify-center p-2 sm:p-4">
        {error ? (
          <div className="p-8 rounded-2xl bg-slate-800 border border-slate-700 text-center space-y-3 max-w-md">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
            <h4 className="text-base font-bold text-white">PDF Viewer Error</h4>
            <p className="text-xs text-slate-300">{error}</p>
          </div>
        ) : (
          <Document
            file={fileUrl || file}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            loading={
              <div className="flex flex-col items-center justify-center space-y-3 py-16 text-slate-400">
                <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
                <span className="text-sm font-medium">Rendering PDF pages...</span>
              </div>
            }
            className="flex justify-center"
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              width={containerWidth}
              className="shadow-2xl rounded-xl transition-transform duration-150"
              renderAnnotationLayer={false}
              renderTextLayer={false}
            />
          </Document>
        )}
      </div>

      {/* Footer Navigation Bar for Mobile */}
      <div className="w-full max-w-md sm:hidden flex items-center justify-between bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl text-white text-xs shrink-0">
        <button
          onClick={prevPage}
          disabled={pageNumber <= 1}
          className="flex items-center gap-1 px-3 py-1 bg-slate-700 rounded-lg disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" /> Prev
        </button>
        <span className="font-mono text-slate-300">
          {pageNumber} / {numPages || 1}
        </span>
        <button
          onClick={nextPage}
          disabled={pageNumber >= (numPages || 1)}
          className="flex items-center gap-1 px-3 py-1 bg-slate-700 rounded-lg disabled:opacity-40"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
