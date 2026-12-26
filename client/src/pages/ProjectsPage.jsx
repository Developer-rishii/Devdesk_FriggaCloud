import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { ProjectCard } from '../components/projects/ProjectCard.jsx';
import { getApiErrorMessage } from '../services/api.js';
import { fetchProjects } from '../services/projectService.js';

export function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((items) => {
        if (active) setProjects(items);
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
  }, []);

  if (loading) return <LoadingScreen message="Loading projects..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize your work and track project progress.
          </p>
        </div>
        <Link
          to="/projects/new"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          Create project
        </Link>
      </div>

      <Alert message={error} />

      {projects.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold text-slate-900">No projects yet</h2>
          <p className="mt-1 text-sm text-slate-600">
            Create a project to start organizing your development work.
          </p>
        </div>
      )}
    </div>
  );
}
