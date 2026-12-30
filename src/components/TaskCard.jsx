import { PRIORITY_LABELS } from '../data/taskOptions.js';
import { CheckIcon, PencilIcon, TrashIcon } from './Icon.jsx';

function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const titleId = `task-title-${task.id}`;
  const priorityLabel = PRIORITY_LABELS[task.priority] ?? task.priority;

  return (
    <li className="task-row">
      <article
        className={`task-card${task.completed ? ' is-done' : ''}`}
        aria-labelledby={titleId}
      >
        <label className="task-check">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            aria-label={
              task.completed
                ? `Mark “${task.title}” as active`
                : `Mark “${task.title}” as done`
            }
          />
          <span className="check-visual" aria-hidden="true">
            <CheckIcon size={14} strokeWidth={3} />
          </span>
        </label>

        <div className="task-body">
          <h3 className="task-title" id={titleId}>
            {task.title}
          </h3>

          {task.notes && <p className="task-notes">{task.notes}</p>}

          <div className="task-meta">
            <span className="chip chip--category" data-category={task.category}>
              {task.category}
            </span>
            <span className={`priority priority--${task.priority}`}>
              <span className="priority-dot" aria-hidden="true" />
              {priorityLabel} priority
            </span>
          </div>
        </div>

        <div className="task-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => onEdit(task.id)}
            aria-label={`Edit “${task.title}”`}
            title="Edit task"
          >
            <PencilIcon size={16} />
          </button>
          <button
            type="button"
            className="icon-button icon-button--danger"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete “${task.title}”`}
            title="Delete task"
          >
            <TrashIcon size={16} />
          </button>
        </div>
      </article>
    </li>
  );
}

export default TaskCard;
