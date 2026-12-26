import React from 'react';
import { Link } from 'react-router-dom';

function formatRelativeTime(timestamp) {
  if (!timestamp) return '';
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const diffMins = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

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

export function RecentActivityCard({ activities }) {
  const items = activities || [];

  return (
    <article className="xl:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-light-on-surface">
          Recent Activity
        </h2>
        <span className="text-xs font-medium text-light-on-surface-variant">
          Latest updates
        </span>
      </header>

      {items.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-light-on-surface-variant">
            No recent activity yet.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-light-outline-variant">
          {items.map((item) => (
            <li
              key={`${item.kind}-${item.id}`}
              className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold shrink-0 mt-0.5">
                {getInitials(item.actorName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-light-on-surface">
                  <span className="font-semibold">{item.actorName}</span>{' '}
                  {item.kind === 'project' ? 'updated project' : 'updated'}{' '}
                  <span className="font-medium text-light-primary">
                    {item.title}
                  </span>
                </p>
                <p className="text-xs text-light-on-surface-variant tabular-nums">
                  {formatRelativeTime(item.timestamp)} · {item.status}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <footer className="pt-3 border-t border-light-outline-variant flex items-center justify-between">
        <Link
          to="/projects"
          className="text-sm font-medium text-light-primary hover:underline"
        >
          View all projects
        </Link>
        <span className="text-sm text-light-primary" aria-hidden="true">
          →
        </span>
      </footer>
    </article>
  );
}
