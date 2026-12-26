import React from 'react';
import { Link } from 'react-router-dom';

const priorityStyles = {
  Low: 'bg-slate-100 text-slate-700',
  Medium: 'bg-amber-50 text-amber-700',
  High: 'bg-orange-50 text-orange-700',
  Critical: 'bg-red-50 text-red-700',
};

export function TaskCard({ task }) {
  const dueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString()
    : 'No due date';

  return (
    <Link
      to={`/tasks/${task.id}`}
      className="block rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 transition hover:border-light-primary hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                task.type === 'Bug'
                  ? 'bg-red-50 text-red-700'
                  : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              {task.type}
            </span>
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${priorityStyles[task.priority]}`}
            >
              {task.priority}
            </span>
          </div>
          <h2 className="mt-2 truncate text-sm font-semibold text-light-on-surface">
            {task.title}
          </h2>
        </div>
      </div>
      <p className="mt-2 line-clamp-2 min-h-10 text-xs text-light-on-surface-variant">
        {task.description || 'No description added.'}
      </p>
      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-light-on-surface-variant">
        <span>{task.project?.name || 'Project'}</span>
        <span>{dueDate}</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs font-medium text-light-on-surface-variant">
          {task.assignedTo?.name || 'Unassigned'}
        </span>
        <span className="rounded-full border border-light-outline-variant px-2 py-1 text-[10px] font-medium">
          {task.status}
        </span>
      </div>
    </Link>
  );
}
