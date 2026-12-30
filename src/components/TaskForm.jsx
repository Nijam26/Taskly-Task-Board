import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, PRIORITIES } from '../data/taskOptions.js';
import { CheckIcon, ChevronDownIcon, PlusIcon, XIcon } from './Icon.jsx';

const EMPTY_DRAFT = {
  title: '',
  notes: '',
  category: 'Personal',
  priority: 'medium',
};

function TaskForm({ editingTask, onSubmit, onCancelEdit, titleInputRef }) {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [error, setError] = useState('');
  const loadedTaskIdRef = useRef(null);
  const isEditing = Boolean(editingTask);

  // When the user clicks "Edit" on a task, copy that task into the local form.
  // When editing ends, return the form to its blank, new-task state.
  useEffect(() => {
    if (!editingTask) {
      loadedTaskIdRef.current = null;
      setDraft(EMPTY_DRAFT);
      setError('');
      return;
    }

    // Load the task once per edit session. This keeps unsaved typing intact if
    // the user checks the same task off while editing it.
    if (loadedTaskIdRef.current !== editingTask.id) {
      loadedTaskIdRef.current = editingTask.id;
      setDraft({
        title: editingTask.title,
        notes: editingTask.notes ?? '',
        category: editingTask.category,
        priority: editingTask.priority,
      });
      setError('');
    }
  }, [editingTask]);

  function updateDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
    if (field === 'title' && error) {
      setError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const title = draft.title.trim();

    if (!title) {
      setError('Give your task a short name first.');
      titleInputRef.current?.focus();
      return;
    }

    onSubmit({
      title,
      notes: draft.notes.trim(),
      category: draft.category,
      priority: draft.priority,
    });

    // Clear the form after saving. For edits, the parent closes edit mode too.
    setDraft(EMPTY_DRAFT);
    setError('');
  }

  return (
    <aside
      className={`composer panel${isEditing ? ' is-editing' : ''}`}
      aria-labelledby="composer-heading"
    >
      <div className="composer-head">
        <div className="composer-topline">
          <p className="eyebrow">{isEditing ? 'Update task' : 'Quick capture'}</p>
          {isEditing && (
            <span className="editing-pill">
              <span className="editing-dot" aria-hidden="true" />
              Editing
            </span>
          )}
        </div>
        <h2 id="composer-heading">{isEditing ? 'Shape it up.' : 'Add a task.'}</h2>
        <p className="composer-copy">
          {isEditing
            ? 'Change the details below, then save your edits.'
            : 'Get it out of your head and onto the board.'}
        </p>
      </div>

      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <div className="field-label-row">
            <label htmlFor="task-title">Task name</label>
            {!error && <span className="field-hint">Required</span>}
          </div>
          <input
            id="task-title"
            ref={titleInputRef}
            className={`input${error ? ' is-invalid' : ''}`}
            type="text"
            value={draft.title}
            onChange={(event) => updateDraft('title', event.target.value)}
            placeholder="What needs to get done?"
            maxLength={80}
            autoComplete="off"
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'task-title-error' : undefined}
          />
          {error && (
            <p className="form-error" id="task-title-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="field">
          <div className="field-label-row">
            <label htmlFor="task-notes">Notes</label>
            <span className="field-hint">{draft.notes.length}/240</span>
          </div>
          <textarea
            id="task-notes"
            className="textarea"
            value={draft.notes}
            onChange={(event) => updateDraft('notes', event.target.value)}
            placeholder="A little context helps future you..."
            rows={3}
            maxLength={240}
          />
        </div>

        <div className="field">
          <label htmlFor="task-category">Category</label>
          <div className="select-wrap">
            <select
              id="task-category"
              className="select-input"
              value={draft.category}
              onChange={(event) => updateDraft('category', event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <ChevronDownIcon size={16} />
          </div>
        </div>

        <fieldset className="priority-field">
          <legend>Priority</legend>
          <div className="priority-options">
            {PRIORITIES.map((priority) => (
              <label
                key={priority.value}
                className={`priority-option priority-option--${priority.value}${
                  draft.priority === priority.value ? ' is-selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="priority"
                  value={priority.value}
                  checked={draft.priority === priority.value}
                  onChange={() => updateDraft('priority', priority.value)}
                />
                <span className="priority-dot" aria-hidden="true" />
                {priority.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="button button--primary">
            {isEditing ? 'Save changes' : 'Add to board'}
            {isEditing ? (
              <CheckIcon size={17} strokeWidth={2.2} />
            ) : (
              <PlusIcon size={17} strokeWidth={2.2} />
            )}
          </button>

          {isEditing && (
            <button type="button" className="button button--ghost" onClick={onCancelEdit}>
              Cancel
              <XIcon size={15} />
            </button>
          )}
        </div>
      </form>
    </aside>
  );
}

export default TaskForm;
