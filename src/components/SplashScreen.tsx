import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 1550);

    const doneTimer = window.setTimeout(() => {
      onFinish();
    }, 2050);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(onFinish, 320);
  };

  return (
    <div
      className={`splash-overlay ${exiting ? 'exiting' : ''}`}
      role="status"
      aria-label="Loading stdty"
    >
      <div className="splash-content">
        <div className="splash-mark" aria-hidden="true">
          <BookOpen size={26} strokeWidth={2} />
        </div>
        <h1 className="splash-wordmark">stdty</h1>
        <p className="splash-tagline">PDF notes, turned into clean webpages.</p>
        <div className="splash-progress-track" aria-hidden="true">
          <div className="splash-progress-bar" />
        </div>
      </div>
      <button type="button" className="splash-skip" onClick={handleSkip}>
        Skip
      </button>
    </div>
  );
}
