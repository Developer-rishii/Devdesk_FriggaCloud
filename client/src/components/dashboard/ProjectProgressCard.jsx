import React from 'react';
import { Link } from 'react-router-dom';

const BAR_COLOR_BY_STATUS = {
  completed: 'bg-status-completed',
  active: 'bg-status-progress',
  on_hold: 'bg-status-review',
  planning: 'bg-status-todo',
};

export function ProjectProgressCard({ projects }) {
  return (
    <article className="lg:col-span-4 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col justify-between gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-light-on-surface">
          Project Progress
        </h2>
        <Link
          to="/projects"
          className="text-xs font-medium text-light-primary hover:underline"
        >
          View All
        </Link>
      </header>

      {projects.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
          <p className="text-sm text-light-on-surface-variant">
            No projects created yet.
          </p>
          <Link
            to="/projects/new"
            className="mt-2 text-xs font-semibold text-light-primary hover:underline"
          >
            Create your first project
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {projects.map((project) => {
            const pct = Math.min(100, Math.max(0, project.progress ?? 0));
            const barClass =
              BAR_COLOR_BY_STATUS[project.status] || 'bg-status-progress';

            return (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="flex flex-col gap-1.5 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-light-on-surface group-hover:text-light-primary truncate">
                    {project.name}
                  </span>
                  <span className="text-xs font-medium text-light-on-surface-variant tabular-nums">
                    {pct}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </article>
  );
}
