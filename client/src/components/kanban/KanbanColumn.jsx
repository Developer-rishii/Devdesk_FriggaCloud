import React from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KanbanCard } from './KanbanCard.jsx';

export function KanbanColumn({
  column,
  tasks,
  onMoveStatus,
  updatingTaskId,
  showStatusSelect,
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
      className={`bg-light-surface-container-low border rounded-xl p-2.5 flex flex-col gap-2.5 min-h-[280px] transition-colors ${
        isDragOver
          ? 'border-light-primary ring-2 ring-light-primary/20'
          : 'border-light-outline-variant'
      }`}
    >
      <header className="flex items-center justify-between px-1.5 py-1">
        <div className="flex items-center gap-1.5">
          {column.status === 'Completed' ? (
            <span className="text-sm font-bold text-status-completed" aria-hidden="true">
              ✓
            </span>
          ) : (
            <span className={`w-2 h-2 rounded-full ${column.dotClass}`} aria-hidden="true" />
          )}
          <h3 className="text-xs font-semibold text-light-on-surface uppercase tracking-wider">
            {column.label}
          </h3>
          <span className="px-2 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-[11px] font-semibold text-light-on-surface-variant tabular-nums">
            {tasks.length}
          </span>
        </div>

        <Link
          to="/tasks/new"
          aria-label={`Add issue to ${column.label}`}
          title={`Add issue to ${column.label}`}
          className="inline-flex items-center justify-center w-6 h-6 rounded text-light-on-surface-variant hover:bg-light-surface-container-lowest hover:text-light-primary transition-colors"
        >
          +
        </Link>
      </header>

      <div className="flex flex-col gap-2 flex-1">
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
              showStatusSelect={showStatusSelect}
            />
          ))
        )}
      </div>
    </div>
  );
}
