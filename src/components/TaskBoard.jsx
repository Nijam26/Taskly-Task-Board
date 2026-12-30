import { useRef } from 'react';
import EmptyState from './EmptyState.jsx';
import TaskCard from './TaskCard.jsx';
import { SearchIcon, XIcon } from './Icon.jsx';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'done', label: 'Done' },
];

function TaskBoard({
  tasks,
  totalCount,
  counts,
  filter,
  query,
  onFilterChange,
  onQueryChange,
  onResetFilters,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
}) {
  const searchInputRef = useRef(null);
  const hasTasks = totalCount > 0;
  const isFiltering = filter !== 'all' || query.trim() !== '';
  const visibleLabel = isFiltering
    ? `${tasks.length} of ${totalCount} shown`
    : `${totalCount} ${totalCount === 1 ? 'task' : 'tasks'}`;

  function handleClearSearch() {
    onQueryChange('');
    searchInputRef.current?.focus();
  }

  return (
    <section className="board" aria-labelledby="board-heading">
      <div className="board-head">
        <div>
          <p className="eyebrow">Today&rsquo;s list</p>
          <h2 id="board-heading">Your board</h2>
        </div>
        <span className="board-count" aria-live="polite">
          {visibleLabel}
        </span>
      </div>

      <div className="board-toolbar">
        <div className="search-box">
          <SearchIcon size={17} />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            autoComplete="off"
          />
          {query !== '' && (
            <button
              type="button"
              className="search-clear"
              onClick={handleClearSearch}
              aria-label="Clear search"
              title="Clear search"
            >
              <XIcon size={13} />
            </button>
          )}
        </div>

        <div className="filter-tabs" role="group" aria-label="Filter tasks by status">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`filter-tab${filter === item.id ? ' is-active' : ''}`}
              aria-pressed={filter === item.id}
              onClick={() => onFilterChange(item.id)}
            >
              {item.label}
              <span className="filter-count">{counts[item.id]}</span>
            </button>
          ))}
        </div>
      </div>

      {tasks.length > 0 ? (
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={onToggleTask}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          mode={hasTasks ? 'no-results' : 'empty'}
          onAction={hasTasks ? onResetFilters : onAddTask}
        />
      )}
    </section>
  );
}

export default TaskBoard;
