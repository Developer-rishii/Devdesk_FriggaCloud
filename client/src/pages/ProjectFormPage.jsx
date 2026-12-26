import React from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { ProjectForm } from '../components/projects/ProjectForm.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import {
  createProject,
  fetchProject,
  updateProject,
} from '../services/projectService.js';

export function ProjectFormPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { projectId } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(Boolean(projectId));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!projectId) return undefined;

    let active = true;
    fetchProject(projectId)
      .then((item) => {
        if (active) setProject(item);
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
  }, [projectId]);

  async function handleSubmit(values) {
    setSubmitting(true);
    setError('');
    try {
      const result = project
        ? await updateProject(projectId, values)
        : await createProject(values);
      toast.success(project ? 'Project updated.' : 'Project created.');
      navigate(`/projects/${result.id}`, { replace: true });
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingScreen message="Loading project..." />;
  if (projectId && !project) {
    return (
      <div className="space-y-4">
        <Alert message={error || 'Project not found.'} />
        <Link to="/projects" className="text-sm font-medium text-indigo-600">
          Back to projects
        </Link>
      </div>
    );
  }
  if (project && project.owner.id !== user?.id) {
    return (
      <div className="space-y-4">
        <Alert message="Only the project owner can edit this project." />
        <Link
          to={`/projects/${project.id}`}
          className="text-sm font-medium text-indigo-600"
        >
          Back to project
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            <Link to="/projects" className="hover:text-indigo-600">
              Projects
            </Link>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {project ? 'Edit project' : 'Create project'}
          </h1>
        </div>
        <Link
          to={project ? `/projects/${project.id}` : '/projects'}
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
        >
          Cancel
        </Link>
      </div>
      <ProjectForm
        project={project}
        onSubmit={handleSubmit}
        submitting={submitting}
        error={error}
      />
    </div>
  );
}
