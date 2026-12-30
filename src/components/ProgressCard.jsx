const RADIUS = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function pluralize(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

function ProgressCard({ total, completed }) {
  const active = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  const dashOffset = CIRCUMFERENCE - (percent / 100) * CIRCUMFERENCE;

  let headline = 'A blank canvas.';
  let note = 'Add a task and start building momentum.';

  if (total > 0 && completed === total) {
    headline = 'All clear.';
    note = 'Everything is checked off. Enjoy the calm.';
  } else if (total > 0 && completed === 0) {
    headline = `${pluralize(total, 'task')} to go`;
    note = 'The first check-off is always the sweetest.';
  } else if (total > 0) {
    headline = `${completed} of ${total} done`;
    note = `${pluralize(active, 'task')} left in motion.`;
  }

  return (
    <div className="pulse-card">
      <div className="progress-ring" aria-hidden="true">
        <svg viewBox="0 0 84 84" focusable="false">
          <circle className="ring-track" cx="42" cy="42" r={RADIUS} />
          <circle
            className="ring-fill"
            cx="42"
            cy="42"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className="ring-value">
          <strong>{percent}%</strong>
        </span>
      </div>

      <div className="pulse-copy">
        <p className="eyebrow">Today&rsquo;s pulse</p>
        <p className="pulse-title">{headline}</p>
        <p className="pulse-note">{note}</p>
      </div>
    </div>
  );
}

export default ProgressCard;
