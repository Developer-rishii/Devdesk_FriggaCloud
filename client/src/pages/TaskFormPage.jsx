import React from 'react';
import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { TaskForm } from '../components/tasks/TaskForm.jsx';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import { fetchProjects } from '../services/projectService.js';
import { createTask, fetchTask, updateTask } from '../services/taskService.js';

export function TaskFormPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { taskId } = useParams();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('project') || '';
  const [task, setTask] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchProjects(),
      taskId ? fetchTask(taskId) : Promise.resolve(null),
    ])
      .then(([projectItems, taskItem]) => {
        if (!active) return;
        setProjects(projectItems);
        setTask(taskItem);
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

  async function handleSubmit(values) {
    setSubmitting(true);
    setError('');
    try {
      const result = task
        ? await updateTask(taskId, values)
        : await createTask(values);
      toast.success(task ? 'Task updated.' : 'Task created.');
      navigate(`/tasks/${result.id}`, { replace: true });
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingScreen message="Loading task form..." />;
  if (taskId && !task) {
    return (
      <div className="space-y-4">
        <Alert message={error || 'Task not found.'} />
        <Link to="/tasks" className="text-sm font-medium text-light-primary">
          Back to tasks
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-sm text-light-on-surface-variant">
          <Link to="/tasks">Tasks</Link>
        </p>
        <h1 className="mt-1 text-2xl font-semibold">
          {task ? 'Edit task' : 'Create task'}
        </h1>
      </div>
      <TaskForm
        task={task}
        projects={projects}
        projectId={projectId}
        onSubmit={handleSubmit}
        submitting={submitting}
        error={error}
      />
    </div>
  );
}
