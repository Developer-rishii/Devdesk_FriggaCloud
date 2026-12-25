import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { KanbanColumn } from '../components/kanban/KanbanColumn.jsx';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import { fetchProjects } from '../services/projectService.js';
import { fetchTasks, updateTaskStatus } from '../services/taskService.js';

const KANBAN_COLUMNS = [
  {
    status: 'Todo',
    label: 'To Do',
    dotClass: 'bg-status-todo',
    containerClass: 'bg-light-surface-container-low',
  },
  {
    status: 'In Progress',
    label: 'In Progress',
    dotClass: 'bg-status-progress',
    containerClass: 'bg-light-secondary-container/30',
  },
  {
    status: 'In Review',
    label: 'In Review',
    dotClass: 'bg-status-review',
    containerClass: 'bg-priority-high-bg/50',
  },
  {
    status: 'Completed',
    label: 'Completed',
    dotClass: 'bg-status-completed',
    containerClass: 'bg-status-completed-bg/40',
  },
];

export function KanbanPage() {
  const outletContext = useOutletContext() || {};
  const searchQuery = (outletContext.searchQuery || '').trim().toLowerCase();
  const toast = useToast();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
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

  const visibleTasks = searchQuery
    ? tasks.filter(
        (task) =>
          task.title.toLowerCase().includes(searchQuery) ||
          (task.project?.name || '').toLowerCase().includes(searchQuery) ||
          (task.assignedTo?.name || '').toLowerCase().includes(searchQuery)
      )
    : tasks;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-light-on-surface">
            Sprint Board
          </h2>
          <p className="text-xs text-light-on-surface-variant">
            Drag cards between columns or use the status selector to update progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter board by project"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-xs font-medium text-light-on-surface focus:border-light-primary focus:outline-none"
          >
            <option value="">All Projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>

          <span className="px-3 py-1.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-xs font-medium text-light-on-surface-variant tabular-nums">
            {visibleTasks.length} {visibleTasks.length === 1 ? 'Issue' : 'Issues'}
          </span>
        </div>
      </div>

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
            />
          ))}
        </section>
      )}
    </div>
  );
}
