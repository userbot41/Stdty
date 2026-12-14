import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';

interface PomodoroWidgetProps {
  isOpen: boolean;
  onToggle: () => void;
}

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

export function PomodoroWidget({ isOpen, onToggle }: PomodoroWidgetProps) {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          const nextMode = mode === 'focus' ? 'break' : 'focus';
          setMode(nextMode);
          return nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, mode]);

  const switchMode = (nextMode: 'focus' | 'break') => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="popover-anchor">
      <button
        type="button"
        className={`btn btn-secondary ${isRunning ? 'btn-active-timer' : ''}`}
        onClick={onToggle}
        aria-label="Toggle Pomodoro timer"
        aria-expanded={isOpen}
        title="Pomodoro Timer"
      >
        <Timer size={16} />
        <span className="timer-btn-label">
          {isRunning ? `${minutes}:${seconds}` : 'Pomodoro'}
        </span>
      </button>

      {isOpen && (
        <div className="tool-popover" role="dialog" aria-label="Pomodoro timer">
          <div className="tool-popover-header">
            <span className="tool-popover-title">Pomodoro</span>
            <div className="segmented-control">
              <button
                type="button"
                className={`segmented-btn ${mode === 'focus' ? 'active' : ''}`}
                onClick={() => switchMode('focus')}
              >
                Focus 25m
              </button>
              <button
                type="button"
                className={`segmented-btn ${mode === 'break' ? 'active' : ''}`}
                onClick={() => switchMode('break')}
              >
                Break 5m
              </button>
            </div>
          </div>

          <div className="pomodoro-clock">
            {minutes}:{seconds}
          </div>

          <div className="pomodoro-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setIsRunning((r) => !r)}
            >
              {isRunning ? <Pause size={15} /> : <Play size={15} />}
              {isRunning ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetTimer}
              aria-label="Reset timer"
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
