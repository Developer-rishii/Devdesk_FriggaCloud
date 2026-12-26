import React from 'react';
const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const SEGMENTS = [
  {
    key: 'Completed',
    label: 'Completed',
    stroke: 'stroke-status-completed',
    dot: 'bg-status-completed',
  },
  {
    key: 'In Progress',
    label: 'In Progress',
    stroke: 'stroke-status-progress',
    dot: 'bg-status-progress',
  },
  {
    key: 'In Review',
    label: 'In Review',
    stroke: 'stroke-status-review',
    dot: 'bg-status-review',
  },
  {
    key: 'Todo',
    label: 'Todo',
    stroke: 'stroke-status-todo',
    dot: 'bg-status-todo',
  },
];

export function TaskDistributionCard({ distribution }) {
  const counts = distribution || {};
  const total = SEGMENTS.reduce((sum, seg) => sum + (counts[seg.key] ?? 0), 0);

  let cumulativeOffset = 0;
  const arcs = SEGMENTS.map((seg) => {
    const count = counts[seg.key] ?? 0;
    const length = total > 0 ? (count / total) * CIRCUMFERENCE : 0;
    const offset = -cumulativeOffset;
    cumulativeOffset += length;
    return { ...seg, count, length, offset };
  });

  return (
    <article className="lg:col-span-4 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col justify-between gap-4">
      <header className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-light-on-surface">
          Task Distribution
        </h2>
        <span className="text-xs font-medium text-light-on-surface-variant">
          By Status
        </span>
      </header>

      <div className="flex items-center justify-center">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full -rotate-90"
            role="img"
            aria-label={`Task distribution across ${total} tasks`}
          >
            <circle
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              className="stroke-light-surface-container"
              strokeWidth="14"
            />
            {arcs.map(
              (arc) =>
                arc.length > 0 && (
                  <circle
                    key={arc.key}
                    cx="60"
                    cy="60"
                    r={RADIUS}
                    fill="none"
                    className={arc.stroke}
                    strokeWidth="14"
                    strokeDasharray={`${arc.length.toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`}
                    strokeDashoffset={arc.offset.toFixed(2)}
                  />
                ),
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-semibold text-light-on-surface tabular-nums">
              {total}
            </span>
            <span className="text-xs font-medium text-light-on-surface-variant">
              Tasks
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {['Todo', 'In Progress', 'In Review', 'Completed'].map((key) => {
          const seg = SEGMENTS.find((s) => s.key === key);
          return (
            <div key={key} className="flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${seg.dot}`} />
                <span className="text-xs text-light-on-surface-variant">
                  {seg.label}
                </span>
              </span>
              <span className="text-xs font-medium text-light-on-surface tabular-nums">
                {counts[key] ?? 0}
              </span>
            </div>
          );
        })}
      </div>
    </article>
  );
}
