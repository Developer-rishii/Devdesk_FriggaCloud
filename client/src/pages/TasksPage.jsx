import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { TaskCard } from '../components/tasks/TaskCard.jsx';
import { getApiErrorMessage } from '../services/api.js';
import { fetchProjects } from '../services/projectService.js';
import { fetchTasks } from '../services/taskService.js';

export function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [project, setProject] = useState('');
  const [sort, setSort] = useState('newest');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const items = await fetchTasks({
        search: search || undefined,
        status: status || undefined,
        priority: priority || undefined,
        project: project || undefined,
        sort,
      });
      setTasks(items);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [search, status, priority, project, sort]);

  useEffect(() => {
    fetchProjects()
      .then(setProjects)
      .catch((requestError) => {
        setError(getApiErrorMessage(requestError));
      });
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  if (loading && tasks.length === 0)
    return <LoadingScreen message="Loading tasks..." />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-light-on-surface">
            Tasks
          </h1>
          <p className="mt-1 text-sm text-light-on-surface-variant">
            Search and manage tasks and bugs across accessible projects.
          </p>
        </div>
        <Link
          to="/tasks/new"
          className="inline-flex items-center justify-center rounded-lg bg-light-primary px-4 py-2.5 text-sm font-medium text-light-on-primary"
        >
          New task
        </Link>
      </div>

      <Alert message={error} />

      <div className="grid gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by title..."
          className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="In Review">In Review</option>
          <option value="Completed">Completed</option>
        </select>
        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
        >
          <option value="">All priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
        <select
          value={project}
          onChange={(event) => setProject(event.target.value)}
          className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
        >
          <option value="">All projects</option>
          {projects.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="dueDate">Due date</option>
        </select>
      </div>

      {tasks.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-light-outline bg-light-surface-container-lowest p-10 text-center">
          <h2 className="font-semibold">No tasks found</h2>
          <p className="mt-1 text-sm text-light-on-surface-variant">
            Create a task or change your filters.
          </p>
        </div>
      )}
    </div>
  );
}
