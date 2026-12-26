import React from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { TaskComments } from '../components/tasks/TaskComments.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import {
  deleteTask,
  fetchTask,
  updateTaskStatus,
} from '../services/taskService.js';

export function TaskDetailsPage() {
  const { taskId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchTask(taskId)
      .then((item) => {
        if (active) setTask(item);
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [taskId]);

  async function changeStatus(status) {
    setError('');
    try {
      setTask(await updateTaskStatus(taskId, status));
      toast.success(`Status updated to ${status}.`);
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    setError('');
    try {
      await deleteTask(taskId);
      toast.success('Task deleted.');
      navigate('/tasks', { replace: true });
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    }
  }

  if (loading) return <LoadingScreen message="Loading task..." />;

  if (!task) {
    return (
      <div className="space-y-4">
        <Alert message={error || 'Task not found.'} />
        <Link to="/tasks" className="text-sm font-medium text-light-primary">
          Back to tasks
        </Link>
      </div>
    );
  }

  const canManage =
    task.createdBy?.id === user?.id ||
    task.project?.owner?.id === user?.id ||
    task.project?.owner === user?.id;
  const canChangeStatus =
    task.assignedTo?.id === user?.id ||
    task.createdBy?.id === user?.id ||
    task.project?.owner?.id === user?.id ||
    task.project?.owner === user?.id;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-light-on-surface-variant">
            <Link to="/tasks">Tasks</Link>
            {task.project?.name && ` / ${task.project.name}`}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-light-on-surface">
            {task.title}
          </h1>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <Link
              to={`/tasks/${task.id}/edit`}
              className="inline-flex items-center justify-center rounded-lg border border-light-outline-variant px-3.5 py-2.5 text-sm font-medium"
            >
              Edit
            </Link>
            <Button
              variant="secondary"
              className="text-red-700"
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        )}
      </div>

      <Alert message={error} />

      <section className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5">
          <h2 className="text-sm font-semibold">Description</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm text-light-on-surface-variant">
            {task.description || 'No description added.'}
          </p>
        </div>
        <aside className="space-y-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 text-sm">
          <div>
            <span className="block text-xs text-light-on-surface-variant">
              Status
            </span>
            {canChangeStatus ? (
              <select
                value={task.status}
                onChange={(event) => changeStatus(event.target.value)}
                className="mt-1 w-full rounded-lg border border-light-outline-variant bg-light-surface px-3 py-2"
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="In Review">In Review</option>
                <option value="Completed">Completed</option>
              </select>
            ) : (
              <p className="mt-1 font-medium">{task.status}</p>
            )}
          </div>
          <div>
            <span className="block text-xs text-light-on-surface-variant">
              Priority
            </span>
            <p className="mt-1 font-medium">{task.priority}</p>
          </div>
          <div>
            <span className="block text-xs text-light-on-surface-variant">
              Type
            </span>
            <p className="mt-1 font-medium">{task.type}</p>
          </div>
          <div>
            <span className="block text-xs text-light-on-surface-variant">
              Assignee
            </span>
            <p className="mt-1 font-medium">
              {task.assignedTo?.name || 'Unassigned'}
            </p>
          </div>
          <div>
            <span className="block text-xs text-light-on-surface-variant">
              Due date
            </span>
            <p className="mt-1 font-medium">
              {task.dueDate
                ? new Date(task.dueDate).toLocaleDateString()
                : 'Not set'}
            </p>
          </div>
        </aside>
      </section>

      <TaskComments taskId={task.id} userId={user?.id} />
    </div>
  );
}
