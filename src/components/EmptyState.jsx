import { CheckIcon, PlusIcon, SearchIcon, XIcon } from './Icon.jsx';

function EmptyState({ mode, onAction }) {
  const isNoResults = mode === 'no-results';

  return (
    <div className="empty-state">
      <div className="empty-art" aria-hidden="true">
        <span className="empty-orbit" />
        <span className="empty-sheet empty-sheet--back" />
        <span className="empty-sheet empty-sheet--front">
          <span className="empty-line empty-line--wide" />
          <span className="empty-line empty-line--medium" />
          <span className="empty-line empty-line--short" />
          <span className="empty-badge">
            {isNoResults ? <SearchIcon size={17} /> : <CheckIcon size={17} strokeWidth={2.4} />}
          </span>
        </span>
      </div>

      <h3>{isNoResults ? 'No matches on the board.' : 'A fresh board.'}</h3>
      <p>
        {isNoResults
          ? 'Try a different search, or clear the filters to bring everything back.'
          : 'Add your first task and turn this blank space into momentum.'}
      </p>

      <button type="button" className="button button--outline" onClick={onAction}>
        {isNoResults ? <XIcon size={16} /> : <PlusIcon size={16} />}
        {isNoResults ? 'Clear search & filters' : 'Add your first task'}
      </button>
    </div>
  );
}

export default EmptyState;
