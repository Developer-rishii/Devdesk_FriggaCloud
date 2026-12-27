import React from 'react';
import { useState } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'DD'
  );
}

function getPageTitle(pathname) {
  if (pathname.startsWith('/projects/new')) return 'New Project';
  if (pathname.startsWith('/projects')) return 'Projects';
  if (pathname.startsWith('/tasks')) return 'Tasks';
  if (pathname.startsWith('/kanban')) return 'Kanban Board';
  if (pathname.startsWith('/billing')) return 'Billing & Plans';
  if (pathname.startsWith('/profile')) return 'Profile';
  return 'Dashboard';
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const initials = getInitials(user?.name);
  const pageTitle = getPageTitle(location.pathname);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const navLinkClass = ({ isActive }) =>
    `flex items-center ${
      sidebarCollapsed ? 'lg:justify-center lg:px-2' : 'gap-2.5 px-3'
    } gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-light-secondary-container text-light-on-secondary-container'
        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
    }`;

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-light-on-surface/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary Navigation"
        className={`fixed inset-y-0 left-0 z-40 w-60 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-60'
        } bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transform transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shrink-0 overflow-y-auto ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-6 p-4">
          <div
            className={`flex items-center ${
              sidebarCollapsed ? 'lg:justify-center' : 'justify-between px-2'
            } pt-1`}
          >
            <Link
              to="/dashboard"
              className="flex items-center gap-2.5"
              onClick={() => setSidebarOpen(false)}
              title="DevDesk"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-light-primary text-light-on-primary shrink-0">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="4"
                    width="8"
                    height="7"
                    rx="1.5"
                    fill="currentColor"
                  />
                  <rect
                    x="13"
                    y="4"
                    width="8"
                    height="11"
                    rx="1.5"
                    fill="currentColor"
                    fillOpacity="0.7"
                  />
                  <rect
                    x="3"
                    y="13"
                    width="8"
                    height="7"
                    rx="1.5"
                    fill="currentColor"
                    fillOpacity="0.7"
                  />
                  <rect
                    x="13"
                    y="17"
                    width="8"
                    height="3"
                    rx="1.5"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span
                className={`text-lg font-bold tracking-tight text-light-on-surface ${
                  sidebarCollapsed ? 'lg:hidden' : ''
                }`}
              >
                DevDesk
              </span>
            </Link>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low"
            >
              ✕
            </button>
            {!sidebarCollapsed && (
              <button
                type="button"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                onClick={() => setSidebarCollapsed(true)}
                className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <span
              className={`px-3 text-xs font-semibold text-light-on-surface-variant uppercase tracking-wider ${
                sidebarCollapsed ? 'lg:hidden' : ''
              }`}
            >
              Menu
            </span>
            <nav aria-label="Workspace" className="flex flex-col gap-1">
              <NavLink
                to="/dashboard"
                title="Dashboard"
                className={navLinkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
                <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Dashboard</span>
              </NavLink>

              <NavLink
                to="/projects"
                title="Projects"
                className={navLinkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                </svg>
                <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Projects</span>
              </NavLink>

              <NavLink
                to="/tasks"
                title="Tasks"
                className={navLinkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
                <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Tasks</span>
              </NavLink>

              <NavLink
                to="/kanban"
                title="Kanban Board"
                className={navLinkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="4" width="5" height="16" rx="1" />
                  <rect x="10" y="4" width="5" height="10" rx="1" />
                  <rect x="17" y="4" width="4" height="13" rx="1" />
                </svg>
                <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Kanban Board</span>
              </NavLink>

              <NavLink
                to="/billing"
                title="Billing & Plans"
                className={navLinkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Billing</span>
              </NavLink>
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-light-outline-variant flex flex-col gap-2">
          <NavLink
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            title={`${user?.name || ''} (${user?.role || 'developer'})`}
            className={({ isActive }) =>
              `flex items-center ${
                sidebarCollapsed ? 'lg:justify-center lg:px-1' : 'gap-2.5 px-2.5'
              } py-2 rounded-lg border transition-colors ${
                isActive
                  ? 'bg-light-secondary-container text-light-on-secondary-container border-light-outline-variant'
                  : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary'
              }`
            }
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user?.name || 'User avatar'}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
            ) : (
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold shrink-0">
                {initials}
              </span>
            )}
            <div className={`min-w-0 flex-1 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
              <p className="text-xs font-semibold text-light-on-surface truncate">
                {user?.name}
              </p>
              <p className="text-xs text-light-on-surface-variant capitalize truncate">
                {user?.role || 'developer'}
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            title="Logout"
            onClick={handleLogout}
            className={`flex items-center ${
              sidebarCollapsed ? 'lg:justify-center lg:px-2' : 'gap-2.5 px-3'
            } py-2 rounded-lg text-sm font-medium text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors cursor-pointer`}
          >
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0"
            >
              ☰
            </button>
            <button
              type="button"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {sidebarCollapsed ? (
                  <polyline points="9 18 15 12 9 6" />
                ) : (
                  <polyline points="15 18 9 12 15 6" />
                )}
              </svg>
            </button>
            <h1 className="text-xl font-semibold text-light-on-surface truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {(location.pathname === '/dashboard' ||
              location.pathname === '/kanban') && (
              <div className="relative hidden sm:flex items-center w-56 md:w-72">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search tasks or projects"
                  placeholder="Search tasks or projects..."
                  className="w-full pl-3.5 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant text-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
            )}

            <Link
              to="/projects/new"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-primary text-light-on-primary text-sm font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              <span>+ New Project</span>
            </Link>

            <Link
              to="/profile"
              title={`${user?.name || 'User'} profile`}
              aria-label="User profile"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant text-xs font-semibold shrink-0 overflow-hidden hover:ring-2 hover:ring-light-primary transition"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user?.name || 'User avatar'}
                  className="w-full h-full object-cover"
                />
              ) : (
                initials
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet context={{ searchQuery }} />
        </main>
      </div>
    </div>
  );
}
