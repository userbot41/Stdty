import { useEffect, useState, type FormEvent } from 'react';
import { CheckSquare, Plus, Trash2 } from 'lucide-react';

interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

interface TodoWidgetProps {
  isOpen: boolean;
  onToggle: () => void;
}

const STORAGE_KEY = 'stdty-study-todos';

export function TodoWidget({ isOpen, onToggle }: TodoWidgetProps) {
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as TodoItem[]) : [];
    } catch {
      return [];
    }
  });
  const [draft, setDraft] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Ignore storage errors
    }
  }, [todos]);

  const remainingCount = todos.filter((t) => !t.done).length;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setTodos((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text, done: false },
    ]);
    setDraft('');
  };

  const toggleItem = (id: string) => {
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const removeItem = (id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="popover-anchor">
      <button
        type="button"
        className="btn btn-secondary"
        onClick={onToggle}
        aria-label="Toggle To-do list"
        aria-expanded={isOpen}
        title="To-Do List"
      >
        <CheckSquare size={16} />
        <span>To-do{remainingCount > 0 ? ` (${remainingCount})` : ''}</span>
      </button>

      {isOpen && (
        <div className="tool-popover todo-popover" role="dialog" aria-label="Study to-do list">
          <div className="tool-popover-header">
            <span className="tool-popover-title">Study To-Do</span>
            {todos.some((t) => t.done) && (
              <button
                type="button"
                className="todo-clear-btn"
                onClick={() => setTodos((prev) => prev.filter((t) => !t.done))}
              >
                Clear done
              </button>
            )}
          </div>

          <form className="todo-form" onSubmit={handleAdd}>
            <input
              type="text"
              className="todo-input"
              placeholder="Add study task..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="New study task"
            />
            <button type="submit" className="btn btn-primary btn-icon" aria-label="Add task">
              <Plus size={16} />
            </button>
          </form>

          {todos.length === 0 ? (
            <p className="todo-empty">No tasks yet. Add one above to stay on track.</p>
          ) : (
            <ul className="todo-list">
              {todos.map((item) => (
                <li key={item.id} className={`todo-item ${item.done ? 'done' : ''}`}>
                  <label className="todo-label">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span>{item.text}</span>
                  </label>
                  <button
                    type="button"
                    className="todo-delete-btn"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Delete ${item.text}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
