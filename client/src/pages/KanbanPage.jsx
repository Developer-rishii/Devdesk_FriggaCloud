import React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { KanbanColumn } from '../components/kanban/KanbanColumn.jsx';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import { fetchProjects } from '../services/projectService.js';
import { fetchTasks, updateTaskStatus } from '../services/taskService.js';

const KANBAN_COLUMNS = [
  { status: 'Todo', label: 'To Do', dotClass: 'bg-status-todo' },
  { status: 'In Progress', label: 'In Progress', dotClass: 'bg-status-progress' },
  { status: 'In Review', label: 'In Review', dotClass: 'bg-status-review' },
  { status: 'Completed', label: 'Done', dotClass: 'bg-status-completed' },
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

export function KanbanPage() {
  const outletContext = useOutletContext() || {};
  const globalSearch = (outletContext.searchQuery || '').trim().toLowerCase();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedAssigneeId, setSelectedAssigneeId] = useState('');
  const [boardSearch, setBoardSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showInsights, setShowInsights] = useState(false);
  const [showStatusSelect, setShowStatusSelect] = useState(true);
  const [starred, setStarred] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskList, projectList] = await Promise.all([
        fetchTasks(selectedProjectId ? { project: selectedProjectId } : {}),
        fetchProjects(),
      ]);
      setTasks(taskList);
      setProjects(projectList);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load Kanban board.'));
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  async function handleMoveStatus(taskId, nextStatus) {
    const target = tasks.find((t) => t.id === taskId);
    if (!target || target.status === nextStatus) return;

    const previousTasks = tasks;
    setError('');
    setUpdatingTaskId(taskId);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );

    try {
      const updated = await updateTaskStatus(taskId, nextStatus);
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...updated } : t))
      );
      toast.success(`Moved "${target.title}" to ${nextStatus}`);
    } catch (err) {
      setTasks(previousTasks);
      const message = getApiErrorMessage(err, 'Unable to update task status.');
      setError(message);
      toast.error(message);
    } finally {
      setUpdatingTaskId(null);
    }
  }

  const assignees = useMemo(() => {
    const map = new Map();
    for (const task of tasks) {
      if (task.assignedTo?.id) {
        map.set(task.assignedTo.id, task.assignedTo);
      }
    }
    return Array.from(map.values());
  }, [tasks]);

  const combinedQuery = (boardSearch || globalSearch).trim().toLowerCase();

  const visibleTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (selectedType && task.type !== selectedType) return false;
        if (selectedAssigneeId && task.assignedTo?.id !== selectedAssigneeId) {
          return false;
        }
        if (priorityFilter && task.priority !== priorityFilter) return false;
        if (combinedQuery) {
          const matches =
            task.title.toLowerCase().includes(combinedQuery) ||
            (task.project?.name || '').toLowerCase().includes(combinedQuery) ||
            (task.assignedTo?.name || '').toLowerCase().includes(combinedQuery);
          if (!matches) return false;
        }
        return true;
      }),
    [tasks, selectedType, selectedAssigneeId, priorityFilter, combinedQuery]
  );

  const selectedProjectName =
    projects.find((p) => p.id === selectedProjectId)?.name || 'All Projects';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-semibold text-light-on-surface-variant"
          >
            <Link to="/projects" className="hover:text-light-primary transition-colors">
              Projects
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">{selectedProjectName}</span>
          </nav>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-semibold text-light-on-surface">
              Sprint Board
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold tabular-nums">
              {visibleTasks.length} {visibleTasks.length === 1 ? 'Issue' : 'Issues'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            to="/tasks/new"
            title="Create task"
            className="inline-flex items-center justify-center px-3 h-9 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container transition-colors"
          >
            + New Task
          </Link>
          <button
            type="button"
            aria-label="Star board"
            onClick={() => setStarred((prev) => !prev)}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest transition-colors cursor-pointer ${
              starred ? 'text-amber-500 border-amber-300' : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            {starred ? '★' : '☆'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex items-center w-52 sm:w-60">
            <input
              type="search"
              aria-label="Filter board issues"
              value={boardSearch}
              onChange={(e) => setBoardSearch(e.target.value)}
              placeholder="Search this board..."
              className="w-full pl-3 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface text-light-on-surface placeholder:text-light-on-surface-variant text-xs focus:border-light-primary focus:outline-none"
            />
          </div>

          {assignees.length > 0 && (
            <div className="flex items-center" role="group" aria-label="Filter by assignee">
              {assignees.slice(0, 3).map((person, idx) => {
                const isSelected = selectedAssigneeId === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    title={person.name}
                    aria-label={`Filter by ${person.name}`}
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedAssigneeId((prev) => (prev === person.id ? '' : person.id))
                    }
                    className={`${
                      idx > 0 ? '-ml-2' : ''
                    } relative w-8 h-8 rounded-full ring-2 transition-all cursor-pointer flex items-center justify-center text-xs font-semibold overflow-hidden ${
                      isSelected
                        ? 'z-40 ring-light-primary bg-light-primary text-light-on-primary'
                        : 'ring-light-surface-container-lowest bg-light-secondary-container text-light-on-secondary-container hover:z-40'
                    }`}
                  >
                    {person.avatarUrl ? (
                      <img
                        src={person.avatarUrl}
                        alt={person.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getInitials(person.name)
                    )}
                  </button>
                );
              })}
              {selectedAssigneeId && (
                <button
                  type="button"
                  onClick={() => setSelectedAssigneeId('')}
                  className="ml-2 text-xs font-medium text-light-primary hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by project"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="rounded-lg border border-light-outline-variant bg-light-surface px-2.5 py-1.5 text-xs font-medium text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              <option value="">All Projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="rounded-lg border border-light-outline-variant bg-light-surface px-2.5 py-1.5 text-xs font-medium text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="Task">Task</option>
              <option value="Bug">Bug</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-light-on-surface-variant uppercase tracking-wider">
              Priority
            </span>
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-light-outline-variant bg-light-surface px-2.5 py-1.5 text-xs font-medium text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              <option value="">All</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowInsights((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              showInsights
                ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <span>Insights</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStatusSelect((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
              showStatusSelect
                ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <span>Quick Move</span>
          </button>
        </div>
      </div>

      {showInsights && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 text-xs">
          {KANBAN_COLUMNS.map((col) => {
            const count = visibleTasks.filter((t) => t.status === col.status).length;
            return (
              <div key={col.status} className="flex items-center justify-between px-2">
                <span className="flex items-center gap-2 text-light-on-surface-variant font-medium">
                  <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                  {col.label}
                </span>
                <span className="font-semibold text-light-on-surface tabular-nums">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {error && <Alert message={error} />}

      {loading ? (
        <div className="py-16 text-center text-sm text-light-on-surface-variant">
          Loading Kanban board...
        </div>
      ) : (
        <section
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start"
          aria-label="Kanban Columns"
        >
          {KANBAN_COLUMNS.map((column) => (
            <KanbanColumn
              key={column.status}
              column={column}
              tasks={visibleTasks.filter((t) => t.status === column.status)}
              onMoveStatus={handleMoveStatus}
              updatingTaskId={updatingTaskId}
              showStatusSelect={showStatusSelect}
            />
          ))}
        </section>
      )}
    </div>
  );
}
