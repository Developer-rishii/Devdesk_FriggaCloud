import React from 'react';
import { useState } from 'react';

const PRIORITY_FILTERS = ['all', 'Critical', 'High', 'Medium', 'Low'];

const PRIORITY_BADGE = {
  Critical: 'bg-priority-critical-bg text-priority-critical-text',
  High: 'bg-priority-high-bg text-priority-high-text',
  Medium: 'bg-priority-medium-bg text-priority-medium-text',
  Low: 'bg-priority-low-bg text-priority-low-text',
};

const STATUS_DOT = {
  Todo: 'bg-status-todo',
  'In Progress': 'bg-status-progress',
  'In Review': 'bg-status-review',
  Completed: 'bg-status-completed',
};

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

function formatDueDate(dateValue) {
  if (!dateValue) return '—';
  return new Date(dateValue).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
  });
}

export function PriorityTasksTable({ tasks, searchQuery = '' }) {
  const [priorityFilter, setPriorityFilter] = useState('all');

  const query = searchQuery.trim().toLowerCase();
  const filteredTasks = (tasks || []).filter((task) => {
    const matchesPriority =
      priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesSearch =
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.projectName.toLowerCase().includes(query) ||
      task.assigneeName.toLowerCase().includes(query);
    return matchesPriority && matchesSearch;
  });

  return (
    <div className="xl:col-span-8 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-light-on-surface">
          High Priority Tasks
        </h2>
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by priority"
        >
          {PRIORITY_FILTERS.map((filter) => {
            const isActive = priorityFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setPriorityFilter(filter)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {filter === 'all' ? 'All' : filter}
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl">
        {filteredTasks.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-light-on-surface">
              No matching tasks found
            </p>
            <p className="mt-1 text-xs text-light-on-surface-variant">
              Tasks added in your projects will appear here prioritized by
              urgency.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium text-light-on-surface-variant"
                >
                  Title
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium text-light-on-surface-variant"
                >
                  Project
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium text-light-on-surface-variant"
                >
                  Assignee
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium text-light-on-surface-variant"
                >
                  Priority
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium text-light-on-surface-variant"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium text-light-on-surface-variant text-right"
                >
                  Due Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredTasks.map((task) => (
                <tr
                  key={task.id}
                  className="hover:bg-light-surface-container-low transition-colors"
                >
                  <td className="px-4 py-3.5 text-sm font-medium text-light-on-surface">
                    {task.title}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-light-on-surface-variant whitespace-nowrap">
                    {task.projectName}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold">
                        {getInitials(task.assigneeName)}
                      </span>
                      <span className="text-xs text-light-on-surface">
                        {task.assigneeName}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.Medium
                      }`}
                    >
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface">
                      <span
                        className={`w-2 h-2 rounded-full ${STATUS_DOT[task.status] || 'bg-status-todo'}`}
                      />
                      <span>{task.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-light-on-surface-variant tabular-nums text-right whitespace-nowrap">
                    {formatDueDate(task.dueDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
