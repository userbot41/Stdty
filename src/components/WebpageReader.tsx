import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  FileText,
  Printer,
  Search,
  Clock,
} from 'lucide-react';
import type { ConvertedDocument } from '../types/notes';

interface WebpageReaderProps {
  document: ConvertedDocument;
}

function highlightText(text: string, query: string): ReactNode {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="search-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function WebpageReader({ document: doc }: WebpageReaderProps) {
  const [title, setTitle] = useState(doc.title);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPageMarkers, setShowPageMarkers] = useState(true);
  const [activeSection, setActiveSection] = useState<string>(doc.toc[0]?.id ?? '');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    setTitle(doc.title);
    setActiveSection(doc.toc[0]?.id ?? '');
  }, [doc]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      setScrollProgress(progress);

      for (let i = doc.toc.length - 1; i >= 0; i--) {
        const el = document.getElementById(doc.toc[i].id);
        if (el && el.getBoundingClientRect().top <= 130) {
          setActiveSection(doc.toc[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [doc.toc]);

  const matchCount = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return 0;
    let count = 0;
    for (const block of doc.blocks) {
      if (block.text && block.text.toLowerCase().includes(q)) count++;
      if (block.items) {
        for (const item of block.items) {
          if (item.toLowerCase().includes(q)) count++;
        }
      }
    }
    return count;
  }, [doc.blocks, searchQuery]);

  return (
    <>
      <div
        className="reading-progress-bar"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      <div className="reader-toolbar">
        <div className="reader-toolbar-inner">
          <div className="doc-meta-pills">
            <span className="meta-chip">
              <FileText size={13} />
              {doc.fileName}
            </span>
            <span className="meta-chip">
              <Clock size={13} />
              {doc.readingTimeMinutes} min read
            </span>
          </div>

          <div className="reader-controls">
            <div className="search-box">
              <Search size={14} />
              <input
                type="search"
                className="search-input"
                placeholder={
                  searchQuery && matchCount > 0
                    ? `${matchCount} matches`
                    : 'Search notes...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search converted notes"
              />
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowPageMarkers((v) => !v)}
            >
              {showPageMarkers ? 'Hide Pages' : 'Show Pages'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.print()}
            >
              <Printer size={15} />
              Print
            </button>
          </div>
        </div>
      </div>

      <div className={`reader-layout ${doc.toc.length === 0 ? 'no-toc' : ''}`}>
        {doc.toc.length > 0 && (
          <aside className="toc-sidebar" aria-label="Table of Contents">
            <p className="toc-heading">Contents</p>
            <ul className="toc-list">
              {doc.toc.map((item) => (
                <li key={item.id} className={`toc-item level-${item.level}`}>
                  <a
                    href={`#${item.id}`}
                    className={activeSection === item.id ? 'active' : ''}
                    onClick={() => setActiveSection(item.id)}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        <article className="notes-article font-sans size-md">
          <h1
            className="article-title-input"
            contentEditable
            suppressContentEditableWarning
            aria-label="Document title"
            onBlur={(e) => setTitle(e.currentTarget.textContent?.trim() || doc.title)}
          >
            {title}
          </h1>
          <p className="article-subtitle">
            Converted from <strong>{doc.fileName}</strong> &middot; {doc.pageCount}{' '}
            {doc.pageCount === 1 ? 'page' : 'pages'} &middot; Generated by stdty
          </p>

          {doc.blocks.length === 0 ? (
            <p className="note-p">
              No selectable text was found in this PDF. Scanned image-only PDFs require OCR
              before conversion.
            </p>
          ) : (
            doc.blocks.map((block) => {
              switch (block.type) {
                case 'h1':
                  return (
                    <h1 key={block.id} id={block.id} className="note-h1">
                      {highlightText(block.text || '', searchQuery)}
                    </h1>
                  );
                case 'h2':
                  return (
                    <h2 key={block.id} id={block.id} className="note-h2">
                      {highlightText(block.text || '', searchQuery)}
                    </h2>
                  );
                case 'h3':
                  return (
                    <h3 key={block.id} id={block.id} className="note-h3">
                      {highlightText(block.text || '', searchQuery)}
                    </h3>
                  );
                case 'paragraph':
                  return (
                    <p key={block.id} className="note-p">
                      {highlightText(block.text || '', searchQuery)}
                    </p>
                  );
                case 'bullet-list':
                  return (
                    <ul key={block.id} className="note-list">
                      {(block.items || []).map((item, idx) => (
                        <li key={idx}>{highlightText(item, searchQuery)}</li>
                      ))}
                    </ul>
                  );
                case 'numbered-list':
                  return (
                    <ol key={block.id} className="note-list">
                      {(block.items || []).map((item, idx) => (
                        <li key={idx}>{highlightText(item, searchQuery)}</li>
                      ))}
                    </ol>
                  );
                case 'callout':
                  return (
                    <div key={block.id} className="note-callout">
                      <span className="note-callout-label">{block.label}</span>
                      <span>{highlightText(block.text || '', searchQuery)}</span>
                    </div>
                  );
                case 'page-break':
                  return showPageMarkers ? (
                    <div key={block.id} className="page-divider">
                      <span>Page {block.page}</span>
                    </div>
                  ) : null;
                default:
                  return null;
              }
            })
          )}
        </article>
      </div>
    </>
  );
}
