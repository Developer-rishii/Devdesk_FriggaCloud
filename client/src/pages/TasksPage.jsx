import React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { TaskCard } from '../components/tasks/TaskCard.jsx';
import { getApiErrorMessage } from '../services/api.js';
import { fetchProjects } from '../services/projectService.js';
import { fetchTasks } from '../services/taskService.js';

export function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [project, setProject] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const assignees = useMemo(() => {
    const people = new Map();
    for (const proj of projects) {
      if (proj.owner?.id) people.set(proj.owner.id, proj.owner);
      for (const member of proj.members || []) {
        if (member?.id) people.set(member.id, member);
      }
    }
    return Array.from(people.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [projects]);

  const loadTasks = useCallback(async () => {
    setRefreshing(true);
    setError('');
    try {
      const items = await fetchTasks({
        search: debouncedSearch || undefined,
        status: status || undefined,
        priority: priority || undefined,
        assignedTo: assignedTo || undefined,
        project: project || undefined,
        sort,
      });
      setTasks(items);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to load tasks.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [debouncedSearch, status, priority, assignedTo, project, sort]);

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

  const hasActiveFilters = Boolean(
    search || status || priority || assignedTo || project || sort !== 'newest'
  );

  function handleResetFilters() {
    setSearch('');
    setDebouncedSearch('');
    setStatus('');
    setPriority('');
    setAssignedTo('');
    setProject('');
    setSort('newest');
  }

  if (loading) {
    return <LoadingScreen message="Loading tasks..." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-light-on-surface">Tasks</h1>
          <p className="mt-1 text-sm text-light-on-surface-variant">
            Search, filter, and sort tasks and bugs across your projects.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {refreshing && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-light-primary border-t-transparent" />
              Updating...
            </span>
          )}
          <Link
            to="/tasks/new"
            className="inline-flex items-center justify-center rounded-lg bg-light-primary px-4 py-2.5 text-sm font-medium text-light-on-primary hover:bg-light-primary-container transition-colors"
          >
            + New Task
          </Link>
        </div>
      </div>

      <Alert message={error} />

      <div className="space-y-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <input
            type="search"
            aria-label="Search tasks by title"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title..."
            className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm focus:border-light-primary focus:outline-none"
          />
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm focus:border-light-primary focus:outline-none"
          >
            <option value="">All statuses</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Completed">Completed</option>
          </select>
          <select
            aria-label="Filter by priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm focus:border-light-primary focus:outline-none"
          >
            <option value="">All priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
          <select
            aria-label="Filter by assigned user"
            value={assignedTo}
            onChange={(event) => setAssignedTo(event.target.value)}
            className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm focus:border-light-primary focus:outline-none"
          >
            <option value="">All assignees</option>
            {assignees.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by project"
            value={project}
            onChange={(event) => setProject(event.target.value)}
            className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm focus:border-light-primary focus:outline-none"
          >
            <option value="">All projects</option>
            {projects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort tasks"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2 text-sm focus:border-light-primary focus:outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="dueDate">Due date</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-light-on-surface-variant">
          <span className="tabular-nums">
            Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-medium text-light-primary hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {tasks.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center">
          <h2 className="text-base font-semibold text-light-on-surface">
            {hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
          </h2>
          <p className="mt-1 text-sm text-light-on-surface-variant">
            {hasActiveFilters
              ? 'Try clearing or adjusting your search query and filter selections.'
              : 'Create your first task or bug report to start tracking work.'}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            {hasActiveFilters ? (
              <Button variant="secondary" onClick={handleResetFilters}>
                Reset filters
              </Button>
            ) : (
              <Link
                to="/tasks/new"
                className="inline-flex items-center justify-center rounded-lg bg-light-primary px-4 py-2 text-sm font-medium text-light-on-primary"
              >
                Create task
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
