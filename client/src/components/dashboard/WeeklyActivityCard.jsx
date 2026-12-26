import React from 'react';
export function WeeklyActivityCard({ activity }) {
  const days = activity || [];
  const maxTotal = Math.max(
    1,
    ...days.map(
      (d) => (d.created || 0) + (d.inProgress || 0) + (d.completed || 0),
    ),
  );

  return (
    <article className="lg:col-span-4 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col justify-between gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-light-on-surface">
          Tasks Activity
        </h2>
        <span className="text-xs font-medium text-light-on-surface-variant">
          Last 7 days
        </span>
      </header>

      <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
        {days.map((day) => {
          const total =
            (day.created || 0) + (day.inProgress || 0) + (day.completed || 0);
          const heightPct =
            total > 0 ? Math.max(12, Math.round((total / maxTotal) * 100)) : 8;
          const completedPct =
            total > 0 ? Math.round((day.completed / total) * 100) : 0;
          const inProgressPct =
            total > 0 ? Math.round((day.inProgress / total) * 100) : 0;

          return (
            <div
              key={day.date}
              className="flex flex-col items-center gap-1.5 h-full justify-end"
            >
              <div
                title={`${day.label}: ${day.created} created, ${day.inProgress} active, ${day.completed} completed`}
                className="w-5 rounded-t bg-light-secondary-container flex flex-col justify-end overflow-hidden"
                style={{ height: `${heightPct}%` }}
              >
                {inProgressPct > 0 && (
                  <div
                    className="w-full bg-status-progress"
                    style={{ height: `${inProgressPct}%` }}
                  />
                )}
                {completedPct > 0 && (
                  <div
                    className="w-full bg-light-primary"
                    style={{ height: `${completedPct}%` }}
                  />
                )}
              </div>
              <span className="text-xs font-medium text-light-on-surface-variant">
                {day.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-light-primary" />
          <span className="text-xs font-medium text-light-on-surface-variant">
            Completed
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-status-progress" />
          <span className="text-xs font-medium text-light-on-surface-variant">
            In Progress
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-light-secondary-container" />
          <span className="text-xs font-medium text-light-on-surface-variant">
            Created
          </span>
        </span>
      </div>
    </article>
  );
}
