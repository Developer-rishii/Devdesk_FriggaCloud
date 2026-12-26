import React from 'react';
import { Link } from 'react-router-dom';

const STATUS_OPTIONS = ['Todo', 'In Progress', 'In Review', 'Completed'];

const PROJECT_TAG_COLORS = [
  'bg-light-secondary-container text-light-on-secondary-container',
  'bg-priority-medium-bg text-priority-medium-text',
  'bg-status-completed-bg text-status-completed-text',
  'bg-priority-low-bg text-priority-low-text',
];

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'UN'
  );
}

function getTagColor(name = '') {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) sum += name.charCodeAt(i);
  return PROJECT_TAG_COLORS[sum % PROJECT_TAG_COLORS.length];
}

function PriorityIcon({ priority }) {
  if (priority === 'Critical') {
    return (
      <span title="Critical priority" className="text-priority-critical-text text-xs font-bold">
        ▲▲
      </span>
    );
  }
  if (priority === 'High') {
    return (
      <span title="High priority" className="text-priority-high-text text-xs font-bold">
        ▲
      </span>
    );
  }
  if (priority === 'Low') {
    return (
      <span title="Low priority" className="text-priority-low-text text-xs font-bold">
        ▼
      </span>
    );
  }
  return (
    <span title="Medium priority" className="text-priority-medium-text text-xs font-bold">
      =
    </span>
  );
}

export function KanbanCard({
  task,
  onMoveStatus,
  isUpdating,
  showStatusSelect = true,
}) {
  const assigneeName = task.assignedTo?.name || 'Unassigned';
  const shortCode = `DEV-${String(task.id || '').slice(-3).toUpperCase()}`;
  const isFlagged = task.priority === 'Critical' && task.status === 'In Progress';
  const projectName = task.project?.name || 'Project';

  function handleDragStart(event) {
    event.dataTransfer.setData('text/plain', task.id);
    event.dataTransfer.effectAllowed = 'move';
  }

  return (
    <article
      draggable={!isUpdating}
      onDragStart={handleDragStart}
      className={`border rounded-lg p-3.5 flex flex-col gap-2.5 transition-colors cursor-grab active:cursor-grabbing ${
        isFlagged
          ? 'bg-priority-high-bg/40 border-status-review/50 shadow-sm hover:border-light-primary'
          : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-primary'
      }`}
    >
      <Link
        to={`/tasks/${task.id}`}
        className="text-sm font-medium text-light-on-surface leading-snug hover:text-light-primary break-words"
      >
        {task.title}
      </Link>

      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wide ${getTagColor(
            projectName
          )}`}
        >
          {projectName}
        </span>
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5">
          {task.type === 'Bug' ? (
            <span
              title="Bug"
              className="inline-flex items-center justify-center w-4 h-4 rounded bg-light-error text-light-on-error text-[10px] font-bold"
            >
              !
            </span>
          ) : (
            <span
              title="Task"
              className="inline-flex items-center justify-center w-4 h-4 rounded bg-light-primary text-light-on-primary text-[10px] font-bold"
            >
              ✓
            </span>
          )}
          <span className="font-mono text-xs text-light-on-surface-variant">
            {shortCode}
          </span>
        </div>

        <div className="flex items-center gap-2 text-light-on-surface-variant">
          {isFlagged && (
            <span title="Flagged blocker" className="text-light-error text-xs font-bold">
              ⚑
            </span>
          )}
          <PriorityIcon priority={task.priority} />
          {task.assignedTo?.avatarUrl ? (
            <img
              src={task.assignedTo.avatarUrl}
              alt={assigneeName}
              title={assigneeName}
              className="w-6 h-6 rounded-full object-cover border border-light-outline-variant"
            />
          ) : (
            <span
              title={assigneeName}
              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[11px] font-semibold"
            >
              {getInitials(assigneeName)}
            </span>
          )}
        </div>
      </div>

      {showStatusSelect && (
        <div className="pt-2 border-t border-light-outline-variant/60">
          <label htmlFor={`status-${task.id}`} className="sr-only">
            Move {task.title} to status
          </label>
          <select
            id={`status-${task.id}`}
            value={task.status}
            disabled={isUpdating}
            onChange={(e) => onMoveStatus(task.id, e.target.value)}
            className="w-full rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-xs font-medium text-light-on-surface focus:border-light-primary focus:outline-none disabled:opacity-60"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      )}
    </article>
  );
}
