import { useAuth } from '../hooks/useAuth.js';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          You are signed in as{' '}
          <span className="font-medium text-slate-800">{user?.email}</span> (
          {user?.role}).
        </p>
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <h2 className="text-base font-semibold text-slate-900">
          Authentication Ready
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Phase 2 authentication is active. Phase 3 will populate this dashboard
          with live project and task metrics.
        </p>
      </div>
    </div>
  );
}
