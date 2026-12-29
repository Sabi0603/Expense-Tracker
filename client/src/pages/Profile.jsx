import { useNavigate } from 'react-router-dom';
import { LogOut, Mail, User } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = user?.name || 'User';
  const displayEmail = user?.email || '';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white shadow-sm">
            {initials}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
              {displayName}
            </h2>
            <p className="truncate text-sm text-slate-500 dark:text-slate-400">
              {displayEmail}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
            <User className="h-4 w-4 text-slate-400" />
            <span className="font-medium text-slate-500 dark:text-slate-400">Name:</span>
            <span>{displayName}</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
            <Mail className="h-4 w-4 text-slate-400" />
            <span className="font-medium text-slate-500 dark:text-slate-400">Email:</span>
            <span className="truncate">{displayEmail}</span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
          Preferences
        </h3>
        <ThemeToggle className="border border-slate-200 dark:border-slate-800" />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
          Session
        </h3>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </section>
    </div>
  );
}

export default Profile;
