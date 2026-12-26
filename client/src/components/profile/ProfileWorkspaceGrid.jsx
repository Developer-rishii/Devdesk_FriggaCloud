import React from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../hooks/useToast.js';

const STATUS_BADGE = {
  active: 'bg-status-completed-bg text-status-completed-text',
  completed: 'bg-status-completed-bg text-status-completed-text',
  on_hold: 'bg-priority-high-bg text-priority-high-text',
  planning: 'bg-priority-low-bg text-priority-low-text',
};

const STATUS_LABEL = {
  active: 'Active',
  completed: 'Completed',
  on_hold: 'On Hold',
  planning: 'Planning',
};

function formatDate(dateValue) {
  if (!dateValue) return '—';
  return new Date(dateValue).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function ProfileWorkspaceGrid({ projects }) {
  const toast = useToast();
  const [prAlerts, setPrAlerts] = useState(true);
  const [bugEscalations, setBugEscalations] = useState(true);
  const [standupDigest, setStandupDigest] = useState(false);
  const [dndEnabled, setDndEnabled] = useState(true);
  const [dndFrom, setDndFrom] = useState('22:00');
  const [dndTo, setDndTo] = useState('07:00');

  function handleExportCsv() {
    const header = 'Name,Start Date,Deadline,Status\n';
    const rows = projects
      .map(
        (p) =>
          `"${(p.name || '').replace(/"/g, '""')}",${formatDate(p.startDate)},${formatDate(p.deadline)},${STATUS_LABEL[p.status] || p.status}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'devdesk-projects.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Exported projects to CSV.');
  }

  function togglePref(label, setter, current) {
    setter(!current);
    toast.success(`${label} ${!current ? 'enabled' : 'disabled'}.`);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <article className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-light-on-surface">Projects</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={projects.length === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-xs font-medium hover:bg-light-surface-container-low disabled:opacity-50 cursor-pointer"
            >
              <span>Export</span>
            </button>
            <Link
              to="/projects"
              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-xs font-medium hover:bg-light-surface-container-low"
            >
              View All
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          {projects.length === 0 ? (
            <div className="py-8 text-center text-sm text-light-on-surface-variant">
              No projects yet.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-y border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant">
                  <th className="py-2.5 px-3 text-xs font-medium">Repository</th>
                  <th className="py-2.5 px-3 text-xs font-medium">Start Date</th>
                  <th className="py-2.5 px-3 text-xs font-medium">Deadline</th>
                  <th className="py-2.5 px-3 text-xs font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {projects.slice(0, 6).map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-light-surface-container-low/60 transition-colors"
                  >
                    <td className="py-3 px-3 text-sm font-semibold text-light-on-surface">
                      <Link
                        to={`/projects/${project.id}`}
                        className="hover:text-light-primary"
                      >
                        {project.name}
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-xs text-light-on-surface-variant tabular-nums">
                      {formatDate(project.startDate)}
                    </td>
                    <td className="py-3 px-3 text-xs text-light-on-surface-variant tabular-nums">
                      {formatDate(project.deadline)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          STATUS_BADGE[project.status] || STATUS_BADGE.planning
                        }`}
                      >
                        {STATUS_LABEL[project.status] || project.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </article>

      <div className="lg:col-span-5 flex flex-col gap-6">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <h3 className="text-lg font-semibold text-light-on-surface">
            Notification
          </h3>

          <div className="flex flex-col gap-2.5">
            <label className="flex items-center justify-between gap-4 cursor-pointer py-1">
              <span className="text-sm text-light-on-surface">PR Review Alerts</span>
              <input
                type="checkbox"
                checked={prAlerts}
                onChange={() => togglePref('PR Review Alerts', setPrAlerts, prAlerts)}
                className="sr-only peer"
              />
              <span className="w-10 h-6 rounded-full bg-light-surface-container peer-checked:bg-light-primary relative transition-colors after:content-[''] after:absolute after:top-1 after:left-1 peer-checked:after:translate-x-4 after:w-4 after:h-4 after:rounded-full after:bg-light-surface-container-lowest after:transition-transform" />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer py-1">
              <span className="text-sm text-light-on-surface">
                Critical Bug Escalations
              </span>
              <input
                type="checkbox"
                checked={bugEscalations}
                onChange={() =>
                  togglePref('Critical Bug Escalations', setBugEscalations, bugEscalations)
                }
                className="sr-only peer"
              />
              <span className="w-10 h-6 rounded-full bg-light-surface-container peer-checked:bg-light-primary relative transition-colors after:content-[''] after:absolute after:top-1 after:left-1 peer-checked:after:translate-x-4 after:w-4 after:h-4 after:rounded-full after:bg-light-surface-container-lowest after:transition-transform" />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer py-1">
              <span className="text-sm text-light-on-surface">
                Sprint Standup Digest
              </span>
              <input
                type="checkbox"
                checked={standupDigest}
                onChange={() =>
                  togglePref('Sprint Standup Digest', setStandupDigest, standupDigest)
                }
                className="sr-only peer"
              />
              <span className="w-10 h-6 rounded-full bg-light-surface-container peer-checked:bg-light-primary relative transition-colors after:content-[''] after:absolute after:top-1 after:left-1 peer-checked:after:translate-x-4 after:w-4 after:h-4 after:rounded-full after:bg-light-surface-container-lowest after:transition-transform" />
            </label>

            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-3">
              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <span className="text-sm font-semibold text-light-on-surface">
                  Do Not Disturb
                </span>
                <input
                  type="checkbox"
                  checked={dndEnabled}
                  onChange={() => togglePref('Do Not Disturb', setDndEnabled, dndEnabled)}
                  className="sr-only peer"
                />
                <span className="w-10 h-6 rounded-full bg-light-surface-container peer-checked:bg-light-primary relative transition-colors after:content-[''] after:absolute after:top-1 after:left-1 peer-checked:after:translate-x-4 after:w-4 after:h-4 after:rounded-full after:bg-light-surface-container-lowest after:transition-transform" />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface-variant">
                    From
                  </span>
                  <select
                    aria-label="Do Not Disturb start time"
                    value={dndFrom}
                    onChange={(e) => setDndFrom(e.target.value)}
                    className="rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface text-xs py-1.5 px-2.5 tabular-nums focus:border-light-primary focus:outline-none"
                  >
                    <option value="21:00">21:00</option>
                    <option value="22:00">22:00</option>
                    <option value="23:00">23:00</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface-variant">
                    To
                  </span>
                  <select
                    aria-label="Do Not Disturb end time"
                    value={dndTo}
                    onChange={(e) => setDndTo(e.target.value)}
                    className="rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface text-xs py-1.5 px-2.5 tabular-nums focus:border-light-primary focus:outline-none"
                  >
                    <option value="07:00">07:00</option>
                    <option value="08:00">08:00</option>
                    <option value="09:00">09:00</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-light-on-surface">
              Account &amp; Security
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-status-completed-bg text-status-completed-text text-xs font-semibold">
              JWT Active
            </span>
          </div>
          <p className="text-xs text-light-on-surface-variant">
            Authenticated via HTTP-only session cookie with bcrypt password protection.
          </p>
        </article>
      </div>
    </div>
  );
}
