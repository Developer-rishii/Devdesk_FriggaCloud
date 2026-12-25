import { Link } from 'react-router-dom';

const PRIORITY_BADGES = {
  Critical: 'bg-priority-critical-bg text-priority-critical-text',
  High: 'bg-priority-high-bg text-priority-high-text',
  Medium: 'bg-priority-medium-bg text-priority-medium-text',
  Low: 'bg-priority-low-bg text-priority-low-text',
};

const STATUS_OPTIONS = ['Todo', 'In Progress', 'In Review', 'Completed'];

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

export function KanbanCard({ task, onMoveStatus, isUpdating }) {
  const assigneeName = task.assignedTo?.name || 'Unassigned';
  const dueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
      })
    : 'No due date';

  function handleDragStart(event) {
    event.dataTransfer.setData('text/plain', task.id);
    event.dataTransfer.effectAllowed = 'move';
  }

  return (
    <article
      draggable={!isUpdating}
      onDragStart={handleDragStart}
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3.5 flex flex-col gap-2.5 hover:border-light-primary transition-colors cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-light-on-surface-variant">
          {task.type}
        </span>
        {task.status === 'Completed' ? (
          <span className="px-2 py-0.5 rounded-full bg-status-completed-bg text-status-completed-text text-[11px] font-semibold">
            Done
          </span>
        ) : (
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              PRIORITY_BADGES[task.priority] || PRIORITY_BADGES.Medium
            }`}
          >
            {task.priority}
          </span>
        )}
      </div>

      <Link
        to={`/tasks/${task.id}`}
        className="text-sm font-medium text-light-on-surface hover:text-light-primary break-words"
      >
        {task.title}
      </Link>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs text-light-on-surface-variant truncate tabular-nums">
          {task.project?.name || 'Project'} · {dueDate}
        </span>
        <span
          title={assigneeName}
          className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[11px] font-semibold shrink-0"
        >
          {getInitials(assigneeName)}
        </span>
      </div>

      <div className="pt-2 border-t border-light-outline-variant/60 flex items-center justify-between gap-2">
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
    </article>
  );
}
