import React from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { FormInput } from '../components/common/FormInput.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { getApiErrorMessage } from '../services/api.js';
import {
  addProjectMember,
  deleteProject,
  fetchProject,
  removeProjectMember,
} from '../services/projectService.js';
import { projectMemberSchema } from '../utils/projectValidation.js';

const statusLabels = {
  planning: 'Planning',
  active: 'Active',
  on_hold: 'On hold',
  completed: 'Completed',
};

export function ProjectDetailsPage() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingMember, setSavingMember] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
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

  async function handleAddMember(event) {
    event.preventDefault();
    setError('');
    const parsed = projectMemberSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setSavingMember(true);
    try {
      setProject(await addProjectMember(projectId, parsed.data.email));
      setEmail('');
      toast.success('Member added to project.');
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    } finally {
      setSavingMember(false);
    }
  }

  async function handleRemoveMember(memberId) {
    setError('');
    try {
      setProject(await removeProjectMember(projectId, memberId));
      toast.success('Member removed.');
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    setError('');
    try {
      await deleteProject(projectId);
      toast.success('Project deleted.');
      navigate('/projects', { replace: true });
    } catch (requestError) {
      const message = getApiErrorMessage(requestError);
      setError(message);
      toast.error(message);
    }
  }

  if (loading) return <LoadingScreen message="Loading project..." />;

  if (!project) {
    return (
      <div className="space-y-4">
        <Alert message={error || 'Project not found.'} />
        <Link to="/projects" className="text-sm font-medium text-indigo-600">
          Back to projects
        </Link>
      </div>
    );
  }

  const isOwner = project.owner.id === user?.id;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            <Link to="/projects" className="hover:text-indigo-600">
              Projects
            </Link>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {project.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Owned by {project.owner.name} · {statusLabels[project.status]}
          </p>
        </div>
        {isOwner && (
          <div className="flex gap-2">
            <Link
              to={`/projects/${project.id}/edit`}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
            >
              Edit project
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
        <Link
          to={`/tasks/new?project=${project.id}`}
          className="inline-flex items-center justify-center rounded-lg bg-light-primary px-3.5 py-2.5 text-sm font-medium text-light-on-primary"
        >
          Add task
        </Link>
      </div>

      <Alert message={error} />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-slate-900">Project overview</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
          {project.description || 'No description added.'}
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase text-slate-500">
              Start date
            </p>
            <p className="mt-1 text-sm text-slate-900">
              {project.startDate
                ? new Date(project.startDate).toLocaleDateString()
                : 'Not set'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-slate-500">
              Deadline
            </p>
            <p className="mt-1 text-sm text-slate-900">
              {project.deadline
                ? new Date(project.deadline).toLocaleDateString()
                : 'Not set'}
            </p>
          </div>
        </div>
        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm">
            <h3 className="font-medium text-slate-800">Manual progress</h3>
            <span className="text-slate-600">{project.progress}%</span>
          </div>
          <div
            className="h-3 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Project progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={project.progress}
          >
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Project members</h2>
            <p className="mt-1 text-sm text-slate-600">
              {project.members.length + 1} people have access.
            </p>
          </div>
        </div>
        <ul className="mt-4 divide-y divide-slate-100">
          <li className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-slate-900">
                {project.owner.name}
              </p>
              <p className="text-xs text-slate-500">{project.owner.email}</p>
            </div>
            <span className="text-xs font-medium text-slate-500">Owner</span>
          </li>
          {project.members.map((member) => (
            <li
              key={member.id}
              className="flex items-center justify-between py-3"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {member.name}
                </p>
                <p className="text-xs text-slate-500">{member.email}</p>
              </div>
              {isOwner && (
                <Button
                  variant="secondary"
                  className="text-red-700"
                  onClick={() => handleRemoveMember(member.id)}
                >
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
        {isOwner && (
          <form
            onSubmit={handleAddMember}
            className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <FormInput
                id="member-email"
                label="Add member by email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="teammate@example.com"
              />
            </div>
            <Button type="submit" loading={savingMember}>
              Add member
            </Button>
          </form>
        )}
      </section>
    </div>
  );
}
