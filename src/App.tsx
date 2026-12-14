import { useState, useCallback, useEffect, useRef } from 'react';
import { BookOpen, Info, Moon, Sun, UploadCloud } from 'lucide-react';
import { SplashScreen } from './components/SplashScreen';
import { UploadView } from './components/UploadView';
import { WebpageReader } from './components/WebpageReader';
import { PomodoroWidget } from './components/PomodoroWidget';
import { TodoWidget } from './components/TodoWidget';
import { convertPdfToWebpage } from './utils/pdfConverter';
import { createSampleNotesPdfFile } from './utils/samplePdf';
import type { ConvertedDocument } from './types/notes';

type ActivePopover = 'none' | 'pomodoro' | 'todo' | 'info';

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [convertedDoc, setConvertedDoc] = useState<ConvertedDocument | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activePopover, setActivePopover] = useState<ActivePopover>('none');
  const navToolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (activePopover === 'none') return;
    const handleClickOutside = (e: MouseEvent) => {
      if (navToolsRef.current && !navToolsRef.current.contains(e.target as Node)) {
        setActivePopover('none');
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [activePopover]);

  const togglePopover = (target: Exclude<ActivePopover, 'none'>) => {
    setActivePopover((prev) => (prev === target ? 'none' : target));
  };

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const processPdfFile = async (file: File) => {
    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      setError('Please upload a valid .pdf file.');
      return;
    }

    setError(null);
    setIsConverting(true);
    try {
      const result = await convertPdfToWebpage(file);
      setConvertedDoc(result);
    } catch (err) {
      console.error(err);
      setError(
        'Could not parse this PDF. Please make sure it is a valid, unencrypted PDF file.'
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleTrySample = () => {
    const sampleFile = createSampleNotesPdfFile();
    void processPdfFile(sampleFile);
  };

  return (
    <div className="app-shell">
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      <header className="top-nav">
        <div className="top-nav-inner">
          <button
            type="button"
            className="brand-link"
            onClick={() => {
              setConvertedDoc(null);
              setError(null);
            }}
          >
            <span className="brand-badge" aria-hidden="true">
              <BookOpen size={15} />
            </span>
            <span className="brand-name">stdty</span>
            <span className="brand-pill">PDF to Webpage</span>
          </button>

          <div className="nav-actions" ref={navToolsRef}>
            {convertedDoc && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setConvertedDoc(null);
                  setError(null);
                }}
              >
                <UploadCloud size={15} />
                Upload Another PDF
              </button>
            )}

            <PomodoroWidget
              isOpen={activePopover === 'pomodoro'}
              onToggle={() => togglePopover('pomodoro')}
            />

            <TodoWidget
              isOpen={activePopover === 'todo'}
              onToggle={() => togglePopover('todo')}
            />

            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            <div className="popover-anchor">
              <button
                type="button"
                className="btn btn-secondary btn-icon"
                onClick={() => togglePopover('info')}
                aria-label="Website info"
                aria-expanded={activePopover === 'info'}
                title="Info"
              >
                <Info size={16} />
              </button>

              {activePopover === 'info' && (
                <div className="info-popover" role="dialog" aria-label="Website info">
                  syazy maded website
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {convertedDoc ? (
        <WebpageReader document={convertedDoc} />
      ) : (
        <UploadView
          onFileSelected={(file) => void processPdfFile(file)}
          onTrySample={handleTrySample}
          isConverting={isConverting}
          error={error}
        />
      )}
    </div>
  );
}

export default App;
