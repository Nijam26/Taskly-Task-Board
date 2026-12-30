import { CalendarIcon, CheckIcon, MoonIcon, SunIcon } from './Icon.jsx';

function Header({ theme, onToggleTheme }) {
  const isDark = theme === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';
  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <CheckIcon size={22} strokeWidth={2.4} />
        </span>
        <span className="brand-name">
          taskly<span className="brand-dot">.</span>
        </span>
      </div>

      <div className="topbar-actions">
        <span className="today-chip">
          <CalendarIcon size={15} />
          {today}
        </span>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Switch to ${nextTheme} theme`}
          title={`Switch to ${nextTheme} theme`}
        >
          {isDark ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>
      </div>
    </header>
  );
}

export default Header;
