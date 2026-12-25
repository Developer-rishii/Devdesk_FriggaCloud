import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5"
            aria-label="DevDesk dashboard"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              D
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              DevDesk
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/projects"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Projects
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <Button variant="secondary" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
