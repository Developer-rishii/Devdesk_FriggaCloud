import { Link } from 'react-router-dom';
import avatarAlex from '../../assets/avatar-alex.png';
import avatarJordan from '../../assets/avatar-jordan.webp';
import avatarMaya from '../../assets/avatar-maya.png';
import mobileTriage from '../../assets/mobile-triage.png';
import teamCollab from '../../assets/team-collab.png';
import telemetry3d from '../../assets/telemetry-3d.png';
import { useAuth } from '../../hooks/useAuth.js';

export function HomeSections() {
  const { isAuthenticated } = useAuth();
  const dashboardPath = isAuthenticated ? '/dashboard' : '/login';
  const projectsPath = isAuthenticated ? '/projects' : '/login';

  return (
    <>
      <section className="py-8 px-6 bg-light-surface-container-lowest border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-sm font-medium text-light-on-surface-variant">
            Trusted by fast-moving dev teams
          </span>
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm font-semibold text-light-on-surface">
            <span>Codecraft_</span>
            <span>CoreOS</span>
            <span>Frequencii</span>
            <span>Bytegrid</span>
          </div>
        </div>
      </section>

      <section id="workflow" className="py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-2 shadow-lg overflow-hidden">
              <img
                src={teamCollab}
                alt="Software engineering team collaborating around a Kanban sprint board"
                className="w-full h-auto rounded-xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-start gap-4">
            <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-medium">
              Built for Small Squads
            </span>
            <h2 className="text-2xl font-semibold text-light-on-surface text-balance">
              From backlog triage to production deploy in one shared board
            </h2>
            <p className="text-sm text-light-on-surface-variant text-pretty">
              Every engineer sees what is queued, in review, and ready to ship—with zero
              spreadsheet overhead.
            </p>

            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-2.5 flex items-center gap-2.5">
                <img
                  src={avatarMaya}
                  alt="Maya Rodriguez"
                  className="w-9 h-9 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-light-on-surface truncate">
                    Maya R.
                  </span>
                  <span className="block text-xs font-semibold text-light-on-surface-variant">
                    Eng Lead
                  </span>
                </div>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-2.5 flex items-center gap-2.5">
                <img
                  src={avatarAlex}
                  alt="Alex Kim"
                  className="w-9 h-9 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-light-on-surface truncate">
                    Alex K.
                  </span>
                  <span className="block text-xs font-semibold text-light-on-surface-variant">
                    Backend
                  </span>
                </div>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-2.5 flex items-center gap-2.5">
                <img
                  src={avatarJordan}
                  alt="Jordan Lee"
                  className="w-9 h-9 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-light-on-surface truncate">
                    Jordan L.
                  </span>
                  <span className="block text-xs font-semibold text-light-on-surface-variant">
                    Frontend
                  </span>
                </div>
              </div>
            </div>

            <Link
              to={projectsPath}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-light-primary hover:underline pt-1"
            >
              <span>Explore Projects &amp; Sprint Timeline</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section
        id="telemetry"
        className="py-16 px-6 bg-light-surface-container-lowest border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-xl flex flex-col gap-1">
              <span className="text-xs font-medium text-light-primary">
                Visual Telemetry
              </span>
              <h2 className="text-2xl font-semibold text-light-on-surface text-balance">
                Crafted for clarity across desktop sprints and mobile triage
              </h2>
            </div>
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-light-primary hover:underline"
            >
              <span>Open Live Dashboard</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <article className="lg:col-span-7 bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 shadow-md flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-light-on-surface">
                    Live Sprint Burn-Down &amp; Insights
                  </h3>
                  <p className="text-xs text-light-on-surface-variant">
                    Spot bottlenecks before Friday release freeze with real-time cycle telemetry.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold shrink-0">
                  14ms Sync
                </span>
              </div>
              <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest">
                <img
                  src={telemetry3d}
                  alt="3D isometric glass analytics cards showing velocity curves and completion gauges"
                  className="w-full h-72 object-cover"
                />
              </div>
            </article>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <article className="bg-light-primary text-light-on-primary rounded-2xl p-6 shadow-lg flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">Triage Speedup</span>
                  <span className="text-xs font-semibold">Velocity</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold tabular-nums">2.4x</span>
                  <span className="text-sm">faster issue resolution</span>
                </div>
                <p className="text-xs opacity-90">
                  Auto-route Critical bugs to on-call engineers directly from pull requests.
                </p>
              </article>

              <article className="flex-1 bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-6 shadow-md flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-light-primary">
                    Mobile Ready
                  </span>
                  <h3 className="text-base font-semibold text-light-on-surface">
                    Approve &amp; Triage Anywhere
                  </h3>
                  <p className="text-xs text-light-on-surface-variant">
                    Stay in sync with today&apos;s sprint tasks right from your phone.
                  </p>
                </div>
                <img
                  src={mobileTriage}
                  alt="Hand holding smartphone running DevDesk mobile task list"
                  className="w-28 h-36 object-cover rounded-xl border border-light-outline-variant shrink-0"
                />
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-6 py-5 flex items-center justify-center gap-4 shadow-sm">
            <span className="text-2xl font-semibold text-light-primary tabular-nums">98%</span>
            <span className="text-xs text-light-on-surface-variant">
              On-time sprint<br />delivery rate
            </span>
          </div>
          <div className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-6 py-5 flex items-center justify-center gap-4 shadow-sm">
            <span className="text-2xl font-semibold text-light-on-surface tabular-nums">12s</span>
            <span className="text-xs text-light-on-surface-variant">
              Median bug<br />triage time
            </span>
          </div>
          <div className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-6 py-5 flex items-center justify-center gap-4 shadow-sm">
            <span className="text-2xl font-semibold text-status-completed tabular-nums">-40%</span>
            <span className="text-xs text-light-on-surface-variant">
              Fewer weekly<br />standup calls
            </span>
          </div>
          <div className="rounded-full bg-light-primary text-light-on-primary px-6 py-5 shadow-md flex items-center justify-center gap-4">
            <span className="text-2xl font-semibold tabular-nums">+50%</span>
            <span className="text-xs">
              Faster release<br />cadence
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
