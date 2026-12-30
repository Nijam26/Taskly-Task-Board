import { useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import ProgressCard from './components/ProgressCard.jsx';
import TaskBoard from './components/TaskBoard.jsx';
import TaskForm from './components/TaskForm.jsx';
import { SparkleIcon, TrashIcon, XIcon } from './components/Icon.jsx';
import { STARTER_TASKS } from './data/starterTasks.js';
import { useLocalStorage } from './hooks/useLocalStorage.js';

const TASKS_STORAGE_KEY = 'taskly.tasks.v1';
const THEME_STORAGE_KEY = 'taskly.theme.v1';

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function App() {
  // App is the single source of truth. Child components receive data as props
  // and send changes back up through callback functions.
  const [tasks, setTasks] = useLocalStorage(TASKS_STORAGE_KEY, STARTER_TASKS);
  const [theme, setTheme] = useLocalStorage(THEME_STORAGE_KEY, 'light');
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [recentlyDeleted, setRecentlyDeleted] = useState(null);
  const titleInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
  }, [theme]);

  const safeTheme = theme === 'dark' ? 'dark' : 'light';
  const editingTask = tasks.find((task) => task.id === editingId) ?? null;

  // Derived values: these are calculated from state during render instead of
  // being stored separately, so they can never get out of sync.
  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;
  const counts = {
    all: tasks.length,
    active: activeCount,
    done: completedCount,
  };

  const searchTerm = query.trim().toLowerCase();
  const visibleTasks = tasks.filter((task) => {
    const matchesStatus =
      filter === 'all' || (filter === 'done' ? task.completed : !task.completed);

    if (!matchesStatus) {
      return false;
    }

    if (!searchTerm) {
      return true;
    }

    const searchableText = `${task.title} ${task.notes ?? ''} ${task.category}`.toLowerCase();
    return searchableText.includes(searchTerm);
  });

  // Move keyboard focus to the form. This is used by "Edit" and empty states.
  function focusTaskTitle() {
    window.requestAnimationFrame(() => {
      const input = titleInputRef.current;
      if (!input) {
        return;
      }

      input.focus({ preventScroll: true });

      const bounds = input.getBoundingClientRect();
      const isVisible = bounds.top >= 16 && bounds.bottom <= window.innerHeight - 16;

      if (!isVisible) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        input.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    });
  }

  // CREATE and UPDATE both save through this handler.
  function handleSaveTask(values) {
    if (editingId) {
      setTasks((current) =>
        current.map((task) => (task.id === editingId ? { ...task, ...values } : task)),
      );
      setEditingId(null);
      titleInputRef.current?.blur();
      return;
    }

    const newTask = {
      id: createId(),
      ...values,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((current) => [newTask, ...current]);

    // Make sure the newly created task is visible, even if a filter was active.
    setFilter('all');
    setQuery('');
  }

  function handleToggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }

  function handleEditTask(id) {
    setEditingId(id);
    focusTaskTitle();
  }

  function handleCancelEdit() {
    setEditingId(null);
  }

  // DELETE removes the task immediately, then offers an "Undo" toast.
  function handleDeleteTask(id) {
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return;
    }

    const task = tasks[index];
    setTasks((current) => current.filter((item) => item.id !== id));
    setRecentlyDeleted({ task, index });

    if (editingId === id) {
      setEditingId(null);
    }

    // If the board just became empty, clear hidden filters for the next task.
    if (tasks.length === 1) {
      setFilter('all');
      setQuery('');
    }
  }

  function handleUndoDelete() {
    if (!recentlyDeleted) {
      return;
    }

    const { task, index } = recentlyDeleted;

    setTasks((current) => {
      if (current.some((item) => item.id === task.id)) {
        return current;
      }

      const restored = [...current];
      restored.splice(Math.min(index, restored.length), 0, task);
      return restored;
    });

    setRecentlyDeleted(null);
  }

  function handleResetFilters() {
    setFilter('all');
    setQuery('');
  }

  function handleToggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  return (
    <div className="app">
      <Header theme={safeTheme} onToggleTheme={handleToggleTheme} />

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <SparkleIcon size={14} />
              A calmer way to get things done
            </p>
            <h1 className="hero-title" id="hero-title">
              Small steps,
              <br />
              <em>big momentum.</em>
            </h1>
            <p className="hero-text">
              A quiet place to capture what&rsquo;s next, finish what matters, and watch
              your progress add up.
            </p>
          </div>

          <ProgressCard total={tasks.length} completed={completedCount} />
        </section>

        <div className="workspace">
          <TaskForm
            editingTask={editingTask}
            onSubmit={handleSaveTask}
            onCancelEdit={handleCancelEdit}
            titleInputRef={titleInputRef}
          />

          <TaskBoard
            tasks={visibleTasks}
            totalCount={tasks.length}
            counts={counts}
            filter={filter}
            query={query}
            onFilterChange={setFilter}
            onQueryChange={setQuery}
            onResetFilters={handleResetFilters}
            onAddTask={focusTaskTitle}
            onToggleTask={handleToggleTask}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
          />
        </div>
      </main>

      <footer className="footer">
        <p>Built with React + Vite. Your tasks stay in this browser.</p>
        <p>Small steps, big momentum.</p>
      </footer>

      {recentlyDeleted && (
        <div className="toast" role="status">
          <span className="toast-icon" aria-hidden="true">
            <TrashIcon size={14} />
          </span>
          <p>Task deleted.</p>
          <button type="button" className="toast-button" onClick={handleUndoDelete}>
            Undo
          </button>
          <button
            type="button"
            className="toast-close"
            onClick={() => setRecentlyDeleted(null)}
            aria-label="Dismiss notification"
            title="Dismiss"
          >
            <XIcon size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
