import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { FileText, Sparkles, Upload, ListTree, SunMoon } from 'lucide-react';

interface UploadViewProps {
  onFileSelected: (file: File) => void;
  onTrySample: () => void;
  isConverting: boolean;
  error: string | null;
}

export function UploadView({
  onFileSelected,
  onTrySample,
  isConverting,
  error,
}: UploadViewProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    e.target.value = '';
  };

  if (isConverting) {
    return (
      <main className="upload-main">
        <div className="converting-state">
          <div className="spinner" aria-hidden="true" />
          <h2 style={{ margin: '0 0 6px', fontSize: '1.15rem' }}>
            Converting your notes into a webpage…
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Detecting headings, lists, and sections locally in your browser.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="upload-main">
      <div className="hero-container">
        <div className="hero-eyebrow">
          <Sparkles size={13} />
          <span>Instant PDF Notes to Webpage</span>
        </div>

        <h1 className="hero-title">Turn dense PDF notes into a clean webpage.</h1>
        <p className="hero-subtitle">
          Upload lecture slides, study guides, or research notes. stdty extracts headings,
          lists, and key takeaways into a crisp, searchable webpage you can read or export.
        </p>

        <div
          className={`dropzone ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          aria-label="Upload PDF notes"
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleInputChange}
            hidden
          />
          <div className="dropzone-icon">
            <Upload size={22} />
          </div>
          <p className="dropzone-title">Drop your PDF notes here</p>
          <p className="dropzone-hint">
            or click to browse files · Processed 100% locally in your browser
          </p>

          <div
            className="dropzone-actions"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => inputRef.current?.click()}
            >
              <FileText size={16} />
              Choose PDF
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onTrySample}
            >
              Try Sample Notes
            </button>
          </div>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}

        <div className="features-grid">
          <div className="feature-card">
            <ListTree size={18} />
            <h3>Auto Table of Contents</h3>
            <p>Headings are detected automatically to build a sticky navigation sidebar.</p>
          </div>
          <div className="feature-card">
            <FileText size={18} />
            <h3>Clean Typography</h3>
            <p>Switch between Sans, Serif, or Mono fonts on a distraction-free white canvas.</p>
          </div>
          <div className="feature-card">
            <SunMoon size={18} />
            <h3>Light & Dark Mode</h3>
            <p>Read comfortably on a crisp white canvas or switch to dark mode anytime.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
