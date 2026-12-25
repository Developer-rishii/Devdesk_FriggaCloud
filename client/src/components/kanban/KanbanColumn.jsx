import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KanbanCard } from './KanbanCard.jsx';

export function KanbanColumn({
  column,
  tasks,
  onMoveStatus,
  updatingTaskId,
}) {
  const [isDragOver, setIsDragOver] = useState(false);

  function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  }

  function handleDragLeave() {
    setIsDragOver(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragOver(false);
    const taskId = event.dataTransfer.getData('text/plain');
    if (taskId) {
      onMoveStatus(taskId, column.status);
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`${column.containerClass} border rounded-xl p-4 flex flex-col gap-3 min-h-[260px] transition-colors ${
        isDragOver ? 'border-light-primary ring-2 ring-light-primary/20' : 'border-light-outline-variant'
      }`}
    >
      <header className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${column.dotClass}`} aria-hidden="true" />
          <h3 className="text-sm font-semibold text-light-on-surface">
            {column.label}
          </h3>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-xs font-semibold text-light-on-surface-variant tabular-nums">
          {tasks.length}
        </span>
      </header>

      <div className="flex flex-col gap-2.5 flex-1">
        {tasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-light-outline-variant/80 px-3 py-6 text-center text-xs text-light-on-surface-variant">
            Drop tasks here
          </div>
        ) : (
          tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              onMoveStatus={onMoveStatus}
              isUpdating={updatingTaskId === task.id}
            />
          ))
        )}
      </div>

      {column.status !== 'Completed' && (
        <Link
          to="/tasks/new"
          className="w-full py-2 rounded-lg border border-dashed border-light-outline-variant text-light-on-surface-variant hover:text-light-primary hover:border-light-primary text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors"
        >
          <span>+ Add Task</span>
        </Link>
      )}
    </div>
  );
}
