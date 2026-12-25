import { Link } from 'react-router-dom';
import avatarAlex from '../../assets/avatar-alex.png';
import avatarJordan from '../../assets/avatar-jordan.webp';
import avatarMaya from '../../assets/avatar-maya.png';
import heroSprintFlow from '../../assets/hero-sprint-flow.png';
import { useAuth } from '../../hooks/useAuth.js';

export function HomeHero() {
  const { isAuthenticated } = useAuth();
  const primaryPath = isAuthenticated ? '/dashboard' : '/register';
  const boardPath = isAuthenticated ? '/kanban' : '/login';

  return (
    <section className="relative pt-14 pb-20 px-6 bg-dot-grid overflow-hidden">
      <div className="absolute inset-0 bg-hero-glow pointer-events-none" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto flex flex-col items-center text-center gap-6">
        <div className="max-w-3xl flex flex-col items-center gap-4">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-light-on-surface leading-tight text-balance">
            Manage Your
            <span className="inline-flex items-center align-middle mx-2 px-2 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant shadow-sm">
              <span className="inline-flex items-center gap-1">
                <img
                  src={avatarMaya}
                  alt="Maya Rodriguez"
                  className="w-7 h-7 rounded-full object-cover"
                />
                <img
                  src={avatarAlex}
                  alt="Alex Kim"
                  className="w-7 h-7 rounded-full object-cover"
                />
                <img
                  src={avatarJordan}
                  alt="Jordan Lee"
                  className="w-7 h-7 rounded-full object-cover"
                />
              </span>
            </span>
            Team&apos;s
            <span className="block mt-2">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 mr-2.5 rounded-xl bg-light-surface-container-lowest border-2 border-light-on-surface shadow-md -rotate-2 align-middle">
                <span
                  className="w-3.5 h-3.5 rounded-full border-2 border-light-primary inline-block"
                  aria-hidden="true"
                />
                <span className="text-left leading-none">
                  <span className="block text-xs font-medium text-light-on-surface">
                    API Rate Limit
                  </span>
                  <span className="block text-[11px] font-semibold text-light-primary">
                    Task · 4 of 7 · Today
                  </span>
                </span>
              </span>
              <span className="text-light-primary relative inline-block">
                Productivity
                <svg
                  className="w-full h-2.5 -mt-1 text-light-tertiary"
                  viewBox="0 0 220 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M2 9C55 3 165 2 218 8"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className="text-sm text-light-on-surface-variant max-w-prose text-pretty">
            Plan sprints, triage issues in seconds, and ship clean releases with one
            connected workspace built for small software teams.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to={primaryPath}
            className="tactile-cobalt inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-light-primary text-light-on-primary text-sm font-medium transition-all whitespace-nowrap"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
            </svg>
            <span>{isAuthenticated ? 'Go to Dashboard' : 'Try Now — Free'}</span>
          </Link>
          <Link
            to={boardPath}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-sm font-medium shadow-sm hover:shadow-md transition-shadow whitespace-nowrap"
          >
            <svg
              className="w-4 h-4 text-light-primary"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="5" height="16" rx="1" />
              <rect x="10" y="4" width="5" height="10" rx="1" />
              <rect x="17" y="4" width="4" height="13" rx="1" />
            </svg>
            <span>Explore Live Board</span>
          </Link>
        </div>

        <div className="relative w-full max-w-5xl mt-6">
          <div className="hidden lg:flex absolute -left-6 top-10 z-20 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 shadow-xl -rotate-3 hover:rotate-0 transition-transform items-center gap-2.5 text-left">
            <img
              src={avatarMaya}
              alt="Maya Rodriguez"
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs text-light-on-surface-variant">
                  DEV-412
                </span>
                <span className="px-2 py-0.5 rounded-full bg-priority-critical-bg text-priority-critical-text text-[11px] font-semibold">
                  Critical
                </span>
              </div>
              <span className="block text-sm font-semibold text-light-on-surface">
                OAuth Token Refresh
              </span>
            </div>
          </div>

          <div className="hidden lg:flex absolute -right-6 bottom-10 z-20 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 shadow-xl rotate-3 hover:rotate-0 transition-transform items-center gap-2.5 text-left">
            <img
              src={avatarAlex}
              alt="Alex Kim"
              className="w-10 h-10 rounded-full object-cover shrink-0"
            />
            <div>
              <span className="block text-sm font-semibold text-light-on-surface">
                PR #284 Merged
              </span>
              <span className="block text-xs font-medium text-status-completed tabular-nums">
                Alex K. · +12 story pts
              </span>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-2 shadow-2xl overflow-hidden">
            <img
              src={heroSprintFlow}
              alt="3D frosted-glass DevDesk sprint workflow cards and progress rings"
              className="w-full h-auto rounded-xl object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
