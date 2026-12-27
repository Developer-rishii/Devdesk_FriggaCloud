import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

export function HomeNavbar() {
  const { isAuthenticated } = useAuth();
  const playStoreUrl = import.meta.env.VITE_PLAYSTORE_URL?.trim();
  const ctaPath = isAuthenticated ? '/dashboard' : '/register';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect width="28" height="28" rx="8" fill="#004AC6" />
            <path
              d="M8.5 9.5H14.5C17.2614 9.5 19.5 11.7386 19.5 14.5C19.5 17.2614 17.2614 19.5 14.5 19.5H8.5V9.5Z"
              stroke="white"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="13.5" cy="14.5" r="2" fill="white" />
          </svg>
          <span className="text-lg font-semibold tracking-tight text-light-on-surface">
            DevDesk
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 bg-light-surface-container-low border border-light-outline-variant rounded-full px-1.5 py-1 shadow-sm"
        >
          <a
            href="#hero"
            className="px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest text-light-primary text-xs font-medium shadow-sm"
          >
            Home
          </a>
          <a
            href="#workflow"
            className="px-3.5 py-1.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface text-xs font-medium transition-colors"
          >
            Workflow
          </a>
          <a
            href="#telemetry"
            className="px-3.5 py-1.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface text-xs font-medium transition-colors"
          >
            Telemetry
          </a>
          <a
            href="#pricing"
            className="px-3.5 py-1.5 rounded-full text-light-on-surface-variant hover:text-light-on-surface text-xs font-medium transition-colors"
          >
            Pricing
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {playStoreUrl ? (
            <a
              href={playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded text-sm font-medium text-light-on-surface-variant hover:text-light-on-surface transition-colors"
            >
              Open App
            </a>
          ) : (
            <Link
              to="/404"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded text-sm font-medium text-light-on-surface-variant hover:text-light-on-surface transition-colors"
            >
              Open App
            </Link>
          )}
          <Link
            to={ctaPath}
            className="tactile-pill inline-flex items-center justify-center px-5 py-2 rounded-full bg-light-surface-container-lowest border-2 border-light-on-surface text-light-on-surface text-sm font-medium transition-transform whitespace-nowrap"
          >
            {isAuthenticated ? 'Dashboard' : 'Join Free'}
          </Link>
        </div>
      </div>
    </header>
  );
}
