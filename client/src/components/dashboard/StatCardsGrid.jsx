import React from 'react';
function formatPercent(count, total) {
  if (!total) return '0%';
  return `${((count / total) * 100).toFixed(1)}%`;
}

export function StatCardsGrid({ stats }) {
  const totalTasks = stats?.totalTasks ?? 0;

  const cards = [
    {
      label: 'Total Projects',
      value: stats?.totalProjects ?? 0,
      meta: `${stats?.activeProjects ?? 0} active`,
      metaClass: 'text-status-completed',
      iconBg: 'bg-light-secondary-container text-light-on-secondary-container',
      icon: (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
        </svg>
      ),
    },
    {
      label: 'Total Tasks',
      value: totalTasks,
      meta: `${stats?.inReviewTasks ?? 0} in review`,
      metaClass: 'text-status-review',
      iconBg: 'bg-priority-medium-bg text-priority-medium-text',
      icon: (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
    },
    {
      label: 'Pending',
      value: stats?.pendingTasks ?? 0,
      meta: formatPercent(stats?.pendingTasks ?? 0, totalTasks),
      metaClass: 'text-light-on-surface-variant',
      iconBg: 'bg-priority-low-bg text-priority-low-text',
      icon: (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
      ),
    },
    {
      label: 'In Progress',
      value: stats?.inProgressTasks ?? 0,
      meta: formatPercent(stats?.inProgressTasks ?? 0, totalTasks),
      metaClass: 'text-light-primary',
      iconBg: 'bg-light-secondary-container text-light-primary',
      icon: (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
      ),
    },
    {
      label: 'Completed',
      value: stats?.completedTasks ?? 0,
      meta: formatPercent(stats?.completedTasks ?? 0, totalTasks),
      metaClass: 'text-status-completed',
      iconBg: 'bg-status-completed-bg text-status-completed-text',
      icon: (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
    },
    {
      label: 'High Priority',
      value: stats?.highPriorityIssues ?? 0,
      meta: `${stats?.criticalIssues ?? 0} crit`,
      metaClass: 'text-priority-critical-text',
      iconBg: 'bg-priority-critical-bg text-priority-critical-text',
      icon: (
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      ),
    },
  ];

  return (
    <section aria-label="Workspace Summary Metrics">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 items-stretch">
        {cards.map((card) => (
          <article
            key={card.label}
            className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex items-center gap-3"
          >
            <span
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0 ${card.iconBg}`}
            >
              {card.icon}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-light-on-surface-variant truncate">
                {card.label}
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-semibold text-light-on-surface tabular-nums">
                  {card.value}
                </span>
                <span
                  className={`text-xs font-semibold tabular-nums ${card.metaClass}`}
                >
                  {card.meta}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
