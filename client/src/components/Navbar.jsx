import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import ThemeToggle from './ThemeToggle.jsx';

function Navbar({ title, user, onMenuClick }) {
  const displayName = user?.name || 'Demo User';
  const displayEmail = user?.email || 'Not signed in';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white sm:text-xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle compact />
        <Link
          to="/profile"
          className="flex items-center gap-2.5 rounded-lg p-1.5 pr-2.5 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white">
            {initials}
          </span>
          <div className="hidden text-left sm:block">
            <p className="text-sm leading-tight font-medium text-slate-900 dark:text-white">
              {displayName}
            </p>
            <p className="text-xs leading-tight text-slate-500 dark:text-slate-400">
              {displayEmail}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}

export default Navbar;
